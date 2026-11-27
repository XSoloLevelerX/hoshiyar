#!/usr/bin/env node
// Runs the standalone production build without Docker. `next start` does not support
// output: "standalone", so we copy the static assets next to server.js (as the Dockerfile does).
import { cpSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";

const dir = ".next/standalone";
if (!existsSync(`${dir}/server.js`)) {
  console.error("No build found. Run `npm run build` first.");
  process.exit(1);
}
cpSync(".next/static", `${dir}/.next/static`, { recursive: true });
if (existsSync("public")) cpSync("public", `${dir}/public`, { recursive: true });
if (existsSync(".env")) process.loadEnvFile?.(".env");
const child = spawn(process.execPath, ["server.js"], {
  cwd: dir,
  stdio: "inherit",
  env: { ...process.env, PORT: process.env.PORT ?? "3000", HOSTNAME: process.env.HOSTNAME ?? "0.0.0.0" },
});
child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
