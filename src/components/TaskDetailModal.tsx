import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CalendarPlus,
  Check,
  Download,
  ExternalLink,
  Flag,
  ListTodo,
  NotebookPen,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ModalBody, ModalHeader, ModalShell } from './ModalShell';
import { DatePickerPopover } from './DatePickerPopover';
import { PriorityMenu } from './PriorityMenu';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { useToast } from '../context/ToastContext';
import {
  buildGoogleCalendarUrl,
  buildOutlookCalendarUrl,
  downloadIcsFile,
  type CalendarEventInput,
} from '../lib/calendarLinks';
import { formatLongDate, formatTimestamp, isOverdue } from '../lib/dateUtils';
import type { TodoItem, TodoList, UpdateItemPatch } from '../types/domain';

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-1.5 sm:min-h-0 sm:px-3.5 sm:py-3">
      <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-500 sm:text-xs dark:text-slate-400">
        {icon}
        {label}
      </span>
      <div className="flex min-w-0 justify-end">{children}</div>
    </div>
  );
}

/**
 * Full task record: rename, notes, due date, priority, calendar hand-off and
 * delete. Opened by tapping a task's name in any view.
 *
 * Phones get a full-height sheet: sticky header, scrolling body, and the
 * complete/reopen action pinned in a footer so it is always under a thumb.
 * Tablets and up keep the centred card with that action inline, right under
 * the title.
 */
