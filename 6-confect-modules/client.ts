import { HttpClient } from "@confect/js";
import * as Effect from "effect/Effect";
import { refs } from "./confect/refs";

const url = process.env.CONVEX_SELF_HOSTED_URL;
if (url === undefined) {
  throw new Error("CONVEX_SELF_HOSTED_URL is not set. Run `pnpm backend:up` in the repository root.");
}
// The backend serves HTTP actions on its site port.
const siteUrl = process.env.CONVEX_SELF_HOSTED_SITE_URL ?? "http://127.0.0.1:3211";

const channel = "general";

// The calls of samples 1 and 2, then the cron job and the HTTP route.
const program = Effect.gen(function* () {
  const client = yield* HttpClient.HttpClient;

  const id = yield* client.mutation(refs.public.messages.add, { channel, body: "hello" });
  console.log("messages:add ->", id);

  const messages = yield* client.query(refs.public.messages.list, { channel });
  console.log("messages:list ->", messages.map((message) => message.body));

  const hash = yield* client.action(refs.public.digest.sha256, { channel });
  console.log("digest:sha256 ->", hash);

  // `confect/crons.ts`: Convex ran the job `tick` at deploy.
  const ticks = yield* client.query(refs.public.messages.list, { channel: "cron" });
  console.log("cron job tick ->", ticks.length, "messages in the channel cron");
});

await Effect.runPromise(program.pipe(Effect.provide(HttpClient.layer(url))));

// `confect/http.ts`: a route reads through the query.
const response = await fetch(`${siteUrl}/channels/${channel}/messages`);
console.log("GET /channels/general/messages ->", response.status, await response.json());
