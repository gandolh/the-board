#!/usr/bin/env node
import { homedir } from "node:os";
import { main } from "./main.js";

process.exitCode = await main(
  process.argv.slice(2),
  {
    env: process.env,
    cwd: process.cwd(),
    home: homedir(),
    out: (line) => console.log(line),
    err: (line) => console.error(line),
  },
  new URL("../", import.meta.url),
);
