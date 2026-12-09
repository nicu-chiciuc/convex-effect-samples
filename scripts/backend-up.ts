// Starts the backend, asks it for an admin key and writes .env.local.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const url = "http://127.0.0.1:3210";

const compose = (args: ReadonlyArray<string>) =>
  execFileSync("docker", ["compose", ...args], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

execFileSync("docker", ["compose", "up", "--detach", "--wait"], { cwd: root, stdio: "inherit" });

// The key goes from the container to the file. It is never printed.
const adminKey = compose(["exec", "-T", "backend", "./generate_admin_key.sh"])
  .split("\n")
  .map((line) => line.trim())
  .findLast((line) => line.includes("|"));
if (adminKey === undefined) {
  throw new Error("The backend printed no admin key.");
}

// A new container has empty data. The Alchemy samples push again when this value changes.
const containerId = compose(["ps", "--quiet", "backend"]).trim();
if (containerId === "") {
  throw new Error("Docker Compose reported no backend container.");
}

writeFileSync(
  path.join(root, ".env.local"),
  [
    `CONVEX_SELF_HOSTED_URL=${url}`,
    `CONVEX_SELF_HOSTED_ADMIN_KEY=${adminKey}`,
    `BACKEND_DATA_REVISION=${containerId}`,
    "",
  ].join("\n"),
  { mode: 0o600 },
);
console.log(`Backend runs at ${url}. Wrote .env.local.`);
