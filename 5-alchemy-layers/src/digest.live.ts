import { createHash } from "node:crypto";
import * as Convex from "@alchemy.run/convex/Server";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { Sha256 } from "./digest.ts";
import { ListMessages } from "./messages.ts";

export const DigestLive = Layer.succeed(
  Sha256,
  Effect.fn(function* ({ channel }) {
    const messages = yield* Convex.run(ListMessages, { channel });
    const bodies = messages.map((message) => message.body).join("\n");
    return createHash("sha256").update(bodies).digest("hex");
  }),
);

// The Convex module `digest`. It runs in the Node.js runtime of Convex.
export class DigestModule extends Convex.Module<DigestModule>()(
  "digest",
  { main: import.meta.url, functions: [Sha256], runtime: "node" },
  DigestLive,
) {}
