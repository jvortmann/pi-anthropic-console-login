# Changelog

## 3.3.0

### Changes

- Publish the package on npm. Install it with `pi install npm:pi-anthropic-console-login`
- Ship only the files that pi loads, with the MIT license text
- Use changelog headings that pi can read, so pi shows the changes of each update

### Fixes

- Give the fallback models the price and thinking settings of the built-in Anthropic models. A program that embeds pi and sent a request right after startup got a thinking budget instead of adaptive thinking

## 3.2.0

### Changes

- Rename the package and the repository to `pi-anthropic-console-login`. Install it with `pi install git:github.com/jvortmann/pi-anthropic-console-login`
- An install from the old URL keeps working, because GitHub sends the old URL to the new repository. To move to the new URL, run `pi remove git:github.com/jvortmann/anthropic-console-login`, then the install command above
- The provider id stays `anthropic-console`, so the login and the saved model list carry over

## 3.1.3

### Fixes

- Price a reply from an Anthropic fallback model at the rate of that model. The fallback list named the `anthropic` provider, so pi priced the reply at the rate of the requested model

## 3.1.2

### Fixes

- Read the built-in Anthropic entry for each console model from pi-ai's catalog. The extension read it from `pi.modelRegistry`, which extensions do not have, so the v3.1 fixes never applied. `claude-fable-5` cost nothing, and current models got a thinking budget instead of adaptive thinking at the requested effort
- Keep the console prompt cache warm, and limit requests and images, the same way as the built-in Anthropic models
- Apply the built-in entry to the saved catalog and to the fallback list at startup. Before this, models kept the wrong thinking settings until a network refresh ran. When that refresh failed, they kept them for the whole session

## 3.1.1

### Fixes

- Keep a refreshed console login when pi does not save it. The console retires a refresh token when it answers, so a refresh that stopped after that answer lost the login. This happened when the model selector closed, a refresh timed out, or the API key request failed. Every later refresh then failed with `invalid_grant`. The model selector showed `Could not refresh anthropic-console; showing cached models.`. The extension now keeps the answer, and the next refresh in the same pi process saves it
- Send the refresh token again only when the first request did not leave the machine. A failed host lookup and a refused connection are such cases. A connection that dropped after the send spent the token, and the retry then failed with `invalid_grant`
- A login that already fails with `invalid_grant` cannot recover. Run `/login` again

## 3.1.0

### Fixes

- Register console models with the context window, output limit, image support and reasoning support the API reports, instead of deriving them from a hand-maintained table that disagreed with the API for half the catalog. `claude-fable-5` was registered with a fifth of its real context window and `claude-opus-4-5` with five times its own
- Read model pricing from pi's built-in Anthropic catalog, which covers the same model ids, so `claude-fable-5` no longer registers free of charge and `claude-sonnet-5` no longer inherits Sonnet 4.6's rates
- Send current models adaptive thinking instead of a token budget, which is the only form they accept, and stop the `xhigh` and `max` thinking levels from silently falling back to `high`

## 3.0.0

### Breaking changes

- Require pi >= 0.84.0; the extension no longer loads on older pi

### Fixes

- Restore the discovered console catalog again on pi 0.84, which replaced the model-refresh store handle with a catalog snapshot and a `publish` callback. The old handle was silently absent, so every startup fell back to the built-in list and enabled models such as `anthropic-console/claude-opus-5` reported "No models match pattern"
- Register model ids that carry only a major version, such as `claude-opus-5`, with the traits of their family instead of the conservative defaults; they previously claimed a 200k context window and reported no cost
- Retry transient connection failures during token refresh and honor the abort signal pi supplies, so a DNS hiccup or connect timeout no longer ends the session. A refused refresh token still fails immediately

## 2.0.1

### Fixes

- Persist the discovered console model catalog so it survives restarts. pi refreshes models cache-only at startup, so the catalog previously reverted to the built-in fallback list every session and enabled models such as `anthropic-console/claude-opus-5` reported "No models match pattern"

## 2.0.0

### Breaking changes

- Require pi >= 0.81.0; the extension no longer loads on older pi

### Features

- Refresh the console model catalog through the provider `refreshModels` callback, so pi updates the live model list after login, when the model selector opens, and at startup

### Refactoring

- Replace the `session_start` model-refresh hook with `refreshModels`; fall back to the built-in catalog when offline or unauthenticated

### Fixes

- Interpolate `$ANTHROPIC_CONSOLE_API_KEY` so the environment-variable login fallback resolves the key instead of using the literal name

## 1.5.0

### Dependencies

- Migrate npm scope from `@mariozechner` to `@earendil-works` for `pi-ai` and `pi-coding-agent` peer dependencies

## 1.4.0

### Refactoring

- Reuse built-in Anthropic stream handler via `onPayload` hook to inject the required Claude Code identity system prompt
- Remove custom streaming layer, message conversion, and `@anthropic-ai/sdk` dependency (~270 lines removed)

## 1.3.0

### Fixes

- Fix console provider breaking built-in Anthropic connection
- Restore custom streaming layer under dedicated `anthropic-console-api` type so it no longer overrides the global `anthropic-messages` handler
- Re-add `@anthropic-ai/sdk` dependency (required for Claude Code identity headers and system prompt)

## 1.2.0

### Fixes

- Fix built-in Anthropic connection breaking when the plugin is installed
- Remove custom streaming layer and reuse the built-in Anthropic provider
- Remove `@anthropic-ai/sdk` dependency (no longer needed)

## 1.1.0

### Features

- Dynamic model discovery: fetches live model list from the Anthropic API on session start, no code update needed for new models
- Family-version pricing lookup with automatic fallback to the latest known version of the same model family
- Claude Opus 4.7 with xhigh effort level support (preserves max for Opus 4.6)

### Refactoring

- Modular codebase: split monolithic index.ts into `oauth/`, `models/`, `hooks/`, and `api/` modules

## 1.0.0

Initial release of the Anthropic Console OAuth provider for pi.

- OAuth login flow with PKCE and local callback server
- Automatic token refresh and API key creation
- Static model list: Claude Opus 4.6, Sonnet 4.6, Haiku 4.5
- Custom streaming implementation for the Anthropic Messages API
- Adaptive thinking and effort-level support
