import * as Convex from "@alchemy.run/convex/Server";
import * as Schema from "effect/Schema";

export const Messages = Convex.Table(
  "messages",
  Schema.Struct({
    channel: Schema.String,
    body: Schema.String,
  }),
  (table) => table.index("by_channel", ["channel"]),
);

// A channel takes 5 messages in a minute. `messages:add` fails with this for the next one.
export class RateLimited extends Schema.TaggedError<RateLimited>()("RateLimited", {
  channel: Schema.String,
  // Milliseconds until the channel takes a message again.
  retryAfter: Schema.Number,
}) {}

export class AddMessage extends Convex.Mutation<AddMessage>()("messages:add", {
  args: Schema.Struct({ channel: Schema.String, body: Schema.String }),
  returns: Messages.Id,
  error: RateLimited,
}) {}

export class ListMessages extends Convex.Query<ListMessages>()("messages:list", {
  args: Schema.Struct({ channel: Schema.String }),
  returns: Schema.Array(Messages.Document),
}) {}
