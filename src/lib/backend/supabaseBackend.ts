import type { User } from '@supabase/supabase-js';
import type {
  CreateItemInput,
  ListShare,
  Priority,
  ShareRole,
  TodoItem,
  TodoList,
  UpdateItemPatch,
  UserProfile,
} from '../../types/domain';
import { normalizeAuthError } from '../authErrors';
import { getSupabaseClient } from '../supabase';
import type { AuthChangeEvent, AuthResult, BackendAdapter } from './types';

function mapUser(u: User | null): UserProfile | null {
  if (!u) return null;
  const email = u.email ?? '';
  const metaName =
    typeof u.user_metadata?.display_name === 'string' && u.user_metadata.display_name.trim()
      ? u.user_metadata.display_name.trim()
      : email.split('@')[0] || 'User';
  return {
    id: u.id,
    email,
    displayName: metaName,
  };
}

interface RawListRow {
  id: string;
  owner_id: string;
  name: string;
  color: string;
  icon: string;
  position: number;
  created_at: string;
  updated_at: string;
}

interface RawItemRow {
  id: string;
  list_id: string;
  created_by: string;
  title: string;
  notes: string | null;
  is_done: boolean;
  due_date: string | null;
  priority: Priority;
  position: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface RawShareRow {
  id: string;
  list_id: string;
  shared_with_user_id: string;
  email: string;
  role: ShareRole;
  created_at: string;
}

function mapItem(row: RawItemRow): TodoItem {
  return {
    id: row.id,
    listId: row.list_id,
    createdBy: row.created_by,
    title: row.title,
    notes: row.notes,
    isDone: row.is_done,
    dueDate: row.due_date,
    priority: row.priority,
    position: row.position,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const supabaseBackend: BackendAdapter = {
  mode: 'supabase',

  async getCurrentUser() {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    return mapUser(data.session?.user ?? null);
  },

  onAuthStateChange(callback: (change: AuthChangeEvent) => void) {
    const supabase = getSupabaseClient();
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const mapped =
        event === 'PASSWORD_RECOVERY'
          ? 'PASSWORD_RECOVERY'
          : event === 'SIGNED_OUT'
            ? 'SIGNED_OUT'
            : event === 'TOKEN_REFRESHED'
              ? 'TOKEN_REFRESHED'
              : event === 'USER_UPDATED'
                ? 'USER_UPDATED'
                : 'SIGNED_IN';
      callback({ event: mapped, user: mapUser(session?.user ?? null) });
    });
    return () => {
      data.subscription.unsubscribe();
    };
  },

  async signUp(email: string, password: string, displayName?: string): Promise<AuthResult> {
    const supabase = getSupabaseClient();
    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: { display_name: displayName?.trim() || normalizedEmail.split('@')[0] },
      },
    });

    if (error) {
      return { user: null, error: normalizeAuthError(error, 'signup') };
    }

    // Supabase returns a fake user with empty identities when email enumeration protection is on
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        user: null,
        error: 'An account with this email already exists. Try signing in instead.',
      };
    }

    if (!data.session) {
      return {
        user: null,
        error: null,
        needsEmailConfirmation: true,
      };
    }

    return { user: mapUser(data.user), error: null };
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      return { user: null, error: normalizeAuthError(error, 'login') };
    }
    return { user: mapUser(data.user), error: null };
  },

  async signOut() {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
  },

  async resetPasswordForEmail(email: string, redirectTo: string) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo,
    });
    return { error: error ? normalizeAuthError(error, 'reset') : null };
  },

  async updatePassword(password: string) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.updateUser({ password });
    return { error: error ? normalizeAuthError(error, 'reset') : null };
  },

  async signInWithOAuth(provider: 'google' | 'github', redirectTo: string) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    return { error: error ? normalizeAuthError(error, 'login') : null };
  },

  async updateProfile(patch: { displayName: string }): Promise<AuthResult> {
    const supabase = getSupabaseClient();
    const displayName = patch.displayName.trim();
    if (!displayName) return { user: null, error: 'Please enter a display name.' };
    if (displayName.length > 60) {
      return { user: null, error: 'Display name must be 60 characters or fewer.' };
    }

    const { data, error } = await supabase.auth.updateUser({
      data: { display_name: displayName },
    });
    if (error) return { user: null, error: normalizeAuthError(error, 'profile') };

    // Mirror into `profiles` so collaborators see the new name too. Best effort:
    // the auth metadata above is the source of truth for the signed-in session.
    if (data.user) {
      await supabase.from('profiles').update({ display_name: displayName }).eq('id', data.user.id);
    }

    return { user: mapUser(data.user), error: null };
  },

  async fetchLists(userId: string): Promise<TodoList[]> {
    const supabase = getSupabaseClient();

    const [{ data: listRows, error: listErr }, { data: shareRows }] = await Promise.all([
      supabase.from('lists').select('*').order('position', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('list_shares').select('list_id, role').eq('shared_with_user_id', userId),
    ]);

    if (listErr) throw new Error(listErr.message);

    const shareRoleMap = new Map<string, ShareRole>();
    for (const s of shareRows ?? []) {
      shareRoleMap.set(s.list_id as string, s.role as ShareRole);
    }

    return ((listRows ?? []) as RawListRow[]).map((row) => {
      const isShared = row.owner_id !== userId;
      return {
        id: row.id,
        ownerId: row.owner_id,
        name: row.name,
        color: row.color,
        icon: row.icon,
        position: row.position,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        isShared,
        shareRole: isShared ? (shareRoleMap.get(row.id) ?? 'viewer') : 'owner',
      };
    });
  },

  async createList(userId: string, name: string, color: string, icon = 'list'): Promise<TodoList> {
    const supabase = getSupabaseClient();
    const position = Date.now();
    const { data, error } = await supabase
      .from('lists')
      .insert({
        owner_id: userId,
        name: name.trim(),
        color,
        icon,
        position,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    const row = data as RawListRow;
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      color: row.color,
      icon: row.icon,
      position: row.position,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isShared: false,
      shareRole: 'owner',
    };
  },

  async updateList(
    listId: string,
    patch: { name?: string; color?: string; icon?: string },
  ): Promise<TodoList> {
    const supabase = getSupabaseClient();
    const updates: Record<string, string> = {};
    if (patch.name !== undefined) updates.name = patch.name.trim();
    if (patch.color !== undefined) updates.color = patch.color;
    if (patch.icon !== undefined) updates.icon = patch.icon;

    const { data, error } = await supabase
      .from('lists')
      .update(updates)
      .eq('id', listId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    const row = data as RawListRow;
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      color: row.color,
      icon: row.icon,
      position: row.position,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isShared: false,
      shareRole: 'owner',
    };
  },

  async deleteList(listId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('lists').delete().eq('id', listId);
    if (error) throw new Error(error.message);
  },

  async reorderLists(listIds: string[]): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.rpc('reorder_lists', { p_list_ids: listIds });
    if (error) throw new Error(error.message);
  },

  async fetchAllItems(): Promise<TodoItem[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('position', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return ((data ?? []) as RawItemRow[]).map(mapItem);
  },

  async createItem(userId: string, input: CreateItemInput): Promise<TodoItem> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('items')
      .insert({
        list_id: input.listId,
        created_by: userId,
        title: input.title.trim(),
        notes: input.notes ?? null,
        due_date: input.dueDate ?? null,
        priority: input.priority ?? 'none',
        is_done: false,
        position: Date.now(),
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapItem(data as RawItemRow);
  },

  async updateItem(itemId: string, patch: UpdateItemPatch): Promise<TodoItem> {
    const supabase = getSupabaseClient();
    const updates: Record<string, unknown> = {};
    if (patch.title !== undefined) updates.title = patch.title.trim();
    if (patch.notes !== undefined) updates.notes = patch.notes;
    if (patch.dueDate !== undefined) updates.due_date = patch.dueDate;
    if (patch.priority !== undefined) updates.priority = patch.priority;
    if (patch.isDone !== undefined) {
      updates.is_done = patch.isDone;
      updates.completed_at = patch.isDone ? new Date().toISOString() : null;
    }

    const { data, error } = await supabase
      .from('items')
      .update(updates)
      .eq('id', itemId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapItem(data as RawItemRow);
  },

  async deleteItem(itemId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('items').delete().eq('id', itemId);
    if (error) throw new Error(error.message);
  },

  async clearCompleted(listId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('list_id', listId)
      .eq('is_done', true);
    if (error) throw new Error(error.message);
  },

  async reorderItems(listId: string, itemIds: string[]): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.rpc('reorder_items', {
      p_list_id: listId,
      p_item_ids: itemIds,
    });
    if (error) throw new Error(error.message);
  },

  async getListShares(listId: string): Promise<ListShare[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('get_list_shares', { p_list_id: listId });
    if (error) throw new Error(error.message);
    return ((data ?? []) as RawShareRow[]).map((s) => ({
      id: s.id,
      listId: s.list_id,
      sharedWithUserId: s.shared_with_user_id,
      email: s.email,
      role: s.role,
      createdAt: s.created_at,
    }));
  },

  async shareListByEmail(listId: string, email: string, role: ShareRole): Promise<ListShare> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('share_list_by_email', {
      p_list_id: listId,
      p_email: email.trim().toLowerCase(),
      p_role: role,
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? (data[0] as RawShareRow) : (data as RawShareRow);
    return {
      id: row.id,
      listId: row.list_id,
      sharedWithUserId: row.shared_with_user_id,
      email: row.email,
      role: row.role,
      createdAt: row.created_at,
    };
  },

  async removeListShare(shareId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('list_shares').delete().eq('id', shareId);
    if (error) throw new Error(error.message);
  },

  subscribeToChanges(userId: string, onChange: () => void): () => void {
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel(`cadence-sync-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lists' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'list_shares' }, onChange)
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  },
};
