# Sample 2 · Deploy an existing Confect app with Alchemy

[Sample 1](../1-confect) and this sample use the same Confect definitions, handlers and client. The difference is who creates the project and deploys the generated folder.

1. [`pnpm run deploy`](package.json) runs `confect codegen`. Confect turns the [spec](confect/messages.spec.ts) and [handlers](confect/messages.impl.ts) into [exports](convex/messages.ts) and generates the [client references](confect/_generated/refs.ts).
2. The [Alchemy stack](alchemy.run.ts) creates a project and preview deployment. It passes the project root to `Convex.Functions`.

```ts
yield* Convex.Functions("Functions", {
  deployment,
  rootDir: ".",
});
```

Alchemy bundles `convex/` and pushes it without the Convex CLI. Confect still owns code generation. To regenerate files on their own, run `pnpm run codegen`.

[Run this sample](../README.md#run-sample-2-3-or-5) · [Compare handwritten exports in sample 3](../3-alchemy)
