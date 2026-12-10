// For sample 1, which has no Alchemy stack: makes a Convex project with a
// deploy key for `convex deploy`, and deletes it again. CI uses it. It reads
// a team access token from CONVEX_ACCESS_TOKEN and never prints a secret.
//   node scripts/convex-project.ts create <name> <state file>
//   node scripts/convex-project.ts delete <state file>
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const API = "https://api.convex.dev/v1";
const root = path.join(import.meta.dirname, "..");

const token = process.env.CONVEX_ACCESS_TOKEN;
if (token === undefined || token === "") throw new Error("CONVEX_ACCESS_TOKEN is not set.");

const api = async (method: string, route: string, body?: unknown): Promise<Record<string, unknown>> => {
  const response = await fetch(`${API}${route}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${route} -> HTTP ${response.status}: ${text.slice(0, 300)}`);
  return text === "" ? {} : JSON.parse(text);
};

const field = (value: Record<string, unknown>, key: string) => {
  const found = value[key];
  if (typeof found !== "string" && typeof found !== "number") throw new Error(`The answer has no ${key}.`);
  return found;
};

const [command, ...args] = process.argv.slice(2);
if (command === "create" && args.length === 2) {
  const [name, stateFile] = args as [string, string];
  const { teamId } = await api("GET", "/token_details");
  const project = await api("POST", `/teams/${teamId}/create_project`, {
    projectName: name,
    deploymentType: "prod",
  });
  const deploymentName = field(project, "deploymentName");
  const key = await api("POST", `/deployments/${deploymentName}/create_deploy_key`, { name });
  writeFileSync(stateFile, JSON.stringify({ projectId: field(project, "projectId") }));
  // `convex deploy` and the client read this file, as with any Convex app.
  writeFileSync(
    path.join(root, ".env.local"),
    `CONVEX_DEPLOY_KEY=${field(key, "deployKey")}\nCONVEX_URL=${field(project, "deploymentUrl")}\n`,
    { mode: 0o600 },
  );
  console.log(`project ${name} with deployment ${deploymentName}`);
} else if (command === "delete" && args.length === 1) {
  const [stateFile] = args as [string];
  if (!existsSync(stateFile)) {
    console.log("no project to delete");
  } else {
    const { projectId } = JSON.parse(readFileSync(stateFile, "utf8"));
    await api("POST", `/projects/${projectId}/delete`);
    rmSync(stateFile);
    console.log(`project ${projectId} deleted`);
  }
} else {
  throw new Error("Usage: create <name> <state file> | delete <state file>");
}
