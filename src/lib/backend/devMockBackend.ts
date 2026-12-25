import type {
  CreateItemInput,
  ListShare,
  ShareRole,
  TodoItem,
  TodoList,
  UpdateItemPatch,
  UserProfile,
} from '../../types/domain';
import { getTodayIso, getTomorrowIso, toLocalIsoDate } from '../dateUtils';
import type { AuthChangeEvent, AuthResult, BackendAdapter } from './types';

interface MockUserRecord {
  id: string;
  email: string;
  password: string;
  displayName: string;
}

interface MockState {
  users: MockUserRecord[];
  currentUserId: string | null;
  lists: Array<Omit<TodoList, 'isShared' | 'shareRole'>>;
  items: TodoItem[];
  shares: Array<{ id: string; listId: string; sharedWithUserId: string; role: ShareRole; createdAt: string }>;
}

const STORAGE_KEY = 'cadence-dev-mock-state-v1';

function offsetIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalIsoDate(d);
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createInitialState(): MockState {
  const judgeId = '00000000-0000-4000-8000-000000000001';
  const teammateId = '00000000-0000-4000-8000-000000000002';
  const now = new Date().toISOString();

  const list1 = '10000000-0000-4000-8000-000000000001';
  const list2 = '10000000-0000-4000-8000-000000000002';
  const list3 = '10000000-0000-4000-8000-000000000003';
  const sharedList = '10000000-0000-4000-8000-000000000004';

  return {
    users: [
      {
        id: judgeId,
        email: 'judge@cadence.app',
        password: 'CadenceJudge2026!',
        displayName: 'Judge Preview',
      },
      {
        id: teammateId,
        email: 'maya@cadence.app',
        password: 'MayaPassword2026!',
        displayName: 'Maya Lin',
      },
    ],
    currentUserId: null,
    lists: [
      {
        id: list1,
        ownerId: judgeId,
        name: 'Product Launch',
        color: '#6366F1',
        icon: 'rocket',
        position: 1000,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: list2,
        ownerId: judgeId,
        name: 'Personal Focus',
        color: '#10B981',
        icon: 'sparkles',
        position: 2000,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: list3,
        ownerId: judgeId,
        name: 'Weekend Errands',
        color: '#F59E0B',
        icon: 'sun',
        position: 3000,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: sharedList,
        ownerId: teammateId,
        name: 'Bootcamp Review',
        color: '#0EA5E9',
        icon: 'users',
        position: 1000,
        createdAt: now,
        updatedAt: now,
      },
    ],
    shares: [
      {
        id: '20000000-0000-4000-8000-000000000001',
        listId: sharedList,
        sharedWithUserId: judgeId,
        role: 'editor',
        createdAt: now,
      },
    ],
    items: [
      {
        id: '30000000-0000-4000-8000-000000000001',
        listId: list1,
        createdBy: judgeId,
        title: 'Finalize Cloudflare Workers URL & security headers',
        notes: null,
        isDone: false,
        dueDate: getTodayIso(),
        priority: 'high',
        position: 1000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000002',
        listId: list1,
        createdBy: judgeId,
        title: 'Verify Supabase RLS isolation across two user accounts',
        notes: null,
        isDone: false,
        dueDate: offsetIso(-1),
        priority: 'high',
        position: 2000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000003',
        listId: list1,
        createdBy: judgeId,
        title: 'Record 2-minute walkthrough demo for the judges',
        notes: null,
        isDone: false,
        dueDate: offsetIso(2),
        priority: 'medium',
        position: 3000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000004',
        listId: list1,
        createdBy: judgeId,
        title: 'Test drag-and-drop & table sorting on iPhone Safari',
        notes: null,
        isDone: false,
        dueDate: getTomorrowIso(),
        priority: 'medium',
        position: 4000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000005',
        listId: list1,
        createdBy: judgeId,
        title: 'Craft Apple & Antigravity design tokens and dark mode',
        notes: null,
        isDone: true,
        dueDate: offsetIso(-2),
        priority: 'low',
        position: 5000,
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000006',
        listId: list1,
        createdBy: judgeId,
        title: 'Generate installable PWA manifest & crisp app icons',
        notes: null,
        isDone: true,
        dueDate: offsetIso(-1),
        priority: 'none',
        position: 6000,
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000007',
        listId: list2,
        createdBy: judgeId,
        title: 'Try Zen Focus Mode with a 25-minute deep work sprint',
        notes: null,
        isDone: false,
        dueDate: getTodayIso(),
        priority: 'medium',
        position: 1000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000008',
        listId: list2,
        createdBy: judgeId,
        title: 'Read HIG motion curves & tactile depth guidelines',
        notes: null,
        isDone: false,
        dueDate: offsetIso(4),
        priority: 'low',
        position: 2000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000009',
        listId: list2,
        createdBy: judgeId,
        title: 'Morning 5K run along the waterfront',
        notes: null,
        isDone: true,
        dueDate: getTodayIso(),
        priority: 'none',
        position: 3000,
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000010',
        listId: list3,
        createdBy: judgeId,
        title: 'Return architecture book before noon',
        notes: null,
        isDone: false,
        dueDate: offsetIso(-2),
        priority: 'high',
        position: 1000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000011',
        listId: list3,
        createdBy: judgeId,
        title: 'Pick up specialty coffee beans & oat milk',
        notes: null,
        isDone: false,
        dueDate: offsetIso(3),
        priority: 'low',
        position: 2000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000012',
        listId: sharedList,
        createdBy: teammateId,
        title: 'Double-check live HTTPS link on mobile browser',
        notes: null,
        isDone: false,
        dueDate: getTomorrowIso(),
        priority: 'high',
        position: 1000,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '30000000-0000-4000-8000-000000000013',
        listId: sharedList,
        createdBy: judgeId,
        title: 'Add test account credentials to submission README',
        notes: null,
        isDone: true,
        dueDate: getTodayIso(),
        priority: 'medium',
        position: 2000,
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

let memoryState: MockState | null = null;
const authListeners = new Set<(change: AuthChangeEvent) => void>();
const dataListeners = new Set<() => void>();

function loadState(): MockState {
  if (memoryState) return memoryState;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      memoryState = JSON.parse(raw) as MockState;
      return memoryState;
    }
  } catch {
    // ignore storage errors
  }
  memoryState = createInitialState();
  return memoryState;
}

function saveState(state: MockState) {
  memoryState = state;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetMockBackendState() {
  memoryState = createInitialState();
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  authListeners.clear();
  dataListeners.clear();
}

function toProfile(u: MockUserRecord | undefined): UserProfile | null {
  if (!u) return null;
  return { id: u.id, email: u.email, displayName: u.displayName };
}

function getActiveUser(): MockUserRecord | null {
  const s = loadState();
  if (!s.currentUserId) return null;
  return s.users.find((u) => u.id === s.currentUserId) ?? null;
}

function emitAuth(event: AuthChangeEvent['event'], user: UserProfile | null) {
  for (const cb of authListeners) {
    cb({ event, user });
  }
}

function emitData() {
  for (const cb of dataListeners) cb();
}

function canRead(s: MockState, userId: string, listId: string): boolean {
  const list = s.lists.find((l) => l.id === listId);
  if (!list) return false;
  if (list.ownerId === userId) return true;
  return s.shares.some((sh) => sh.listId === listId && sh.sharedWithUserId === userId);
}

function canEdit(s: MockState, userId: string, listId: string): boolean {
  const list = s.lists.find((l) => l.id === listId);
  if (!list) return false;
  if (list.ownerId === userId) return true;
  return s.shares.some(
    (sh) => sh.listId === listId && sh.sharedWithUserId === userId && sh.role === 'editor',
  );
}

export const devMockBackend: BackendAdapter = {
  mode: 'mock',

  async getCurrentUser() {
    return toProfile(getActiveUser() ?? undefined);
  },

  onAuthStateChange(callback) {
    authListeners.add(callback);
    return () => {
      authListeners.delete(callback);
    };
  },

  async signUp(email: string, password: string, displayName?: string): Promise<AuthResult> {
    const s = loadState();
    const normalized = email.trim().toLowerCase();
    if (!normalized) return { user: null, error: 'Please enter your email address.' };
    if (password.length < 6) {
      return { user: null, error: 'Password must be at least 6 characters long.' };
    }
    if (s.users.some((u) => u.email.toLowerCase() === normalized)) {
      return {
        user: null,
        error: 'An account with this email already exists. Try signing in instead.',
      };
    }

    const user: MockUserRecord = {
      id: makeId('user'),
      email: normalized,
      password,
      displayName: displayName?.trim() || normalized.split('@')[0],
    };
    s.users.push(user);
    s.currentUserId = user.id;
    saveState(s);
    const profile = toProfile(user);
    emitAuth('SIGNED_IN', profile);
    return { user: profile, error: null };
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    const s = loadState();
    const normalized = email.trim().toLowerCase();
    const found = s.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found || found.password !== password) {
      return {
        user: null,
        error: 'Invalid email or password. Please check your details and try again.',
      };
    }
    s.currentUserId = found.id;
    saveState(s);
    const profile = toProfile(found);
    emitAuth('SIGNED_IN', profile);
    return { user: profile, error: null };
  },

  async signOut() {
    const s = loadState();
    s.currentUserId = null;
    saveState(s);
    emitAuth('SIGNED_OUT', null);
  },

  async resetPasswordForEmail(email: string) {
    if (!email.trim()) return { error: 'Please enter your email address.' };
    return { error: null };
  },

  async updatePassword(password: string) {
    const user = getActiveUser();
    if (!user) return { error: 'No active session.' };
    if (password.length < 6) return { error: 'Password must be at least 6 characters long.' };
    const s = loadState();
    const target = s.users.find((u) => u.id === user.id);
    if (target) target.password = password;
    saveState(s);
    return { error: null };
  },

  async signInWithOAuth() {
    return { error: 'OAuth is disabled in local preview mode. Use email and password instead.' };
  },

  async updateProfile(patch: { displayName: string }): Promise<AuthResult> {
    const active = getActiveUser();
    if (!active) return { user: null, error: 'No active session.' };
    const displayName = patch.displayName.trim();
    if (!displayName) return { user: null, error: 'Please enter a display name.' };
    if (displayName.length > 60) {
      return { user: null, error: 'Display name must be 60 characters or fewer.' };
    }

    const s = loadState();
    const target = s.users.find((u) => u.id === active.id);
    if (!target) return { user: null, error: 'Account not found.' };
    target.displayName = displayName;
    saveState(s);

    const profile = toProfile(target);
    emitAuth('USER_UPDATED', profile);
    return { user: profile, error: null };
  },

  async fetchLists(userId: string): Promise<TodoList[]> {
    const s = loadState();
    const result: TodoList[] = [];
    for (const l of s.lists) {
      if (l.ownerId === userId) {
        result.push({ ...l, isShared: false, shareRole: 'owner' });
      } else {
        const share = s.shares.find((sh) => sh.listId === l.id && sh.sharedWithUserId === userId);
        if (share) {
          const owner = s.users.find((u) => u.id === l.ownerId);
          result.push({
            ...l,
            isShared: true,
            shareRole: share.role,
            ownerEmail: owner?.email,
          });
        }
      }
    }
    return result.sort((a, b) => a.position - b.position);
  },

  async createList(userId: string, name: string, color: string, icon = 'list'): Promise<TodoList> {
    const s = loadState();
    const now = new Date().toISOString();
    const list: Omit<TodoList, 'isShared' | 'shareRole'> = {
      id: makeId('list'),
      ownerId: userId,
      name: name.trim(),
      color,
      icon,
      position: Date.now(),
      createdAt: now,
      updatedAt: now,
    };
    s.lists.push(list);
    saveState(s);
    emitData();
    return { ...list, isShared: false, shareRole: 'owner' };
  },

  async updateList(listId: string, patch: { name?: string; color?: string; icon?: string }): Promise<TodoList> {
    const s = loadState();
    const user = getActiveUser();
    const target = s.lists.find((l) => l.id === listId);
    if (!target || !user || target.ownerId !== user.id) {
      throw new Error('Only the list owner can update this list.');
    }
    if (patch.name !== undefined) target.name = patch.name.trim();
    if (patch.color !== undefined) target.color = patch.color;
    if (patch.icon !== undefined) target.icon = patch.icon;
    target.updatedAt = new Date().toISOString();
    saveState(s);
    emitData();
    return { ...target, isShared: false, shareRole: 'owner' };
  },

  async deleteList(listId: string): Promise<void> {
    const s = loadState();
    const user = getActiveUser();
    const target = s.lists.find((l) => l.id === listId);
    if (!target || !user || target.ownerId !== user.id) {
      throw new Error('Only the list owner can delete this list.');
    }
    s.lists = s.lists.filter((l) => l.id !== listId);
    s.items = s.items.filter((i) => i.listId !== listId);
    s.shares = s.shares.filter((sh) => sh.listId !== listId);
    saveState(s);
    emitData();
  },

  async reorderLists(listIds: string[]): Promise<void> {
    const s = loadState();
    const user = getActiveUser();
    if (!user) return;
    listIds.forEach((id, idx) => {
      const target = s.lists.find((l) => l.id === id && l.ownerId === user.id);
      if (target) target.position = (idx + 1) * 1000;
    });
    saveState(s);
  },

  async fetchAllItems(): Promise<TodoItem[]> {
    const s = loadState();
    const user = getActiveUser();
    if (!user) return [];
    return s.items
      .filter((i) => canRead(s, user.id, i.listId))
      .sort((a, b) => a.position - b.position)
      .map((i) => ({ ...i }));
  },

  async createItem(userId: string, input: CreateItemInput): Promise<TodoItem> {
    const s = loadState();
    if (!canEdit(s, userId, input.listId)) {
      throw new Error('You do not have permission to add items to this list.');
    }
    const now = new Date().toISOString();
    const item: TodoItem = {
      id: makeId('item'),
      listId: input.listId,
      createdBy: userId,
      title: input.title.trim(),
      notes: input.notes ?? null,
      isDone: false,
      dueDate: input.dueDate ?? null,
      priority: input.priority ?? 'none',
      position: Date.now(),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    s.items.push(item);
    saveState(s);
    emitData();
    return { ...item };
  },

  async updateItem(itemId: string, patch: UpdateItemPatch): Promise<TodoItem> {
    const s = loadState();
    const user = getActiveUser();
    const target = s.items.find((i) => i.id === itemId);
    if (!target || !user || !canEdit(s, user.id, target.listId)) {
      throw new Error('You do not have permission to edit this item.');
    }
    if (patch.title !== undefined) target.title = patch.title.trim();
    if (patch.notes !== undefined) target.notes = patch.notes;
    if (patch.dueDate !== undefined) target.dueDate = patch.dueDate;
    if (patch.priority !== undefined) target.priority = patch.priority;
    if (patch.isDone !== undefined) {
      target.isDone = patch.isDone;
      target.completedAt = patch.isDone ? new Date().toISOString() : null;
    }
    target.updatedAt = new Date().toISOString();
    saveState(s);
    emitData();
    return { ...target };
  },

  async deleteItem(itemId: string): Promise<void> {
    const s = loadState();
    const user = getActiveUser();
    const target = s.items.find((i) => i.id === itemId);
    if (!target || !user || !canEdit(s, user.id, target.listId)) {
      throw new Error('You do not have permission to delete this item.');
    }
    s.items = s.items.filter((i) => i.id !== itemId);
    saveState(s);
    emitData();
  },

  async clearCompleted(listId: string): Promise<void> {
    const s = loadState();
    const user = getActiveUser();
    if (!user || !canEdit(s, user.id, listId)) {
      throw new Error('You do not have permission to clear completed items.');
    }
    s.items = s.items.filter((i) => !(i.listId === listId && i.isDone));
    saveState(s);
    emitData();
  },

  async reorderItems(listId: string, itemIds: string[]): Promise<void> {
    const s = loadState();
    const user = getActiveUser();
    if (!user || !canEdit(s, user.id, listId)) return;
    itemIds.forEach((id, idx) => {
      const target = s.items.find((i) => i.id === id && i.listId === listId);
      if (target) target.position = (idx + 1) * 1000;
    });
    saveState(s);
  },

  async getListShares(listId: string): Promise<ListShare[]> {
    const s = loadState();
    const user = getActiveUser();
    const list = s.lists.find((l) => l.id === listId);
    if (!list || !user || list.ownerId !== user.id) return [];
    return s.shares
      .filter((sh) => sh.listId === listId)
      .map((sh) => {
        const u = s.users.find((usr) => usr.id === sh.sharedWithUserId);
        return {
          id: sh.id,
          listId: sh.listId,
          sharedWithUserId: sh.sharedWithUserId,
          email: u?.email ?? 'unknown@user',
          role: sh.role,
          createdAt: sh.createdAt,
        };
      });
  },

  async shareListByEmail(listId: string, email: string, role: ShareRole): Promise<ListShare> {
    const s = loadState();
    const user = getActiveUser();
    const list = s.lists.find((l) => l.id === listId);
    if (!list || !user || list.ownerId !== user.id) {
      throw new Error('Only the list owner can share this list.');
    }
    const normalized = email.trim().toLowerCase();
    const recipient = s.users.find((u) => u.email.toLowerCase() === normalized);
    if (!recipient) {
      throw new Error(`No Cadence account found for ${normalized}. Try maya@cadence.app in preview mode.`);
    }
    if (recipient.id === user.id) {
      throw new Error('You already own this list.');
    }
    const existing = s.shares.find(
      (sh) => sh.listId === listId && sh.sharedWithUserId === recipient.id,
    );
    if (existing) {
      existing.role = role;
      saveState(s);
      return {
        id: existing.id,
        listId,
        sharedWithUserId: recipient.id,
        email: recipient.email,
        role,
        createdAt: existing.createdAt,
      };
    }
    const created = {
      id: makeId('share'),
      listId,
      sharedWithUserId: recipient.id,
      role,
      createdAt: new Date().toISOString(),
    };
    s.shares.push(created);
    saveState(s);
    emitData();
    return {
      ...created,
      email: recipient.email,
    };
  },

  async removeListShare(shareId: string): Promise<void> {
    const s = loadState();
    const user = getActiveUser();
    if (!user) return;
    const share = s.shares.find((sh) => sh.id === shareId);
    if (!share) return;
    const list = s.lists.find((l) => l.id === share.listId);
    if (list?.ownerId === user.id || share.sharedWithUserId === user.id) {
      s.shares = s.shares.filter((sh) => sh.id !== shareId);
      saveState(s);
      emitData();
    }
  },

  subscribeToChanges(_userId: string, onChange: () => void): () => void {
    dataListeners.add(onChange);
    return () => {
      dataListeners.delete(onChange);
    };
  },
};
