# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

The notes below add to AGENTS.md; where they differ, these are current.

## Running a subset of tests

```sh
bunx vitest run src/modules/songs/use-cases/get-song-by-id    # one file or directory
bunx vitest run src/modules/songs -t "multiple songs"         # by test name
```

Use `bun run test`, not `bun test`: the latter starts Bun's own runner instead of Vitest. Tests need network access and use hardcoded JioSaavn IDs, so a failure can mean upstream data changed rather than a code regression.

## How a request flows

- Controllers own validation and defaults. For `link` query params, a zod `.transform()` extracts the JioSaavn token with a regex, so services and use cases receive a token, not a URL. A valid URL that doesn't match the regex becomes `undefined` and falls into the "ID or link is required" 400 branch.
- Services only delegate to use cases. Use cases call `useFetch`, throw `HTTPException` for missing data, and map the result with a `create*Payload` helper.
- Each `models/` file generally pairs a `*APIResponseModel` (raw upstream shape, snake_case) with the public `*Model`. The upstream schemas are used only for type inference: responses are **not** validated at runtime, so mappers must tolerate missing fields. The public models drive the OpenAPI docs and are what the specs `.parse()` against.
- Payload helpers are shared across modules: songs, albums and artists helpers import one another. Changing `createSongPayload` affects song, album, artist and playlist responses.
- Upstream endpoint names live in `src/common/constants/endpoint.constant.ts`. All `link` lookups share `webapi.get` and are distinguished by the `type` param. Song suggestions take two calls (create a station, then fetch from it) and need `ApiContextEnum.ANDROID` rather than the default web context.

Adding an endpoint touches the model, helper, use case (plus its `index.ts` barrels), service and controller. A new controller must also be registered in `src/server.ts`.

`src/pages/` holds the HTML pages: `/` (home) and `/search`, a browser UI whose inline script calls this app's own `/api` routes. Changes to response shapes can break it without a type error.

## Deployment entry points

- Cloudflare Workers runs `src/server.ts` directly.
- Vercel runs `api/index.ts`, which imports `../dist/server.js`, so `bun run build` must run first. `api/` is outside the `tsconfig.json` `include`, so the build does not typecheck it.
- Docker runs the built `dist/server.js`.

There is no `.github/` directory in this repo: the CI and tag-deploy workflows described in AGENTS.md do not exist here, so run lint, build and tests locally. `pnpm-workspace.yaml` has also been removed.
