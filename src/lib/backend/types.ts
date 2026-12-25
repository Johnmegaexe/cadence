import type {
  CreateItemInput,
  ListShare,
  ShareRole,
  TodoItem,
  TodoList,
  UpdateItemPatch,
  UserProfile,
} from '../../types/domain';

export interface AuthResult {
  user: UserProfile | null;
  error: string | null;
  needsEmailConfirmation?: boolean;
}

export interface AuthChangeEvent {
  event: 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED' | 'PASSWORD_RECOVERY' | 'USER_UPDATED';
  user: UserProfile | null;
}

export interface BackendAdapter {
  mode: 'supabase' | 'mock';

  // Auth
  getCurrentUser(): Promise<UserProfile | null>;
  onAuthStateChange(callback: (change: AuthChangeEvent) => void): () => void;
  signUp(email: string, password: string, displayName?: string): Promise<AuthResult>;
  signIn(email: string, password: string): Promise<AuthResult>;
  signOut(): Promise<void>;
  resetPasswordForEmail(email: string, redirectTo: string): Promise<{ error: string | null }>;
  updatePassword(password: string): Promise<{ error: string | null }>;
  signInWithOAuth(provider: 'google' | 'github', redirectTo: string): Promise<{ error: string | null }>;
  updateProfile(patch: { displayName: string }): Promise<AuthResult>;

  // Lists
  fetchLists(userId: string): Promise<TodoList[]>;
  createList(userId: string, name: string, color: string, icon?: string): Promise<TodoList>;
  updateList(listId: string, patch: { name?: string; color?: string; icon?: string }): Promise<TodoList>;
  deleteList(listId: string): Promise<void>;
  reorderLists(listIds: string[]): Promise<void>;

  // Items
  fetchAllItems(): Promise<TodoItem[]>;
  createItem(userId: string, input: CreateItemInput): Promise<TodoItem>;
  updateItem(itemId: string, patch: UpdateItemPatch): Promise<TodoItem>;
  deleteItem(itemId: string): Promise<void>;
  clearCompleted(listId: string): Promise<void>;
  reorderItems(listId: string, itemIds: string[]): Promise<void>;

  // Sharing
  getListShares(listId: string): Promise<ListShare[]>;
  shareListByEmail(listId: string, email: string, role: ShareRole): Promise<ListShare>;
  removeListShare(shareId: string): Promise<void>;

  // Realtime sync
  subscribeToChanges(userId: string, onChange: () => void): () => void;
}
