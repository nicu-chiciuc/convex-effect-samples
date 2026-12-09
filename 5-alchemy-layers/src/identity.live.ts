import * as Convex from "@alchemy.run/convex/Server";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import { Whoami } from "./identity.ts";

const WhoamiLive = Layer.succeed(
  Whoami,
  Effect.fn(function* () {
    // `ctx.auth.getUserIdentity()` of Convex, as an `Option`.
    const identity = yield* Convex.identity;
    return Option.match(identity, {
      onNone: () => null,
      onSome: ({ subject, issuer }) => ({ subject, issuer }),
    });
  }),
);

export class IdentityModule extends Convex.Module<IdentityModule>()(
  { main: import.meta.url, functions: [Whoami] },
  WhoamiLive,
) {}
