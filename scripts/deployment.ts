// The URLs of the Convex deployment of a sample: `CONVEX_URL` when it is
// set, otherwise the `url` output of the sample's Alchemy stack, which
// `alchemy deploy` keeps in `.alchemy/state/<stack>/<stage>/`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export const deploymentUrls = (sampleDir: string) => {
  const url = process.env.CONVEX_URL ?? stackOutputUrl(sampleDir);
  // HTTP actions answer on the `.convex.site` twin of the deployment URL.
  return { url, siteUrl: url.replace(/\.convex\.cloud$/, ".convex.site") };
};

const stackOutputUrl = (sampleDir: string): string => {
  const stage = process.env.STAGE ?? "dev";
  const state = path.join(sampleDir, ".alchemy", "state");
  const stacks = existsSync(state) ? readdirSync(state) : [];
  for (const stack of stacks) {
    const file = path.join(state, stack, stage, "__stack_output__.json");
    if (!existsSync(file)) continue;
    const output: unknown = JSON.parse(readFileSync(file, "utf8"));
    if (typeof output === "object" && output !== null && "url" in output && typeof output.url === "string") {
      return output.url;
    }
  }
  throw new Error(`No deployment URL: set CONVEX_URL, or run \`pnpm run deploy\` in ${sampleDir} first.`);
};
