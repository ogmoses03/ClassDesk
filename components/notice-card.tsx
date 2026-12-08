import { BadgeCheck, Pin } from "lucide-react";

export interface NoticeCardProps {
  title: string;
  body: string;
  authorName: string;
  authorRole: string;
  isUrgent?: boolean;
  isPinned?: boolean;
  categoryLabel?: string;
  scopeLabel?: string;
  postedLabel: string;
  editedLabel?: string;
}

// An official notice. Used on the landing page as a sample and in the real feed.
export function NoticeCard({
  title,
  body,
  authorName,
  authorRole,
  isUrgent,
  isPinned,
  categoryLabel,
  scopeLabel,
  postedLabel,
  editedLabel,
}: NoticeCardProps) {
  return (
    <article className="rounded-lg border border-hairline bg-surface p-5">
      {isPinned || isUrgent || categoryLabel || scopeLabel ? (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          {isPinned ? (
            <span className="inline-flex items-center gap-1 text-muted">
              <Pin size={14} aria-hidden="true" /> Pinned
            </span>
          ) : null}
          {isUrgent ? (
            <span className="rounded-full border border-urgent/40 bg-urgent/5 px-2.5 py-0.5 font-medium text-urgent">
              Urgent
            </span>
          ) : null}
          {categoryLabel ? (
            <span className="rounded-full bg-accent-tint px-2.5 py-0.5 text-accent">{categoryLabel}</span>
          ) : null}
          {scopeLabel ? <span className="text-muted">{scopeLabel}</span> : null}
        </div>
      ) : null}

      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-2 whitespace-pre-line text-base leading-relaxed">{body}</p>

      <footer className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-hairline pt-3 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          <BadgeCheck size={16} className="text-accent" aria-hidden="true" />
          {authorName}
        </span>
        <span>{authorRole}</span>
        <span>{postedLabel}</span>
        {editedLabel ? <span className="text-ink">{editedLabel}</span> : null}
      </footer>
    </article>
  );
}
