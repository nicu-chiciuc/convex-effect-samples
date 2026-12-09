import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import * as Schema from "effect/Schema";
import { Sha256 } from "./src/digest.ts";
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

const hash = Schema.decodeUnknownSync(Sha256.returns)(await client.action(sha256, { channel }));
console.log("digest:sha256 ->", hash);
