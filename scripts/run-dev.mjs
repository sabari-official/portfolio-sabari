import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { resolveAvailablePort } from "./port-utils.mjs";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const args = process.argv.slice(2);
const portFlagIndex = args.findIndex((a) => a === "-p" || a === "--port");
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
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "-p" || args[i] === "--port") {
    i += 1;
    continue;
  }
  if (/^--port=\d+$/.test(args[i]) || /^-p\d+$/.test(args[i])) continue;
  passthroughArgs.push(args[i]);
}

const nextArgs = [nextBin, "dev", "-p", port, ...passthroughArgs];
const env = { ...process.env };
delete env.ENABLE_STUDIO;
delete env.STUDIO_STANDALONE;

console.log("");
console.log("==============================================================");
console.log(`  SABARIVASAN PORTFOLIO (PUBLIC MODE) · http://localhost:${port}`);
if (fellBack) {
  console.log(`  Notice: Port ${requested} was busy -> switched automatically to ${port}`);
}
console.log("==============================================================");
console.log("");

const child = spawn(process.execPath, nextArgs, {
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
