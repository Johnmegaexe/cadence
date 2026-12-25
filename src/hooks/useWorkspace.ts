import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getBackend } from '../lib/backend';
import { useToast } from '../context/ToastContext';
import type { CreateItemInput, TodoItem, TodoList, UpdateItemPatch, UserProfile } from '../types/domain';

export function useWorkspace(user: UserProfile | null) {
  const [lists, setLists] = useState<TodoList[]>([]);
  const [items, setItems] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  const refreshTimer = useRef<number | null>(null);

  const loadData = useCallback(
    async (silent = false) => {
      if (!user) {
        setLists([]);
        setItems([]);
        setLoading(false);
        return;
      }
      if (!silent) setLoading(true);
      setError(null);
      try {
        const backend = getBackend();
        const [fetchedLists, fetchedItems] = await Promise.all([
          backend.fetchLists(user.id),
          backend.fetchAllItems(),
        ]);
        setLists(fetchedLists);
        setItems(fetchedItems);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not load your lists.';
        setError(msg);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [user],
  );

  useEffect(() => {
    void loadData(false);
    if (!user) return;

    const backend = getBackend();
    const unsubscribe = backend.subscribeToChanges(user.id, () => {
      if (refreshTimer.current) window.clearTimeout(refreshTimer.current);
      refreshTimer.current = window.setTimeout(() => {
        void loadData(true);
      }, 280);
    });

    return () => {
      unsubscribe();
      if (refreshTimer.current) window.clearTimeout(refreshTimer.current);
    };
  }, [user, loadData]);

  // Open & done counts keyed by listId
  const listCounts = useMemo(() => {
    const map = new Map<string, { open: number; done: number; total: number }>();
    for (const l of lists) {
      map.set(l.id, { open: 0, done: 0, total: 0 });
    }
    for (const it of items) {
      const entry = map.get(it.listId) ?? { open: 0, done: 0, total: 0 };
      entry.total += 1;
      if (it.isDone) entry.done += 1;
      else entry.open += 1;
      map.set(it.listId, entry);
    }
    return map;
  }, [lists, items]);

  const createList = useCallback(
    async (name: string, color: string, icon = 'list'): Promise<TodoList | null> => {
      if (!user) return null;
      const trimmed = name.trim();
      if (!trimmed) return null;
      try {
        const created = await getBackend().createList(user.id, trimmed, color, icon);
        setLists((prev) => [...prev, created]);
        showToast(`Created "${created.name}"`, { tone: 'success' });
        return created;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to create list.', { tone: 'error' });
        return null;
      }
    },
    [user, showToast],
  );

  const updateList = useCallback(
    async (listId: string, patch: { name?: string; color?: string; icon?: string }) => {
      const snapshot = lists;
      setLists((prev) =>
        prev.map((l) =>
          l.id === listId
            ? {
                ...l,
                ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
                ...(patch.color !== undefined ? { color: patch.color } : {}),
                ...(patch.icon !== undefined ? { icon: patch.icon } : {}),
              }
            : l,
        ),
      );
      try {
        const updated = await getBackend().updateList(listId, patch);
        setLists((prev) =>
          prev.map((l) =>
            l.id === listId ? { ...updated, isShared: l.isShared, shareRole: l.shareRole } : l,
          ),
        );
      } catch (err) {
        setLists(snapshot);
        showToast(err instanceof Error ? err.message : 'Failed to update list.', { tone: 'error' });
      }
    },
    [lists, showToast],
  );

  const deleteList = useCallback(
    async (listId: string): Promise<boolean> => {
      const target = lists.find((l) => l.id === listId);
      const prevLists = lists;
      const prevItems = items;
      setLists((prev) => prev.filter((l) => l.id !== listId));
      setItems((prev) => prev.filter((i) => i.listId !== listId));
      try {
        await getBackend().deleteList(listId);
        if (target) showToast(`Deleted "${target.name}"`, { tone: 'default' });
        return true;
      } catch (err) {
        setLists(prevLists);
        setItems(prevItems);
        showToast(err instanceof Error ? err.message : 'Failed to delete list.', { tone: 'error' });
        return false;
      }
    },
    [lists, items, showToast],
  );

  const reorderLists = useCallback(
    async (orderedOwnedIds: string[]) => {
      const prevLists = lists;
      setLists((prev) => {
        const ownedMap = new Map(prev.filter((l) => !l.isShared).map((l) => [l.id, l]));
        const reordered = orderedOwnedIds
          .map((id, idx) => {
            const item = ownedMap.get(id);
            return item ? { ...item, position: (idx + 1) * 1000 } : null;
          })
          .filter((l): l is TodoList => Boolean(l));
        const shared = prev.filter((l) => l.isShared);
        return [...reordered, ...shared];
      });
      try {
        await getBackend().reorderLists(orderedOwnedIds);
      } catch (err) {
        setLists(prevLists);
        showToast(err instanceof Error ? err.message : 'Could not save list order.', {
          tone: 'error',
        });
      }
    },
    [lists, showToast],
  );

  const createItem = useCallback(
    async (input: CreateItemInput): Promise<TodoItem | null> => {
      if (!user) return null;
      const trimmed = input.title.trim();
      if (!trimmed) return null;
      try {
        const created = await getBackend().createItem(user.id, {
          ...input,
          title: trimmed,
        });
        setItems((prev) => [...prev, created]);
        return created;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add task.', { tone: 'error' });
        return null;
      }
    },
    [user, showToast],
  );

  const updateItem = useCallback(
    async (itemId: string, patch: UpdateItemPatch) => {
      const prevItems = items;
      setItems((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? {
                ...it,
                ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
                ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
                ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}),
                ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
                ...(patch.isDone !== undefined
                  ? {
                      isDone: patch.isDone,
                      completedAt: patch.isDone ? new Date().toISOString() : null,
                    }
                  : {}),
              }
            : it,
        ),
      );
      try {
        const updated = await getBackend().updateItem(itemId, patch);
        setItems((prev) => prev.map((it) => (it.id === itemId ? updated : it)));
      } catch (err) {
        setItems(prevItems);
        showToast(err instanceof Error ? err.message : 'Failed to update task.', { tone: 'error' });
      }
    },
    [items, showToast],
  );

  const deleteItem = useCallback(
    async (itemId: string) => {
      const target = items.find((i) => i.id === itemId);
      const prevItems = items;
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      try {
        await getBackend().deleteItem(itemId);
        if (target && user) {
          showToast('Task deleted', {
            action: {
              label: 'Undo',
              onClick: () => {
                void createItem({
                  listId: target.listId,
                  title: target.title,
                  dueDate: target.dueDate,
                  priority: target.priority,
                  notes: target.notes,
                }).then((restored) => {
                  if (restored && target.isDone) {
                    void updateItem(restored.id, { isDone: true });
                  }
                });
              },
            },
          });
        }
      } catch (err) {
        setItems(prevItems);
        showToast(err instanceof Error ? err.message : 'Failed to delete task.', { tone: 'error' });
      }
    },
    [items, user, createItem, updateItem, showToast],
  );

  const clearCompleted = useCallback(
    async (listId: string) => {
      const removed = items.filter((i) => i.listId === listId && i.isDone);
      if (removed.length === 0) return;
      const prevItems = items;
      setItems((prev) => prev.filter((i) => !(i.listId === listId && i.isDone)));
      try {
        await getBackend().clearCompleted(listId);
        showToast(`Cleared ${removed.length} completed task${removed.length === 1 ? '' : 's'}`, {
          tone: 'success',
          action: {
            label: 'Undo',
            onClick: () => {
              void Promise.all(
                removed.map(async (it) => {
                  const recreated = await createItem({
                    listId: it.listId,
                    title: it.title,
                    dueDate: it.dueDate,
                    priority: it.priority,
                    notes: it.notes,
                  });
                  if (recreated) {
                    await updateItem(recreated.id, { isDone: true });
                  }
                }),
              );
            },
          },
        });
      } catch (err) {
        setItems(prevItems);
        showToast(err instanceof Error ? err.message : 'Failed to clear completed tasks.', {
          tone: 'error',
        });
      }
    },
    [items, createItem, updateItem, showToast],
  );

  const reorderItems = useCallback(
    async (listId: string, orderedItemIds: string[]) => {
      const prevItems = items;
      const posMap = new Map<string, number>();
      orderedItemIds.forEach((id, idx) => posMap.set(id, (idx + 1) * 1000));

      setItems((prev) =>
        prev
          .map((it) => {
            if (it.listId === listId && posMap.has(it.id)) {
              return { ...it, position: posMap.get(it.id)! };
            }
            return it;
          })
          .sort((a, b) => a.position - b.position),
      );

      try {
        await getBackend().reorderItems(listId, orderedItemIds);
      } catch (err) {
        setItems(prevItems);
        showToast(err instanceof Error ? err.message : 'Could not save new task order.', {
          tone: 'error',
        });
      }
    },
    [items, showToast],
  );

  return {
    lists,
    items,
    listCounts,
    loading,
    error,
    reload: () => loadData(false),
    createList,
    updateList,
    deleteList,
    reorderLists,
    createItem,
    updateItem,
    deleteItem,
    clearCompleted,
    reorderItems,
  };
}
