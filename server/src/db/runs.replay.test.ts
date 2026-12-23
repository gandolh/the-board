import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { openRun } from "@brief-board/shared";
import { beforeEach, describe, expect, it } from "vitest";
import { app, BEARER, clock, detail, put, setClock, sync, useTestBoard } from "../testing/buildTestApp.js";

// The paths TLC found in the model of tickets and runs (.claude/skills/verify-runs), walked with the real CLI against
// the real server. Each broken rule is an `it.fails`: it turns red on the day its fix lands, and then loses the
// `.fails`.

type Main = (
  argv: string[],
  ctx: { env: NodeJS.ProcessEnv; cwd: string; home: string; out(line: string): void; err(line: string): void },
  packageRoot: URL,
) => Promise<number>;
const cli = new URL("../../../cli/", import.meta.url);
const { main } = (await import(new URL("src/main.ts", cli).href)) as { main: Main };

const TICKET = "p-01";
let board: NodeJS.ProcessEnv;

/** What one session types after `brief-board`, and everything the command answers. */
function session(env: NodeJS.ProcessEnv) {
  return async (...argv: string[]): Promise<{ code: number; said: string }> => {
    const lines: string[] = [];
    const say = (line: string) => void lines.push(line);
    const ctx = { env: { ...board, ...env }, cwd: tmpdir(), home: tmpdir(), out: say, err: say };
    return { code: await main(argv, ctx, cli), said: lines.join("\n") };
  };
}

const ana = session({ BRIEF_BOARD_AUTHOR: "ana" });
const bo = session({ BRIEF_BOARD_AUTHOR: "bo" });
const controller = session({ BRIEF_BOARD_AUTHOR: "controller" });

const whoseRunIsOpen = async () => openRun((await detail(TICKET)).ticket)?.author ?? null;

useTestBoard();
beforeEach(async () => {
  await app.listen({ host: "127.0.0.1", port: 0 });
  const { port } = app.server.address() as AddressInfo;
  board = {
    BRIEF_BOARD_URL: `http://127.0.0.1:${port}`,
    BRIEF_BOARD_TOKEN: BEARER.authorization.slice("Bearer ".length),
  };
  await put(TICKET);
});

describe("ana starts the ticket, then bo starts it", () => {
  let toldBo: string;
  beforeEach(async () => {
    await ana("start", TICKET);
    toldBo = (await bo("start", TICKET)).said;
  });

  it("the run is bo's, and bo is told that ana had it", async () => {
    expect(await whoseRunIsOpen()).toBe("bo");
    expect(toldBo).toContain("had an open run by ana");
  });

  it.fails("a move by ana leaves bo's run open", async () => {
    await ana("move", TICKET, "done");
    expect(await whoseRunIsOpen()).toBe("bo");
  });

  it.fails("a release by ana leaves bo's run open", async () => {
    await ana("release", TICKET, "-m", "Blocked by: a stronger machine");
    expect(await whoseRunIsOpen()).toBe("bo");
  });

  it.fails("the answer to ana's comment says that the run is bo's", async () => {
    expect((await ana("comment", TICKET, "-m", "Half done.")).said).toMatch(/\bbo\b/);
  });

  it.fails("the answer to ana's hold says that the run is bo's", async () => {
    expect((await ana("hold", TICKET, "port", "5173")).said).toMatch(/\bbo\b/);
  });
});

describe("ana's run ends while ana still works", () => {
  beforeEach(async () => {
    await ana("start", TICKET);
  });

  it.fails("ana is told that the run was released when she starts the ticket again", async () => {
    await controller("release", TICKET, "-m", "It looked stopped.");
    expect(await whoseRunIsOpen()).toBeNull();
    expect((await ana("start", TICKET)).said).toContain("released");
  });

  it.fails("ana is told that a sync closed the ticket when she comments on it", async () => {
    setClock(new Date(clock.getTime() + 5 * 60 * 60 * 1000));
    await sync("p", [{ number: 1, state: "done" }]);
    expect(await whoseRunIsOpen()).toBeNull();
    expect((await ana("comment", TICKET, "-m", "Half done.")).said).toContain("Done");
  });
});

describe("two sessions that pass no name", () => {
  const first = session({ CLAUDE_CODE_SESSION_ID: "1f0c6a52-0000-4000-8000-000000000001" });
  const second = session({ CLAUDE_CODE_SESSION_ID: "9b7de410-0000-4000-8000-000000000002" });

  it("the second to start the ticket is told that the first is at work", async () => {
    await first("start", TICKET);
    expect((await second("start", TICKET)).said).toContain("had an open run by agent-1f0c");
  });
});
