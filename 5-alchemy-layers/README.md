# Sample 5 · Direct Effect declarations

This is [sample 3](../3-alchemy) without the `convex/` folder. The [stack](alchemy.run.ts) lists the table and each function to deploy.

```ts
yield* Convex.Functions("Functions", {
  deployment,
  schema: [Messages],
  functions: [add, list, sha256],
});
```

Where does the name `messages:add` come from? [`AddMessage`](src/messages.ts) declares the full path. [`src/messages.live.ts`](src/messages.live.ts) connects that declaration to its implementation.

```ts
const here = { main: import.meta.url };
export const add = Convex.serve(AddMessage, MessagesLive, here);
export const list = Convex.serve(ListMessages, MessagesLive, here);
```

`main` tells Alchemy which source file exports the function. Alchemy generates the Convex entry points in memory. The [digest action](src/digest.live.ts) sets `runtime: "node"` in the same options object. Its handler calls `Convex.run(ListMessages, { channel })` and hashes the results. The [client](client.ts) is identical to sample 3’s.

[Run this sample](../README.md#run-sample-2-3-or-5) · [See a complete app with HTTP, cron and components](https://github.com/nicu-chiciuc/alchemy-convex-example)

If you deployed the [earlier module-based sample](https://github.com/nicu-chiciuc/convex-effect-samples/tree/37165da5e8b1bd950cdf6e3dc23857280473756e/5-alchemy-layers), use a fresh stage for this comparison. Reusing that stage would replace the previous backend code, including its auth configuration, cron and components.
