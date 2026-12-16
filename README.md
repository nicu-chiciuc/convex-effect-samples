# One Convex app, three ways to use Alchemy

[![Samples](https://github.com/nicu-chiciuc/convex-effect-samples/actions/workflows/samples.yml/badge.svg)](https://github.com/nicu-chiciuc/convex-effect-samples/actions/workflows/samples.yml)

Each sample saves a message with `messages:add`, reads the channel with `messages:list` and calls that query from a Node.js action, `digest:sha256`, to hash the message bodies. The app stays small so you can compare how the same functions reach Convex.

## Start with the two stacks

[Sample 3](3-alchemy/alchemy.run.ts) has a conventional [`convex/` folder](3-alchemy/convex). Alchemy finds the schema and exported functions there.

```ts
yield* Convex.Functions("Functions", { deployment, rootDir: "." });
```

[Sample 5](5-alchemy-layers/alchemy.run.ts) passes the table and functions directly. Alchemy builds the Convex modules in memory.

```ts
yield* Convex.Functions("Functions", {
  deployment,
  schema: [Messages],
  functions: [add, list, sha256],
});
```

Both use the same [declarations](5-alchemy-layers/src/messages.ts), Effect handlers and [client](5-alchemy-layers/client.ts). Compare [where sample 3 exports `add`](3-alchemy/convex/messages.ts) with [where sample 5 exports it](5-alchemy-layers/src/messages.live.ts).

## Try a live app

- [Minute Press](https://hardy-cormorant-436.convex.site/) uses direct declarations like sample 5. Submit a headline and see it in the next minute’s edition. The [stack](https://github.com/nicu-chiciuc/alchemy-convex-example/blob/797ef14c587025f3b6c8c62b38bc4d7aebc698b7/alchemy.run.ts#L36-L43) also includes HTTP routes, a cron job, a local component and an npm component.
- [Score Four](https://woozy-alpaca-389.convex.site/) uses an existing Convex folder like sample 3. Its [stack](https://github.com/nicu-chiciuc/score-four/blob/0ad9b1851b07f597ee9d351a715c7251fb3b05ff/alchemy.run.ts#L53-L62) adds Convex Hosting for the Vite frontend. This is a temporary [PR preview](https://github.com/nicu-chiciuc/score-four/pull/29).

## Compare the samples

| Sample | Where the functions come from | How they deploy |
| --- | --- | --- |
| [1 · Confect baseline](1-confect) | Confect generates `convex/` | Convex CLI |
| [2 · Confect with Alchemy](2-confect-alchemy) | Same Confect code and generated folder as 1 | Alchemy bundles the folder |
| [3 · Effect with a folder](3-alchemy) | Handwritten `convex/` exports backed by Effect handlers | Alchemy bundles the folder |
| [5 · Direct Effect declarations](5-alchemy-layers) | The stack lists the functions and schema | Alchemy builds the modules in memory |

Samples 2, 3 and 5 pin [Alchemy PR #4244](https://github.com/alchemy-run/alchemy/pull/4244) at `b7311a9` and Convex `1.51.2`. Alchemy uses esbuild and sends the code to Convex without running `convex deploy`. Sample 2 still runs `confect codegen` first. These are preview packages and their URLs may expire.

### Separate experiments

- [4 · Confect inside Alchemy](4-alchemy-pr-4224) records an earlier approach from [#4224](https://github.com/alchemy-run/alchemy/pull/4224). It requires a separate Alchemy checkout and is outside this workspace and CI.
- [6 · Confect without codegen](6-confect-modules) uses experimental module classes from [#4289](https://github.com/alchemy-run/alchemy/pull/4289). It has a cron job and a [live HTTP route](https://adamant-caribou-409.convex.site/channels/general/messages). The [previous sample 5](https://github.com/nicu-chiciuc/convex-effect-samples/tree/37165da5e8b1bd950cdf6e3dc23857280473756e/5-alchemy-layers) used a related module API. Neither module API is part of the #4244 examples above.

## Run sample 2, 3 or 5

Use Node.js 24 and pnpm 11. Set `CONVEX_ACCESS_TOKEN` for a test team that supports preview deployments. Each sample creates its own Convex Cloud project. No Cloudflare account is needed for these three samples.

From the repository root, choose one sample directory.

```sh
pnpm install --frozen-lockfile
cd 5-alchemy-layers
pnpm typecheck
pnpm run deploy
pnpm call
pnpm run deploy
```

Leave `CONVEX_URL` unset so the client writes to the project you just created. On a fresh deployment, expect a document ID, `[ 'hello' ]` and the SHA-256 digest of `hello`. The second deploy should report `Plan: no changes`.

Keep the local `.alchemy/` state private. When you finish, run `pnpm run destroy` in the same sample directory and stage (default `dev`). **This deletes the sample project and its data.**

## What CI checks

The [Samples workflow](.github/workflows/samples.yml) runs on pushes to `main`, same-repository pull requests and Mondays. It creates disposable Convex Cloud projects for 1, 2, 3, 5 and 6, [checks the function results](scripts/check-call.ts), verifies unchanged Alchemy redeploys and checks generated files before cleanup.

[Sample 6’s production workflow](.github/workflows/sample-6.yml) keeps a separate, protected deployment online using the Samebase workflow and Cloudflare state.
