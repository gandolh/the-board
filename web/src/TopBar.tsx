import type { ReactNode } from "react";
import type { Sprint } from "@brief-board/shared";
import { useSession } from "../vendor/ward/ward-auth-react.js";
import { cn } from "./lib/cn";
import { BRAND, FIELD } from "./looks";
import { navigate, pathOf, type Page } from "./route";
import { clock } from "./time";
import type { Polled } from "./usePolling";

const TABS: { page: Page; label: string }[] = [
  { page: "board", label: "Board" },
  { page: "done", label: "Older Done" },
  { page: "sprints", label: "Sprints" },
  { page: "blocked", label: "Blocked by" },
];

/** The phone's bottom bar has no room for a sixth item, so there Rooms is an icon in the header. */
const HEADER_TABS: typeof TABS = [...TABS, { page: "rooms", label: "Rooms" }];

export interface TagChoice {
  tags: readonly string[];
  value: string;
  onChange: (tag: string) => void;
}

export function TopBar({
  page,
  polled,
  sprint,
  blocked,
  tag,
}: {
  page: Page;
  polled: Polled<unknown>;
  sprint?: Pick<Sprint, "number" | "startedOn"> | undefined;
  blocked?: number;
  tag?: TagChoice;
}) {
  return (
    <>
      <header className="border-b border-line bg-surface shadow-card">
        <div
          className={cn(
            "relative mx-auto grid max-w-360 items-center gap-x-5 px-6 phone:gap-x-3 phone:px-4",
            "[grid-template-columns:auto_auto_auto_1fr_auto_auto] [grid-template-areas:'mark_sprint_chip_._upd_acct''tabs_tabs_tabs_._tag_tag']",
            "min-[1240px]:[grid-template-columns:auto_auto_auto_auto_1fr_auto_auto_auto] min-[1240px]:gap-x-6 min-[1240px]:[grid-template-areas:'mark_sprint_chip_tabs_._upd_tag_acct']",
            "mid:after:absolute mid:after:inset-x-6 mid:after:top-14 mid:after:h-px mid:after:bg-line mid:after:content-[''] phone:after:hidden",
            "phone:[grid-template-columns:auto_1fr_auto] phone:gap-y-1 phone:py-3 phone:[grid-template-areas:'mark_._chip''sprint_._tag''upd_._tag']",
          )}
        >
          <h1 className={cn("[grid-area:mark] mid:h-14 mid:content-center phone:h-auto", BRAND)}>brief-board</h1>
          <div className="whitespace-nowrap text-ink-muted tabular-nums [grid-area:sprint]">
            {sprint && <SprintName sprint={sprint} />}
          </div>
          <PageLink
            page="rooms"
            current={page === "rooms"}
            label="Rooms"
            className="hidden size-11 items-center justify-center justify-self-end rounded-card text-ink-muted aria-[current=page]:bg-surface-sunk aria-[current=page]:text-ink phone:col-[1/3] phone:row-1 phone:-my-2 phone:inline-flex"
          >
            {BAR_ICONS.rooms}
          </PageLink>
          <div className="[grid-area:chip]">{blocked !== undefined && <BlockedChip count={blocked} />}</div>
          <nav aria-label="Pages" className="[grid-area:tabs] mid:h-12 mid:content-center phone:hidden">
            <ul className="flex gap-1">
              {HEADER_TABS.map((tab) => (
                <li key={tab.page}>
                  {/* All five and the rest of the header fit one row at their full width only from 1400 px. */}
                  <PageLink
                    page={tab.page}
                    current={tab.page === page}
                    className={cn(
                      "relative inline-flex h-9 items-center rounded-card px-1.5 font-medium text-ink-muted hover:bg-surface-sunk hover:text-ink min-[1400px]:px-4",
                      "min-[1240px]:h-14 min-[1240px]:rounded-none",
                      "aria-[current=page]:font-bold aria-[current=page]:text-ink",
                      "aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-1.5 aria-[current=page]:after:-bottom-1.5 aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-[2px] aria-[current=page]:after:bg-ink aria-[current=page]:after:content-[''] min-[1240px]:aria-[current=page]:after:bottom-0 min-[1400px]:aria-[current=page]:after:inset-x-4",
                    )}
                  >
                    {tab.label}
                  </PageLink>
                </li>
              ))}
            </ul>
          </nav>
          <span className="text-small font-normal whitespace-nowrap text-ink-muted tabular-nums [grid-area:upd] phone:text-meta">
            {polled.fetchedAt ? `Updated ${clock(polled.fetchedAt)}` : "Loading…"}
          </span>
          {tag && (
            <div className="justify-self-end [grid-area:tag] mid:py-1.5 phone:py-0">
              <TagFilter {...tag} />
            </div>
          )}
          <div className="[grid-area:acct] phone:hidden">
            <AccountLink />
          </div>
        </div>
      </header>
      {polled.failing && (
        <div className="mx-auto mt-3 max-w-360 px-6 phone:px-4">
          <div className="rounded-card bg-banner-bg px-3 py-2 text-banner-text" role="status">
            The board's API isn't answering.
            {polled.fetchedAt ? ` Showing what it said at ${clock(polled.fetchedAt)}.` : ""} Trying again every 10
            seconds.
          </div>
        </div>
      )}
    </>
  );
}

