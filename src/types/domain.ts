export type Priority = 'none' | 'low' | 'medium' | 'high';
export type ShareRole = 'viewer' | 'editor';
export type FilterMode = 'all' | 'open' | 'done';
export type ViewMode = 'list' | 'table';
export type SortMode = 'manual' | 'dueDate' | 'priority' | 'created';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
}

export interface TodoList {
  id: string;
  ownerId: string;
  name: string;
  color: string;
  icon: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  /** True when the current signed-in user is NOT the owner */
  isShared: boolean;
  /** Effective role for the current user */
  shareRole: 'owner' | ShareRole;
  /** Optional owner email shown on shared lists */
  ownerEmail?: string;
}

export interface TodoItem {
  id: string;
  listId: string;
  createdBy: string;
  title: string;
  notes: string | null;
  isDone: boolean;
  dueDate: string | null; // YYYY-MM-DD local calendar date
  priority: Priority;
  position: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListShare {
  id: string;
  listId: string;
  sharedWithUserId: string;
  email: string;
  role: ShareRole;
  createdAt: string;
}

export interface CreateItemInput {
  listId: string;
  title: string;
  dueDate?: string | null;
  priority?: Priority;
  notes?: string | null;
}

export interface UpdateItemPatch {
  title?: string;
  notes?: string | null;
  isDone?: boolean;
  dueDate?: string | null;
  priority?: Priority;
}

export const LIST_COLORS = [
  '#6366F1', // Indigo
  '#3B82F6', // Royal Blue
  '#0EA5E9', // Sky
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#F43F5E', // Rose
  '#8B5CF6', // Violet
  '#64748B', // Slate
] as const;

/** High → None, the order priority menus render in. */
export const PRIORITY_ORDER: Priority[] = ['high', 'medium', 'low', 'none'];

/** Avatar gradients a user can pick in Profile settings. */
export const AVATAR_ACCENTS = [
  { id: 'indigo', label: 'Indigo', className: 'from-indigo-500 to-sky-500' },
  { id: 'violet', label: 'Violet', className: 'from-violet-500 to-fuchsia-500' },
  { id: 'emerald', label: 'Emerald', className: 'from-emerald-500 to-teal-500' },
  { id: 'amber', label: 'Amber', className: 'from-amber-500 to-orange-500' },
  { id: 'rose', label: 'Rose', className: 'from-rose-500 to-pink-500' },
  { id: 'graphite', label: 'Graphite', className: 'from-slate-600 to-slate-900' },
] as const;

export type AvatarAccentId = (typeof AVATAR_ACCENTS)[number]['id'];

export const DEFAULT_AVATAR_ACCENT: AvatarAccentId = 'indigo';

export function getAvatarAccentClass(id: AvatarAccentId): string {
  return (
    AVATAR_ACCENTS.find((accent) => accent.id === id) ?? AVATAR_ACCENTS[0]
  ).className;
}

export const PRIORITY_META: Record<
  Priority,
  { label: string; rank: number; badgeClass: string; dotClass: string }
> = {
  high: {
    label: 'High',
    rank: 3,
    badgeClass:
      'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
    dotClass: 'bg-rose-500',
  },
  medium: {
    label: 'Medium',
    rank: 2,
    badgeClass:
      'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    dotClass: 'bg-amber-500',
  },
  low: {
    label: 'Low',
    rank: 1,
    badgeClass:
      'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
    dotClass: 'bg-sky-500',
  },
  none: {
    label: 'None',
    rank: 0,
    badgeClass:
      'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200/80 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700',
    dotClass: 'bg-slate-300 dark:bg-slate-600',
  },
};