export function TaskDetailModal({
  item,
  list,
  canEdit,
  onUpdate,
  onDelete,
  onClose,
}: {
  item: TodoItem | null;
  list: TodoList | null;
  canEdit: boolean;
  onUpdate: (itemId: string, patch: UpdateItemPatch) => void;
  onDelete: (itemId: string) => void;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const isMobile = useIsMobileViewport();
  const [titleDraft, setTitleDraft] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const itemId = item?.id ?? null;
  const loadedIdRef = useRef<string | null>(null);

  // Seed drafts once per opened task. Deliberately not re-synced on every
  // update, so editing one field never discards what's typed in another.
  useEffect(() => {
    if (!item) {
      loadedIdRef.current = null;
      return;
    }
    if (loadedIdRef.current === item.id) return;
    loadedIdRef.current = item.id;
    setTitleDraft(item.title);
    setNotesDraft(item.notes ?? '');
    setNotesSaved(false);
    setConfirmingDelete(false);
  }, [item]);

  // Grow the title field to fit its content. `isMobile` is a dependency
  // because the title renders a step smaller on phones, so crossing the
  // breakpoint changes how many lines the same text needs.
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [titleDraft, itemId, isMobile]);

  if (!item) return null;

  const overdue = isOverdue(item.dueDate, item.isDone);
  const dueLabel = formatLongDate(item.dueDate);

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setTitleDraft(item.title);
      return;
    }
    if (trimmed !== item.title) onUpdate(item.id, { title: trimmed });
  };

  const commitNotes = () => {
    const next = notesDraft.trim();
    const current = item.notes ?? '';
    if (next === current) return;
    onUpdate(item.id, { notes: next || null });
    setNotesSaved(true);
    window.setTimeout(() => setNotesSaved(false), 2200);
  };

  const calendarEvent: CalendarEventInput | null = item.dueDate
    ? {
        id: item.id,
        title: item.title,
        dueDate: item.dueDate,
        notes: item.notes,
        listName: list?.name ?? null,
      }
    : null;

  const googleUrl = calendarEvent ? buildGoogleCalendarUrl(calendarEvent) : null;
  const outlookUrl = calendarEvent ? buildOutlookCalendarUrl(calendarEvent) : null;

  const handleDownloadIcs = () => {
    if (!calendarEvent) return;
    if (downloadIcsFile(calendarEvent)) {
      showToast('Calendar file downloaded — open it to add the event', { tone: 'success' });
    } else {
      showToast('Could not generate the calendar file.', { tone: 'error' });
    }
  };

  const handleDelete = () => {
    onDelete(item.id);
    onClose();
  };

  const calendarButtonClass =
    'flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white/80 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.98] sm:min-h-0 sm:text-xs dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-indigo-400/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-200';

  // Rendered once — pinned in the footer on phones, inline under the title on
  // tablets and up. Never both: an integration test resolves "Mark complete"
  // to exactly one button inside the dialog.
  const primaryAction = (
    <button
      type="button"
      disabled={!canEdit}
      onClick={() => onUpdate(item.id, { isDone: !item.isDone })}
      className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-base font-semibold shadow-xs transition active:scale-[0.99] disabled:cursor-default disabled:opacity-50 sm:py-3 sm:text-sm ${
        item.isDone
          ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
          : 'bg-emerald-600 text-white hover:bg-emerald-500'
      }`}
    >
      {item.isDone ? (
        <>
          <RotateCcw className="h-4 w-4" />
          Reopen task
        </>
      ) : (
        <>
          <Check className="h-4 w-4 stroke-[3]" />
          Mark complete
        </>
      )}
    </button>
  );

  return (
    <ModalShell
      open
      onClose={onClose}
      ariaLabel={`Task details: ${item.title}`}
      maxWidth="sm:max-w-xl"
      fullHeight
      footer={isMobile ? primaryAction : undefined}
    >
      <ModalHeader
        onClose={onClose}
        closeLabel="Close task details"
        eyebrow={
          list ? (
            <>
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: list.color }}
                aria-hidden="true"
              />
              <span className="truncate normal-case tracking-normal">{list.name}</span>
            </>
          ) : undefined
        }
        title={
          <span className="inline-flex items-center gap-2">
            Task details
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide sm:text-[10px] ${
                item.isDone
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
                  : overdue
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
                    : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
              }`}
            >
              {item.isDone ? 'Completed' : overdue ? 'Overdue' : 'Open'}
            </span>
          </span>
        }
      />

      <ModalBody>
        {/* Title */}
        <label className="block">
          <span className="sr-only">Task name</span>
          <textarea
            ref={titleRef}
            rows={1}
            value={titleDraft}
            readOnly={!canEdit}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitTitle();
                e.currentTarget.blur();
              }
              if (e.key === 'Escape') {
                setTitleDraft(item.title);
                e.currentTarget.blur();
              }
            }}
            aria-label="Task name"
            placeholder="Task name"
            className={`font-display w-full resize-none overflow-hidden rounded-2xl border border-transparent bg-transparent px-3 py-2.5 text-lg font-bold leading-snug tracking-tight text-slate-900 outline-none transition sm:py-2 sm:text-2xl dark:text-white ${
              canEdit
                ? 'hover:border-slate-200/90 hover:bg-white/60 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/12 dark:hover:border-white/10 dark:hover:bg-white/5 dark:focus:bg-slate-900/70'
                : 'cursor-default'
            } ${item.isDone ? 'text-slate-400 line-through dark:text-slate-500' : ''}`}
          />
        </label>

        {/* Primary action — phones get it pinned in the sheet footer instead */}
        {!isMobile && <div className="mt-2">{primaryAction}</div>}

        {/*
          Properties. The due-date and priority triggers belong to components
          this file doesn't own, so their phone-sized hit area is set from the
          outside here and handed straight back at `sm`.
        */}
        <div className="mt-4 divide-y divide-slate-200/70 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/60 [&_button]:min-h-11 [&_button]:px-3 sm:[&_button]:min-h-0 sm:[&_button]:px-2.5 dark:divide-white/8 dark:border-white/10 dark:bg-white/[0.03]">
          <DetailRow
            icon={<CalendarCheck className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
            label="Due date"
          >
            <DatePickerPopover
              value={item.dueDate}
              isDone={item.isDone}
              disabled={!canEdit}
              label="Due date"
              onChange={(dueDate) => onUpdate(item.id, { dueDate })}
            />
          </DetailRow>

          <DetailRow icon={<Flag className="h-4 w-4 sm:h-3.5 sm:w-3.5" />} label="Priority">
            <PriorityMenu
              value={item.priority}
              disabled={!canEdit}
              onChange={(priority) => onUpdate(item.id, { priority })}
            />
          </DetailRow>

          <DetailRow icon={<ListTodo className="h-4 w-4 sm:h-3.5 sm:w-3.5" />} label="List">
            <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-semibold text-slate-700 sm:text-xs dark:text-slate-200">
              {list && (
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: list.color }}
                  aria-hidden="true"
                />
              )}
              <span className="truncate">{list?.name ?? 'Unknown list'}</span>
            </span>
          </DetailRow>
        </div>

        {overdue && dueLabel && (
          <p className="mt-2 flex items-start gap-1.5 px-1 text-xs font-medium text-rose-600 sm:items-center sm:text-[11px] dark:text-rose-400">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" />
            <span className="min-w-0">This task was due {dueLabel}.</span>
          </p>
        )}

        {/* Notes */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <NotebookPen className="h-3.5 w-3.5" />
              Notes
            </span>
            {notesSaved && (
              <span className="animate-fade-in text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Saved
              </span>
            )}
          </div>
          <textarea
            rows={4}
            value={notesDraft}
            readOnly={!canEdit}
            onChange={(e) => setNotesDraft(e.target.value)}
            onBlur={commitNotes}
            aria-label="Task notes"
            placeholder={canEdit ? 'Add context, links or next steps…' : 'No notes'}
            className={`soft-scroll w-full resize-none overscroll-contain rounded-2xl border border-slate-200/90 bg-white/80 px-3.5 py-3 text-base leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 sm:resize-y sm:text-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:placeholder:text-slate-500 ${
              canEdit
                ? 'focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/12 dark:focus:bg-slate-900/70'
                : 'cursor-default'
            }`}
          />
          {canEdit && (
            <p className="mt-1 px-1 text-xs text-slate-400 sm:text-[11px] dark:text-slate-500">
              Notes save automatically when you tap away.
            </p>
          )}
        </div>

        {/* Calendar hand-off */}
        <div className="mt-5">
          <span className="mb-1.5 block px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Add to calendar
          </span>

          {calendarEvent ? (
            <>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-1.5">
                {googleUrl && (
                  <a
                    href={googleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={calendarButtonClass}
                  >
                    <CalendarPlus className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
                    Google
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-50" />
                  </a>
                )}
                {outlookUrl && (
                  <a
                    href={outlookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={calendarButtonClass}
                  >
                    <CalendarPlus className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
                    Outlook
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-50" />
                  </a>
                )}
                <button type="button" onClick={handleDownloadIcs} className={calendarButtonClass}>
                  <Download className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
                  Apple / .ics
                </button>
              </div>
              <p className="mt-1.5 px-1 text-xs text-slate-400 sm:text-[11px] dark:text-slate-500">
                Creates an all-day event on {dueLabel}.
              </p>
            </>
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-300/90 px-3.5 py-3 text-sm text-slate-500 sm:text-xs dark:border-white/15 dark:text-slate-400">
              Set a due date to send this task to Google Calendar, Outlook or Apple Calendar.
            </p>
          )}
        </div>

        {/* Metadata — stacked label/value rows on a phone, two columns at `sm` */}
        <dl className="mt-5 grid grid-cols-1 rounded-2xl bg-slate-100/70 px-3.5 py-2 text-xs sm:grid-cols-2 sm:gap-x-4 sm:gap-y-2 sm:py-3 sm:text-[11px] dark:bg-white/[0.04]">
          <div className="flex items-baseline justify-between gap-3 py-1.5 sm:block sm:py-0">
            <dt className="shrink-0 font-semibold text-slate-400 dark:text-slate-500">Created</dt>
            <dd className="min-w-0 text-right font-medium text-slate-700 sm:mt-0.5 sm:text-left dark:text-slate-200">
              {formatTimestamp(item.createdAt) ?? '—'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 py-1.5 sm:block sm:py-0">
            <dt className="shrink-0 font-semibold text-slate-400 dark:text-slate-500">
              {item.isDone ? 'Completed' : 'Last updated'}
            </dt>
            <dd className="min-w-0 text-right font-medium text-slate-700 sm:mt-0.5 sm:text-left dark:text-slate-200">
              {(item.isDone
                ? formatTimestamp(item.completedAt)
                : formatTimestamp(item.updatedAt)) ?? '—'}
            </dd>
          </div>
        </dl>

        {/* Delete */}
        {canEdit && (
          <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-white/10">
            {confirmingDelete ? (
              <div className="flex flex-col gap-2 rounded-2xl border border-rose-200 bg-rose-50/80 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-rose-500/30 dark:bg-rose-500/10">
                <p className="text-sm font-semibold text-rose-700 sm:text-xs dark:text-rose-300">
                  Delete this task permanently?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="min-h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:min-h-0 sm:flex-initial sm:text-xs dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Keep it
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="min-h-11 flex-1 rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-500 active:scale-[0.98] sm:min-h-0 sm:flex-initial sm:text-xs"
                  >
                    Delete task
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-[0.99] sm:min-h-0 sm:text-xs dark:text-rose-400 dark:hover:bg-rose-500/15"
              >
                <Trash2 className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
                Delete task
              </button>
            )}
          </div>
        )}
      </ModalBody>
    </ModalShell>
  );
}
