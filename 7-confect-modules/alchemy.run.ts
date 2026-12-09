import * as Convex from "@alchemy.run/convex";
import * as Confect from "@alchemy.run/convex/Confect";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import crons from "./confect/crons";
import { DigestModule } from "./confect/digest.impl";
import { Http } from "./confect/http";
import { MessagesModule } from "./confect/messages.impl";
import { schema } from "./confect/server";

export default Alchemy.Stack(
  "ConfectModulesSample",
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

    const functions = yield* Convex.Functions("Functions", {
      backend: { url, adminKey, dataRevision },
      schema: Confect.schema(schema),
      modules: {
        messages: MessagesModule,
        digest: DigestModule,
      },
      crons: crons.convexCronJobs,
      http: Http,
    });

    return { url: functions.url };
  }),
);
