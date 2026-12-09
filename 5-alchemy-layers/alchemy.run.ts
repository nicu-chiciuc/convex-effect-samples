import * as Convex from "@alchemy.run/convex";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import { DigestModule } from "./src/digest.live.ts";
import { HttpModule } from "./src/http.ts";
import { MessagesModule } from "./src/messages.live.ts";
import { AddMessage, Messages } from "./src/messages.ts";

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

    // No convex/ folder. One push takes the whole app.
    const functions = yield* Convex.Functions("Functions", {
      backend: { url, adminKey, dataRevision },
      // `schema.ts` of Convex: the tables.
      schema: [Messages],
      // `crons.ts` of Convex: the jobs. Convex runs `tick` at deploy, then each minute.
      crons: [
        Convex.cronJob("tick", Duration.minutes(1), AddMessage, { channel: "cron", body: "tick" }),
      ],
      // `http.ts` of Convex: the routes.
      http: HttpModule,
      // The files of functions. A key is the name of the Convex module.
      modules: { messages: MessagesModule, digest: DigestModule },
    });

    return { url: functions.url };
  }),
);
