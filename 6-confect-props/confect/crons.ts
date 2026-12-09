import { CronJob, CronJobs } from "@confect/server";
import * as Duration from "effect/Duration";
import refs from "./_generated/refs";

// Convex runs `tick` at deploy, then each minute.
export default CronJobs.make().add(
  CronJob.make("tick", Duration.minutes(1), refs.public.messages.add, {
    channel: "cron",
    body: "tick",
  }),
);
