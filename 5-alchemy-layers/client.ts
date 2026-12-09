import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { ConvexError } from "convex/values";
import * as Schema from "effect/Schema";
import { sign } from "./keys.ts";
import { DirectEntries, LatestEntries } from "./src/audit.ts";
import { Sha256 } from "./src/digest.ts";
import { Whoami } from "./src/identity.ts";
import { AddMessage, ListMessages } from "./src/messages.ts";

const url = process.env.CONVEX_SELF_HOSTED_URL;
if (url === undefined) {
  throw new Error("CONVEX_SELF_HOSTED_URL is not set. Run `pnpm backend:up` in the repository root.");
}

// The package has no client for a plain script. A declaration holds the path
// and the schemas, so these references take their types from it.
const add = makeFunctionReference<"mutation", typeof AddMessage.args.Encoded>(AddMessage.path);
const list = makeFunctionReference<"query", typeof ListMessages.args.Encoded>(ListMessages.path);
const sha256 = makeFunctionReference<"action", typeof Sha256.args.Encoded>(Sha256.path);
const whoami = makeFunctionReference<"query", typeof Whoami.args.Encoded>(Whoami.path);
const latest = makeFunctionReference<"query", typeof LatestEntries.args.Encoded>(
  LatestEntries.path,
);
const direct = makeFunctionReference<"query", typeof DirectEntries.args.Encoded>(
  DirectEntries.path,
);

const channel = "general";
const client = new ConvexHttpClient(url);

const id = Schema.decodeUnknownSync(AddMessage.returns)(
  await client.mutation(add, { channel, body: "hello" }),
);
console.log("messages:add ->", id);

const messages = Schema.decodeUnknownSync(ListMessages.returns)(
  await client.query(list, { channel }),
);
console.log("messages:list ->", messages.map((message) => message.body));

// The component of this app, `src/audit/`. `messages:add` wrote an entry
// through it. `audit:latest` is a function of the app that reads through it.
const entries = Schema.decodeUnknownSync(LatestEntries.returns)(
  await client.query(latest, { limit: 3 }),
);
console.log("audit:latest ->", entries.map((entry) => `${entry.action} ${entry.detail}`));
// The app reads its own database. The entries are in the database of the component.
console.log("audit:direct ->", await client.query(direct, {}), "entries in the app's own database");

// The component from npm, `src/rate-limiter.ts`. A channel takes 5 messages
// in a minute. The next one fails with the typed failure of `messages:add`.
const burst = `burst-${Date.now()}`;
const outcomes: Array<string> = [];
for (let n = 1; n <= 6; n++) {
  try {
    await client.mutation(add, { channel: burst, body: `message ${n}` });
    outcomes.push("stored");
  } catch (error) {
    if (!(error instanceof ConvexError)) throw error;
    const failure = Schema.decodeUnknownSync(AddMessage.error)(error.data);
    outcomes.push(`${failure._tag}: retry after ${Math.ceil(failure.retryAfter / 1000)} s`);
  }
}
console.log("messages:add, 6 times in one channel ->", outcomes);
const stored = Schema.decodeUnknownSync(ListMessages.returns)(
  await client.query(list, { channel: burst }),
);
console.log("messages:list of that channel ->", stored.length, "messages");

const hash = Schema.decodeUnknownSync(Sha256.returns)(await client.action(sha256, { channel }));
console.log("digest:sha256 ->", hash);

// The job `tick` of `alchemy.run.ts` writes to the channel `cron`.
const ticks = Schema.decodeUnknownSync(ListMessages.returns)(
  await client.query(list, { channel: "cron" }),
);
console.log("cron job tick ->", ticks.length, "messages in the channel cron");

// The routes of `src/http.ts`. The backend serves HTTP actions on its site port.
const site = process.env.CONVEX_SELF_HOSTED_SITE_URL ?? "http://127.0.0.1:3211";
const posted = await fetch(`${site}/channels/web/messages`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ body: "hello over http" }),
});
console.log("POST /channels/web/messages ->", posted.status, await posted.json());

const got = await fetch(`${site}/channels/web/messages`);
console.log("GET /channels/web/messages ->", got.status, await got.json());

// `auth` of `alchemy.run.ts`. The deployment takes a token that `keys.ts` signs.
const anonymous = Schema.decodeUnknownSync(Whoami.returns)(await client.query(whoami, {}));
console.log("identity:whoami without a token ->", anonymous);

const signedIn = new ConvexHttpClient(url);
signedIn.setAuth(sign("user-1"));
const identity = Schema.decodeUnknownSync(Whoami.returns)(await signedIn.query(whoami, {}));
console.log("identity:whoami with a token ->", identity);
