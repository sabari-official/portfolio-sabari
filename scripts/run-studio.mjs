import { spawn } from "node:child_process";
import http from "node:http";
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
  process.env.STUDIO_PORT ||
  "4000";
const parsedPort = Number(requestedPort);
const preferredPort = Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65535
  ? parsedPort
  : 4000;
const { port, fellBack, requested } = await resolveAvailablePort(preferredPort);

const shouldAutoOpen =
  !args.includes("--no-open") && !process.env.CI && process.env.STUDIO_NO_OPEN !== "true";

const nextArgs = [nextBin, "dev", "-p", String(port)];
if (process.env.STUDIO_HOST) {
  nextArgs.push("-H", process.env.STUDIO_HOST);
}

const env = {
  ...process.env,
  ENABLE_STUDIO: "true",
  STUDIO_STANDALONE: "true",
  STUDIO_DIST_DIR: ".next-studio",
};
delete env.VERCEL;
delete env.DISABLE_STUDIO;

const studioUrl = `http://localhost:${port}`;

console.log("");
console.log("==============================================================");
console.log(`  SABARIVASAN PRIVATE STUDIO (LOCAL STANDALONE PORT ${port})`);
if (fellBack) {
  console.log(`  Notice: Port ${requested} was busy -> switched automatically to ${port}`);
}
console.log(`  Studio URL   : ${studioUrl}`);
console.log("  Public Site  : Live on Vercel or `npm run dev` (Studio 404)");
console.log("==============================================================");
console.log("");

function openBrowserUrl(targetUrl) {
  if (process.platform === "win32") {
    spawn("cmd", ["/c", "start", "", targetUrl], { detached: true, stdio: "ignore" }).unref();
  } else if (process.platform === "darwin") {
    spawn("open", [targetUrl], { detached: true, stdio: "ignore" }).unref();
  } else {
    spawn("xdg-open", [targetUrl], { detached: true, stdio: "ignore" }).unref();
  }
}

if (shouldAutoOpen) {
  let attempts = 0;
  const poll = setInterval(() => {
    attempts += 1;
    if (attempts > 60) {
      clearInterval(poll);
      return;
    }
    const req = http.get(`http://127.0.0.1:${port}/studio/login`, (res) => {
      res.resume();
      if (res.statusCode && res.statusCode < 500) {
        clearInterval(poll);
        openBrowserUrl(studioUrl);
      }
    });
    req.on("error", () => {
      // Wait for Next.js dev server to come up
    });
    req.setTimeout(800, () => req.destroy());
  }, 500);
  poll.unref();
}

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
