import * as Convex from "@alchemy.run/convex/Server";
import * as Duration from "effect/Duration";
import { LogModule } from "./log.live.ts";
import { Entries, Trim } from "./log.ts";

// A component that this app defines: an audit log. It is a smaller app. It
// takes the props that `Convex.Functions` takes for the app: the tables, the
// files of functions and the jobs.
// "audit" is the name that the app mounts it under.
export const Audit = Convex.Component()("audit", {
  schema: [Entries],
  modules: { log: LogModule },
  crons: {
    trim: Convex.cronJob(Duration.hours(1), Trim, { keep: 100 }),
  },
});
