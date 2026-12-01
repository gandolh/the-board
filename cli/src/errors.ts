export class UsageError extends Error {
  readonly exitCode = 1;
}

export class Rejected extends Error {
  readonly exitCode = 2;
}

export class Unreachable extends Error {
  readonly exitCode = 3;
  readonly url: string;

  constructor(url: string) {
    super(`brief-board: the board isn't reachable at ${url}. Tell the owner and carry on without it.`);
    this.url = url;
  }
}
