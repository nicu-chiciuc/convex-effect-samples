import { HttpClient } from "@confect/js";
import * as Effect from "effect/Effect";
import refs from "./confect/_generated/refs";
import { deploymentUrls } from "../scripts/deployment";

const { url } = deploymentUrls(import.meta.dirname);

const channel = "general";

const program = Effect.gen(function* () {
  const client = yield* HttpClient.HttpClient;

  const id = yield* client.mutation(refs.public.messages.add, { channel, body: "hello" });
  console.log("messages:add ->", id);

  const messages = yield* client.query(refs.public.messages.list, { channel });
  console.log("messages:list ->", messages.map((message) => message.body));

  const hash = yield* client.action(refs.public.digest.sha256, { channel });
  console.log("digest:sha256 ->", hash);
});

await Effect.runPromise(program.pipe(Effect.provide(HttpClient.layer(url))));
