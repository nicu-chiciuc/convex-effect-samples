import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import * as Schema from "effect/Schema";
import { Sha256 } from "./src/digest.ts";
import { AddMessage, ListMessages } from "./src/messages.ts";

const url = process.env.CONVEX_SELF_HOSTED_URL;
if (url === undefined) {
  throw new Error("CONVEX_SELF_HOSTED_URL is not set. Run `pnpm backend:up` in the repository root.");
}

const channel = "general";
const client = new ConvexHttpClient(url);

// A declaration holds the path and the schemas. The client decodes each answer with them.
const id = Schema.decodeUnknownSync(AddMessage.returns)(
  await client.mutation(makeFunctionReference<"mutation">(AddMessage.path), {
    channel,
    body: "hello",
  }),
);
console.log("messages:add ->", id);

const messages = Schema.decodeUnknownSync(ListMessages.returns)(
  await client.query(makeFunctionReference<"query">(ListMessages.path), { channel }),
);
console.log("messages:list ->", messages.map((message) => message.body));

const hash = Schema.decodeUnknownSync(Sha256.returns)(
  await client.action(makeFunctionReference<"action">(Sha256.path), { channel }),
);
console.log("digest:sha256 ->", hash);
