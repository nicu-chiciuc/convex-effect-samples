import * as Convex from "@alchemy.run/convex/Server";
import * as Duration from "effect/Duration";
import { AddMessage } from "./messages.ts";

// `crons.ts` of Convex. A job names a function by its declaration, so this
// file imports no handler. Convex runs the job at deploy, then each minute.
export class CronsModule extends Convex.CronsModule<CronsModule>()({
  main: import.meta.url,
  jobs: [
    Convex.cronJob("tick", Duration.minutes(1), AddMessage, { channel: "cron", body: "tick" }),
  ],
}) {}
