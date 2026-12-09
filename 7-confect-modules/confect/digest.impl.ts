import * as Confect from "@alchemy.run/convex/Confect";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { createHash } from "node:crypto";
import digestSpec from "./digest.spec";
import { refs } from "./refs";
import { FunctionImpl, GroupImpl, QueryRunner, schema } from "./server";

const sha256 = FunctionImpl.make(digestSpec, "sha256", ({ channel }) =>
  Effect.gen(function* () {
    const { runQuery } = yield* QueryRunner;
    const messages = yield* runQuery(refs.public.messages.list, { channel });
    const bodies = messages.map((message) => message.body).join("\n");
    return createHash("sha256").update(bodies).digest("hex");
  }).pipe(Effect.orDie),
);

export const DigestLive = GroupImpl.make(digestSpec).pipe(Layer.provide(sha256), GroupImpl.finalize);

// The spec says the runtime: `GroupSpec.makeNode()` puts this module in Node.js.
export class DigestModule extends Confect.Module<DigestModule>()(
  { main: import.meta.url, spec: digestSpec, schema },
  DigestLive,
) {}
