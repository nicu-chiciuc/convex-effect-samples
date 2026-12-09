import { createHash } from "node:crypto";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import refs from "./_generated/refs";
import { FunctionImpl, GroupImpl } from "./_generated/server";
import { QueryRunner } from "./_generated/services";
import digestSpec from "./digest.spec";

const sha256 = FunctionImpl.make(digestSpec, "sha256", ({ channel }) =>
  Effect.gen(function* () {
    const { runQuery } = yield* QueryRunner;
    const messages = yield* runQuery(refs.public.messages.list, { channel });
    const bodies = messages.map((message) => message.body).join("\n");
    return createHash("sha256").update(bodies).digest("hex");
  }).pipe(Effect.orDie),
);

export default GroupImpl.make(digestSpec).pipe(Layer.provide(sha256), GroupImpl.finalize);
