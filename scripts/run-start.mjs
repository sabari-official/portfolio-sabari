import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { resolveAvailablePort } from "./port-utils.mjs";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const args = process.argv.slice(2);
const portFlagIndex = args.findIndex((arg) => arg === "-p" || arg === "--port");
const inlinePortArg = args.find((arg) => /^--port=\d+$/.test(arg) || /^-p\d+$/.test(arg));
const requestedPort =
  (portFlagIndex >= 0 && args[portFlagIndex + 1]) ||
  inlinePortArg?.match(/\d+$/)?.[0] ||
  process.env.PORT ||
  "3000";
const parsedPort = Number(requestedPort);
const preferredPort = Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65535
  ? parsedPort
  : 3000;
const { port, fellBack, requested } = await resolveAvailablePort(preferredPort);
const passthroughArgs = [];

for (let index = 0; index < args.length; index += 1) {
  if (args[index] === "-p" || args[index] === "--port") {
    index += 1;
    continue;
  }
  if (/^--port=\d+$/.test(args[index]) || /^-p\d+$/.test(args[index])) continue;
  passthroughArgs.push(args[index]);
}

const env = { ...process.env };
delete env.ENABLE_STUDIO;
delete env.STUDIO_STANDALONE;

console.log(`Portfolio production server: http://localhost:${port}`);
if (fellBack) console.log(`Port ${requested} was busy; using ${port}.`);

const child = spawn(process.execPath, [nextBin, "start", "-p", port, ...passthroughArgs], {
  stdio: "inherit",
  env,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
