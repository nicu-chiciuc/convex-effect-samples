# Sample 3 · Effect handlers with a Convex folder

The [stack](alchemy.run.ts) points Alchemy at the project root, just as in [sample 2](../2-confect-alchemy). Here you write the files in [`convex/`](convex) yourself.

```ts
yield* Convex.Functions("Functions", { deployment, rootDir: "." });
```

Follow `messages:add` from declaration to client.

1. [`src/messages.ts`](src/messages.ts) defines the table, the function path and its argument and return types.
2. [`src/messages.live.ts`](src/messages.live.ts) supplies the implementation in an Effect Layer. The handler inserts a row and returns its ID.
3. [`convex/messages.ts`](convex/messages.ts) exports `add` with `Convex.serve(AddMessage, MessagesLive)`. Convex gets the name `messages:add` from the file and export.
4. [`client.ts`](client.ts) builds a reference from `AddMessage.path`, checks the arguments with TypeScript and decodes the result using `AddMessage.returns`.

[`convex/schema.ts`](convex/schema.ts) exports the schema. [`convex/digest.ts`](convex/digest.ts) uses `"use node"` so the [action](src/digest.live.ts) can hash the messages with `node:crypto`.

[Run this sample](../README.md#run-sample-2-3-or-5) · [Compare direct declarations in sample 5](../5-alchemy-layers)
