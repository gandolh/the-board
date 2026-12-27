import type { ReactNode } from "react";
import type { Sprint } from "@brief-board/shared";
import { useSession } from "../vendor/ward/ward-auth-react.js";
import { fetchHeader } from "./api";
import { cn } from "./lib/cn";
import { BRAND, FIELD } from "./looks";
import { headerStatus, useTold } from "./pageAnswer";
import { navigate, pathOf, type Page } from "./route";
import { clock } from "./time";
import { usePolling } from "./usePolling";

const TABS: { page: Page; label: string }[] = [
  { page: "board", label: "Board" },
  { page: "done", label: "Older Done" },
  { page: "sprints", label: "Sprints" },
  { page: "blocked", label: "Blocked by" },
];

/** The phone's bottom bar has no room for a sixth item, so there Rooms is an icon in the header. */
const HEADER_TABS: typeof TABS = [...TABS, { page: "rooms", label: "Rooms" }];

/** The pages the tag filter narrows. The tag that is chosen carries between them. */
const FILTERED: ReadonlySet<Page> = new Set(["board", "done", "blocked"]);

/**
 * The one header, above whichever page is open, so that nothing in it moves or goes blank when the page changes. The
 * tabs stand right after the name: no number and no late answer can push them. What changes its width is at the right.
 * Its folds ask for the header's own width: the full row needs all of its 1340 px, and a scrollbar takes 15 of them.
 */
export function TopBar({ page, tag, onTag }: { page: Page; tag: string; onTag: (tag: string) => void }) {
  const own = usePolling(fetchHeader);
  const told = useTold();
  const { clock: at, failing, showing } = headerStatus(told, own);
  return (
    <>
      <header className="@container/header border-b border-line bg-surface shadow-card">
        <div
          className={cn(
            "relative mx-auto grid max-w-360 items-center gap-x-5 px-6 phone:gap-x-3 phone:px-4",
            "[grid-template-columns:auto_1fr_auto_auto_auto_auto] [grid-template-areas:'mark_._sprint_chip_upd_acct''tabs_tabs_tabs_tabs_tag_tag']",
            "@min-[1340px]/header:[grid-template-columns:auto_auto_1fr_auto_auto_auto_auto_auto] @min-[1340px]/header:gap-x-6 @min-[1340px]/header:[grid-template-areas:'mark_tabs_._tag_sprint_chip_upd_acct']",
            "mid:after:absolute mid:after:inset-x-6 mid:after:top-14 mid:after:h-px mid:after:bg-line mid:after:content-[''] phone:after:hidden",
            "phone:[grid-template-columns:auto_1fr_auto] phone:grid-rows-[2rem_1.375rem_1.125rem] phone:gap-y-1 phone:py-3 phone:[grid-template-areas:'mark_._chip''sprint_tag_tag''upd_tag_tag']",
          )}
        >
          <h1 className={cn("[grid-area:mark] mid:h-14 mid:content-center phone:h-auto", BRAND)}>brief-board</h1>
          <nav aria-label="Pages" className="[grid-area:tabs] mid:h-12 mid:content-center phone:hidden">
            <ul className="flex gap-1">
              {HEADER_TABS.map((tab) => (
                <li key={tab.page} className="flex">
                  {/* The hidden bold label keeps the tab as wide as it is when it is the open one. */}
                  <PageLink
                    page={tab.page}
                    current={tab.page === page}
                    boldLabel={tab.label}
                    className={cn(
                      "before:invisible before:h-0 before:overflow-hidden before:font-bold before:content-[attr(data-label)]",
                      "relative inline-flex h-9 flex-col items-center justify-center rounded-card px-1.5 font-medium text-ink-muted hover:bg-surface-sunk hover:text-ink @min-[1440px]/header:px-4",
                      "@min-[1340px]/header:h-14 @min-[1340px]/header:rounded-none",
                      "aria-[current=page]:font-bold aria-[current=page]:text-ink",
                      "aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-1.5 aria-[current=page]:after:-bottom-1.5 aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-[2px] aria-[current=page]:after:bg-ink aria-[current=page]:after:content-[''] @min-[1340px]/header:aria-[current=page]:after:bottom-0 @min-[1440px]/header:aria-[current=page]:after:inset-x-4",
                    )}
                  >
                    {tab.label}
                  </PageLink>
                </li>
              ))}
            </ul>
          </nav>
          <PageLink
            page="rooms"
            current={page === "rooms"}
            label="Rooms"
            className="hidden size-11 items-center justify-center justify-self-end rounded-card text-ink-muted aria-[current=page]:bg-surface-sunk aria-[current=page]:text-ink phone:col-[1/3] phone:row-1 phone:-my-2 phone:inline-flex"
          >
            {BAR_ICONS.rooms}
          </PageLink>
          {FILTERED.has(page) && (
            <div className="justify-self-end [grid-area:tag] mid:py-1.5 phone:min-w-0 phone:py-0">
              <TagFilter tags={told.tags} value={tag} onChange={onTag} />
            </div>
          )}
          <div className="whitespace-nowrap text-ink-muted tabular-nums [grid-area:sprint]">
            {own.data && <SprintName sprint={own.data.sprint} />}
          </div>
          <div className="[grid-area:chip]">{own.data && <BlockedChip count={own.data.blocked} />}</div>
          <span className="text-small font-normal whitespace-nowrap text-ink-muted tabular-nums [grid-area:upd] phone:text-meta">
            {at ? `Updated ${clock(at)}` : "Loading…"}
          </span>
          <div className="[grid-area:acct] phone:hidden">
            <AccountLink />
          </div>
        </div>
      </header>
      {failing && (
        <div className="mx-auto mt-3 max-w-360 px-6 phone:px-4">
          <div className="rounded-card bg-banner-bg px-3 py-2 text-banner-text" role="status">
            The board's API isn't answering.
            {showing ? ` Showing what it said at ${clock(showing)}.` : ""} Trying again every 10 seconds.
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

function TagFilter({
  tags,
  value,
  onChange,
}: {
  tags: readonly string[];
  value: string;
  onChange: (tag: string) => void;
}) {
  const options = value && !tags.includes(value) ? [...tags, value].sort() : tags;
  return (
    <label className="flex min-w-0 items-center gap-2 text-ink-muted">
      <span>Tag</span>
      <select
        className={cn(
          FIELD,
          "w-30 min-w-0 appearance-none bg-(image:--select-chevron) bg-[right_12px_center] bg-no-repeat pr-8 phone:w-32",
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
  boldLabel,
  className,
  children,
}: {
  page: Page;
  current?: boolean;
  /** For a link that is an icon alone. */
  label?: string;
  boldLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      className={className}
      href={pathOf(page)}
      aria-current={current ? "page" : undefined}
      aria-label={label}
      data-label={boldLabel}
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
