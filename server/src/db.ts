import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";

export type Db = Database.Database;

export const MIGRATIONS: string[] = [
  `
  CREATE TABLE tickets (
    key TEXT PRIMARY KEY,
    project TEXT NOT NULL,
    number INTEGER NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    summary_source TEXT NOT NULL CHECK (summary_source IN ('agent', 'sync')),
    brief_path TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('todo', 'in_progress', 'blocked', 'ready_for_test', 'ready_for_deploy', 'done')),
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status_changed_at TEXT NOT NULL,
    UNIQUE (project, number)
  );
  CREATE TABLE ticket_tags (
    ticket_key TEXT NOT NULL REFERENCES tickets(key) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    PRIMARY KEY (ticket_key, tag)
  );
  CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_key TEXT NOT NULL REFERENCES tickets(key) ON DELETE CASCADE,
    author TEXT NOT NULL,
    body TEXT NOT NULL,
    role TEXT,
    move_from TEXT,
    move_to TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX comments_by_ticket ON comments (ticket_key, id);
  CREATE TABLE history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_key TEXT NOT NULL REFERENCES tickets(key) ON DELETE CASCADE,
    from_status TEXT,
    to_status TEXT NOT NULL,
    author TEXT NOT NULL,
    via TEXT NOT NULL CHECK (via IN ('move', 'sync')),
    at TEXT NOT NULL
  );
  CREATE INDEX history_by_ticket ON history (ticket_key, id);
  `,
  `
  CREATE TABLE tickets_new (
    key TEXT PRIMARY KEY,
    project TEXT NOT NULL,
    number INTEGER,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    summary_source TEXT NOT NULL CHECK (summary_source IN ('agent', 'sync')),
    brief_path TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('backlog', 'todo', 'in_progress', 'blocked', 'ready_for_test', 'ready_for_deploy', 'done')),
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status_changed_at TEXT NOT NULL,
    UNIQUE (project, number),
    CHECK ((number IS NULL) = (status = 'backlog'))
  );
  INSERT INTO tickets_new (key, project, number, title, summary, summary_source, brief_path, status, hidden, created_at, updated_at, status_changed_at)
    SELECT key, project, number, title, summary, summary_source, brief_path, status, hidden, created_at, updated_at, status_changed_at FROM tickets;
  DROP TABLE tickets;
  ALTER TABLE tickets_new RENAME TO tickets;
  `,
  `
  CREATE TABLE runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_key TEXT NOT NULL REFERENCES tickets(key) ON DELETE CASCADE,
    author TEXT NOT NULL,
    message TEXT,
    started_at TEXT NOT NULL,
    last_heard_at TEXT NOT NULL,
    ended_at TEXT,
    ended TEXT CHECK (ended IN ('moved', 'released', 'stale')),
    ended_status TEXT,
    CHECK ((ended_at IS NULL) = (ended IS NULL))
  );
  CREATE UNIQUE INDEX runs_one_open ON runs (ticket_key) WHERE ended_at IS NULL;
  CREATE INDEX runs_by_ticket ON runs (ticket_key, id);
  `,
  `
  CREATE TABLE questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_key TEXT NOT NULL REFERENCES tickets(key) ON DELETE CASCADE,
    number INTEGER NOT NULL,
    text TEXT NOT NULL,
    author TEXT NOT NULL,
    asked_at TEXT NOT NULL,
    answer TEXT,
    answered_by TEXT,
    answered_at TEXT,
    UNIQUE (ticket_key, number),
    CHECK ((answered_at IS NULL) = (answer IS NULL))
  );
  CREATE INDEX questions_open ON questions (answered_at, asked_at);
  `,
  `
  CREATE TABLE holds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id INTEGER NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('port', 'pid', 'container', 'path')),
    value TEXT NOT NULL,
    held_at TEXT NOT NULL,
    UNIQUE (run_id, kind, value)
  );
  CREATE INDEX holds_by_value ON holds (kind, value);
  `,
  `
  CREATE TABLE tickets_new (
    key TEXT PRIMARY KEY,
    project TEXT NOT NULL,
    number INTEGER,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    summary_source TEXT NOT NULL CHECK (summary_source IN ('agent', 'sync')),
    brief_path TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('backlog', 'todo', 'in_progress', 'blocked', 'ready_for_test', 'ready_for_deploy', 'done')),
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status_changed_at TEXT NOT NULL,
    blocked_by TEXT,
    UNIQUE (project, number),
    CHECK (number IS NOT NULL OR status = 'backlog')
  );
  INSERT INTO tickets_new (key, project, number, title, summary, summary_source, brief_path, status, hidden, created_at, updated_at, status_changed_at, blocked_by)
    SELECT key, project, number, title, summary, summary_source, brief_path, status, hidden, created_at, updated_at, status_changed_at, NULL FROM tickets;
  DROP TABLE tickets;
  ALTER TABLE tickets_new RENAME TO tickets;
  `,
  `
  CREATE TABLE sprints (
    number INTEGER PRIMARY KEY,
    started_on TEXT NOT NULL,
    ended_on TEXT,
    CHECK (ended_on IS NULL OR ended_on >= started_on)
  );
  CREATE UNIQUE INDEX sprints_one_active ON sprints ((ended_on IS NULL)) WHERE ended_on IS NULL;
  ALTER TABLE tickets ADD COLUMN sprint INTEGER NOT NULL DEFAULT 2 REFERENCES sprints(number);
  INSERT INTO sprints (number, started_on, ended_on) VALUES (1, date('now'), date('now')), (2, date('now'), NULL);
  UPDATE tickets SET sprint = 1 WHERE status = 'done';
  `,
  `
  CREATE TABLE tag_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_key TEXT NOT NULL REFERENCES tickets(key) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    change TEXT NOT NULL CHECK (change IN ('added', 'removed')),
    author TEXT NOT NULL,
    at TEXT NOT NULL
  );
  CREATE INDEX tag_events_by_ticket ON tag_events (ticket_key, id);
  `,
  `
  CREATE TABLE visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_key TEXT NOT NULL REFERENCES tickets(key) ON DELETE CASCADE,
    agent TEXT NOT NULL,
    author TEXT NOT NULL,
    started_at TEXT NOT NULL,
    ended_at TEXT
  );
  CREATE INDEX visits_open ON visits (ticket_key, agent, started_at) WHERE ended_at IS NULL;
  `,
];

export function openDatabase(path: string): Db {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

function migrate(db: Db): void {
  const current = db.pragma("user_version", { simple: true }) as number;
  if (current >= MIGRATIONS.length) return;
  db.pragma("foreign_keys = OFF");
  try {
    for (const [offset, migration] of MIGRATIONS.slice(current).entries()) {
      const version = current + offset;
      db.transaction(() => {
        db.exec(migration);
        const broken = db.pragma("foreign_key_check") as unknown[];
        if (broken.length > 0) throw new Error(`migration ${version + 1} left ${broken.length} broken foreign key(s)`);
        db.pragma(`user_version = ${version + 1}`);
      })();
    }
  } finally {
    db.pragma("foreign_keys = ON");
  }
}
