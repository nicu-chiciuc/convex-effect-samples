// Starts the backend, asks it for an admin key and writes both to .env.local.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const url = "http://127.0.0.1:3210";

execFileSync("docker", ["compose", "up", "--detach", "--wait"], { cwd: root, stdio: "inherit" });

// The key goes from the container to the file. It is never printed.
const output = execFileSync("docker", ["compose", "exec", "-T", "backend", "./generate_admin_key.sh"], {
  cwd: root,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});
const adminKey = output
  .split("\n")
  .map((line) => line.trim())
  .findLast((line) => line.includes("|"));
if (adminKey === undefined) {
  throw new Error("The backend printed no admin key.");
}

writeFileSync(
  path.join(root, ".env.local"),
  `CONVEX_SELF_HOSTED_URL=${url}\nCONVEX_SELF_HOSTED_ADMIN_KEY=${adminKey}\n`,
  { mode: 0o600 },
);
console.log(`Backend runs at ${url}. Wrote .env.local.`);
