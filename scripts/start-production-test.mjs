import { spawn } from "node:child_process";
import { access, cp, mkdir } from "node:fs/promises";
import path from "node:path";
const destination = path.resolve(".next/standalone");
await mkdir(path.join(destination, ".next"), { recursive: true });
await cp(".next/static", path.join(destination, ".next/static"), {
  recursive: true,
});
try {
  await access("public");
  await cp("public", path.join(destination, "public"), { recursive: true });
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const child = spawn(process.execPath, ["server.js"], {
  cwd: destination,
  env: { ...process.env, PORT: "3100", HOSTNAME: "0.0.0.0" },
  stdio: "inherit",
});
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 1));
