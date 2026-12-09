import * as Convex from "@alchemy.run/convex";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import { APPLICATION_ID, ISSUER, jwks } from "./keys.ts";
import { Audit } from "./src/audit/component.ts";
import { AuditModule } from "./src/audit.live.ts";
import { DigestModule } from "./src/digest.live.ts";
import { HttpModule } from "./src/http.ts";
import { IdentityModule } from "./src/identity.live.ts";
import { MessagesModule } from "./src/messages.live.ts";
import { AddMessage, Messages } from "./src/messages.ts";
import { RateLimiter } from "./src/rate-limiter.ts";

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
      // `crons.ts` of Convex: the jobs. A key is the name of the job.
      // Convex runs `tick` at deploy, then each minute.
      crons: {
        tick: Convex.cronJob(Duration.minutes(1), AddMessage, { channel: "cron", body: "tick" }),
      },
      // `http.ts` of Convex: the routes.
      http: HttpModule,
      // `auth.config.ts` of Convex: who signs the tokens that the deployment takes.
      auth: {
        providers: [
          {
            type: "customJwt",
            issuer: ISSUER,
            // `process.env.AUTH_JWKS` in a hand-written file: the backend reads the variable.
            jwks: Convex.environmentVariable("AUTH_JWKS"),
            algorithm: "RS256",
            applicationID: APPLICATION_ID,
          },
        ],
      },
      // The variables of the deployment. Alchemy sets them before the push.
      env: { AUTH_JWKS: jwks() },
      // `convex.config.ts` of Convex: the components. A key is the name that
      // the app mounts the component under.
      // `audit` is defined in `src/audit/`. `rateLimiter` comes from npm.
      components: { audit: Audit, rateLimiter: RateLimiter },
      // The files of functions. A key is the name of the Convex module.
      modules: {
        messages: MessagesModule,
        audit: AuditModule,
        digest: DigestModule,
        identity: IdentityModule,
      },
    });

    return { url: functions.url };
  }),
);