function BlockedChip({ count }: { count: number }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-pill border px-3 font-bold whitespace-nowrap tabular-nums phone:h-8",
        count > 0
          ? "border-danger bg-danger-wash text-danger"
          : "border-line bg-surface-sunk font-normal text-ink-muted",
      )}
    >
      {count} blocked
    </span>
  );
}

export function SprintName({ sprint }: { sprint: Pick<Sprint, "number" | "startedOn"> }) {
  return (
    <span className="text-ink-muted tabular-nums">
      Sprint {sprint.number} · since <time dateTime={sprint.startedOn}>{sprint.startedOn}</time>
    </span>
  );
}

function TagFilter({ tags, value, onChange }: TagChoice) {
  const options = value && !tags.includes(value) ? [...tags, value].sort() : tags;
  return (
    <label className="flex items-center gap-2 text-ink-muted">
      <span>Tag</span>
      <select
        className={cn(
          FIELD,
          "max-w-[50vw] appearance-none bg-(image:--select-chevron) bg-[right_12px_center] bg-no-repeat pr-8",
        )}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={options.length === 0}
      >
        <option value="">All tags</option>
        {options.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}

function PageLink({
  page,
  current,
  label,
  className,
  children,
}: {
  page: Page;
  current?: boolean;
  /** For a link that is an icon alone. */
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      className={className}
      href={pathOf(page)}
      aria-current={current ? "page" : undefined}
      aria-label={label}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        navigate(page);
      }}
    >
      {children}
    </a>
  );
}

const ICON = {
  className: "size-5",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const PersonIcon = () => (
  <svg {...ICON}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
  </svg>
);

function AccountLink() {
  const session = useSession();
  const name = session.status === "signed_in" ? session.user.username : "Account";
  return (
    <PageLink
      page="account"
      className="inline-flex min-h-10 items-center gap-2 font-medium underline underline-offset-[3px]"
    >
      <PersonIcon />
      {name}
    </PageLink>
  );
}

const BAR_ICONS: Record<Page, ReactNode> = {
  board: (
    <svg {...ICON}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16M15 4v16" />
    </svg>
  ),
  done: (
    <svg {...ICON}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  ),
  sprints: (
    <svg {...ICON}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
  blocked: (
    <svg {...ICON}>
      <circle cx="12" cy="12" r="9" />
      <path d="m5.6 5.6 12.8 12.8" />
    </svg>
  ),
  rooms: (
    <svg {...ICON}>
      <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18M14 12v1" />
    </svg>
  ),
  account: <PersonIcon />,
  login: null,
};

export function BottomBar({ page }: { page: Page }) {
  const session = useSession();
  const name = session.status === "signed_in" ? session.user.username : "Account";
  const items = [...TABS, { page: "account" as const, label: name }];
  return (
    <nav
      aria-label="Pages"
      className="fixed inset-x-0 bottom-0 z-top hidden border-t border-line bg-surface px-2 pb-[env(safe-area-inset-bottom)] phone:flex"
    >
      {items.map((item) => (
        <PageLink
          key={item.page}
          page={item.page}
          current={item.page === page}
          className="relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-meta font-medium text-ink-muted aria-[current=page]:font-bold aria-[current=page]:text-ink aria-[current=page]:before:absolute aria-[current=page]:before:inset-x-[22%] aria-[current=page]:before:top-0 aria-[current=page]:before:h-[3px] aria-[current=page]:before:rounded-b-[3px] aria-[current=page]:before:bg-ink aria-[current=page]:before:content-['']"
        >
          {BAR_ICONS[item.page]}
          <span className="max-w-full truncate whitespace-nowrap">{item.label}</span>
        </PageLink>
      ))}
    </nav>
  );
}
