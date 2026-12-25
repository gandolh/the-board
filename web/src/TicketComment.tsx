import { STATUS_LABELS, type Comment, type MessageRole } from "@brief-board/shared";
import { ROLE_LABELS } from "./labels";
import { cn } from "./lib/cn";
import { HEAD, ROLE_BADGE_BASE } from "./looks";
import { MarkdownText } from "./MarkdownText";
import { when } from "./time";

const ROLE_BADGE: Record<MessageRole, string> = {
  block_reason: "border-danger bg-danger-wash text-danger",
  test_notes: "border-ready_for_test bg-test-wash text-ready_for_test",
  deploy_steps: "border-ready_for_deploy bg-surface text-ready_for_deploy",
  confirmation: "border-in_progress bg-question-wash text-in_progress",
  conclusion: "border-done bg-done-wash text-done",
  comment: "border-line bg-surface-sunk text-ink-muted",
};

const roleBadge = (role: MessageRole | null) => {
  const tint = ROLE_BADGE[role ?? "comment"];
  return cn(ROLE_BADGE_BASE, tint);
};

export function TicketComment({ comment }: { comment: Comment }) {
  return (
    <li className="py-3 not-first:border-t not-first:border-line first:pt-1">
      <div className={HEAD}>
        <span className={roleBadge(comment.role)}>{ROLE_LABELS[comment.role ?? "comment"]}</span>
        <span className="font-strong">{comment.author}</span>
        {comment.move && (
          <span className="text-ink-muted">
            {STATUS_LABELS[comment.move.from]} → {STATUS_LABELS[comment.move.to]}
          </span>
        )}
        <time className="text-ink-muted" dateTime={comment.createdAt}>
          {when(comment.createdAt)}
        </time>
      </div>
      <MarkdownText keepLines>{comment.body}</MarkdownText>
    </li>
  );
}
