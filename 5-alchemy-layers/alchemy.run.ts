import * as Convex from "@alchemy.run/convex";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import { CronsModule } from "./src/crons.ts";
import { DigestModule } from "./src/digest.live.ts";
import { HttpModule } from "./src/http.ts";
import { MessagesModule } from "./src/messages.live.ts";
import { SchemaModule } from "./src/messages.ts";

export default Alchemy.Stack(
  "AlchemyLayersSample",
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

    // No convex/ folder. One push takes every module of the app: the schema,
    // two modules of functions, the scheduled jobs and the HTTP routes.
    const functions = yield* Convex.Functions("Functions", {
      backend: { url, adminKey, dataRevision },
      modules: [SchemaModule, MessagesModule, DigestModule, CronsModule, HttpModule],
    });

    return { url: functions.url };
  }),
);
