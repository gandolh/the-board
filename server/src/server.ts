import closeWithGrace from "close-with-grace";
import { buildApp } from "./app.js";
import { ConfigError, loadConfig, loadEnvFile, resolveDbPath, WEB_DIST, type Config } from "./config.js";

loadEnvFile();
let config: Config;
try {
  config = loadConfig();
} catch (err) {
  if (!(err instanceof ConfigError)) throw err;
  console.error(`brief-board cannot start:\n${err.message}`);
  process.exit(1);
}

const dbPath = resolveDbPath(config.dbPath);

const app = await buildApp({
  dbPath,
  webDist: WEB_DIST,
  token: config.token,
  publicOrigin: config.publicOrigin,
  apiPrefix: config.apiPrefix,
  webBase: config.webBase,
  ward: config.ward,
  trustedProxies: config.trustedProxies,
  staleHours: config.staleHours,
  logger: true,
  server: {
    trustProxy: ["loopback", ...config.trustedProxies],
    connectionTimeout: 10_000,
    requestTimeout: 30_000,
    keepAliveTimeout: 125_000,
  },
});
app.log.info(`database: ${dbPath}`);
app.log.info(
  config.token
    ? "the CLI's token is set"
    : "no BRIEF_BOARD_TOKEN: the CLI is shut out, only a signed-in browser reads the board",
);
app.log.info(
  config.ward ? "Sign in with Ward is on" : "WARD_OIDC_ISSUER is not set: local accounts only, no Sign in with Ward",
);

closeWithGrace({ delay: 10_000, logger: app.log }, async ({ signal, err }) => {
  if (err) app.log.error({ err }, "closing after an uncaught error");
  else app.log.info(`closing on ${signal ?? "request"}`);
  await app.close();
});

try {
  await app.listen({ host: config.host, port: config.port });
} catch (err) {
  app.log.error({ err }, `brief-board cannot listen on ${config.host}:${config.port}`);
  process.exit(1);
}
