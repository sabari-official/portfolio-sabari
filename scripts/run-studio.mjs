import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const args = process.argv.slice(2);
const portFlagIndex = args.findIndex((a) => a === "-p" || a === "--port");
const port =
  (portFlagIndex >= 0 && args[portFlagIndex + 1]) ||
  process.env.STUDIO_PORT ||
  "3001";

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

console.log("");
console.log("==============================================================");
console.log("  SABARIVASAN PRIVATE STUDIO (STANDALONE LOCAL APP)");
console.log(`  Open Studio  : http://localhost:${port}`);
console.log("  Public Site  : Run `npm run dev` on port 3000 or visit Vercel");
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
