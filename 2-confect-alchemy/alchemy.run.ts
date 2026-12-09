import * as Convex from "@alchemy.run/convex";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";

export default Alchemy.Stack(
  "ConfectAlchemySample",
  {
    providers: Convex.providers(),
    // State is a set of local files in ./.alchemy. Keep it local for this sample.
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const url = yield* Config.String("CONVEX_SELF_HOSTED_URL");
    const adminKey = yield* Config.Redacted("CONVEX_SELF_HOSTED_ADMIN_KEY");
    // Changes when the backend starts with empty data, so the push runs again.
    const dataRevision = yield* Config.String("BACKEND_DATA_REVISION");

    // Bundles ./convex in this process and sends it to the backend.
    const functions = yield* Convex.Functions("Functions", {
      backend: { url, adminKey, dataRevision },
      rootDir: ".",
    });

    return { url: functions.url };
  }),
);
