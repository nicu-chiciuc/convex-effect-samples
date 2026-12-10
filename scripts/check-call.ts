// Runs `pnpm call` in one sample and checks the answers of the deployed
// functions. CI runs it after `pnpm run deploy`. Usage: node scripts/check-call.ts <sample>
import { execFileSync } from "node:child_process";
import path from "node:path";

const sample = process.argv[2] ?? "";
const root = path.join(import.meta.dirname, "..");

// The SHA-256 hash of the one message body "hello".
const HELLO = "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824";

const messages = [
  /^messages:add -> \S+$/m,
  /^messages:list -> \[ 'hello' \]$/m,
  new RegExp(`^digest:sha256 -> ${HELLO}$`, "m"),
];
const cron = /^cron job tick -> [1-9]\d* messages in the channel cron$/m;

const expected: Record<string, ReadonlyArray<RegExp>> = {
  "1-confect": messages,
  "2-confect-alchemy": messages,
  "3-alchemy": messages,
  "5-alchemy-layers": [
    ...messages,
    /^audit:latest -> \[[^\]]+\]/m,
    /^audit:direct -> 0 entries in the app's own database$/m,
    /^messages:add, 6 times in one channel -> \[\s*(?:'stored',\s*){5}'RateLimited: retry after \d+ s'\s*\]/m,
    /^messages:list of that channel -> 5 messages$/m,
    cron,
    /^POST \/channels\/web\/messages -> 201 /m,
    /^GET \/channels\/web\/messages -> 200 \[ 'hello over http' \]$/m,
    /^identity:whoami without a token -> null$/m,
    /^identity:whoami with a token -> .*user-1/m,
  ],
  "6-confect-modules": [
    ...messages,
    cron,
    /^GET \/channels\/general\/messages -> 200 \[ 'hello' \]$/m,
  ],
};

const patterns = expected[sample];
if (patterns === undefined) {
  throw new Error(`No expected answers for "${sample}". Known: ${Object.keys(expected).join(", ")}.`);
}

const output = execFileSync("pnpm", ["call"], {
  cwd: path.join(root, sample),
  encoding: "utf8",
});
console.log(output);

const missing = patterns.filter((pattern) => !pattern.test(output));
if (missing.length > 0) {
  console.error(`${sample}: these answers are missing or wrong:\n${missing.map(String).join("\n")}`);
  process.exit(1);
}
console.log(`${sample}: all ${patterns.length} answers are right.`);
