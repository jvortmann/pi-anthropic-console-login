<div align="center">

# pi-anthropic-console-login

**Log in to pi with your Anthropic Console account, and pay for API usage.**

[![npm version](https://img.shields.io/npm/v/pi-anthropic-console-login)](https://www.npmjs.com/package/pi-anthropic-console-login)
[![license: MIT](https://img.shields.io/npm/l/pi-anthropic-console-login)](LICENSE)
[![pi >= 0.84.0](https://img.shields.io/badge/pi-%3E%3D%200.84.0-blue)](https://github.com/earendil-works/pi)

</div>

A [pi](https://github.com/earendil-works/pi) package that adds **Anthropic Console** as an OAuth login provider. The provider id is `anthropic-console`.

## Why

pi can sign in to Anthropic with a personal claude.ai subscription. This package signs in to the Anthropic Console instead. The Console bills the organization or API account. A team can then use pi on an API budget, not on a personal plan.

## Requirements

- pi 0.84.0 or newer

> [!NOTE]
> The extension refuses to load on an older pi. It stops with `pi-anthropic-console-login requires pi >= 0.84.0` and the version it found. Update pi to fix it.

## Install

From npm:

```bash
pi install npm:pi-anthropic-console-login
```

From git:

```bash
pi install git:github.com/jvortmann/pi-anthropic-console-login
```

## Usage

1. Run `/login` and select **Anthropic Console account · API usage billing**.
2. Complete the OAuth flow in your browser.
3. Run `/model` and select an `anthropic-console` model.

## Models

The extension reads the model list from your Console account, and pi saves it on disk. pi refreshes the list after login and when the model selector opens, and loads the saved list at startup. Until the first refresh succeeds, the extension uses a built-in fallback list.

The Console API gives each model's context window, output limit, image support and reasoning support. It gives no pricing and no request settings. The extension takes these from the pi-ai catalog entry for the same model id in the built-in `anthropic` provider. That entry gives:

- the price
- the adaptive thinking settings and the thinking levels
- the prompt cache lifetime
- the input limits

A model that the catalog does not know keeps the defaults of the extension.

## How it works

The extension registers an `anthropic-console` provider with OAuth support. On login it:

1. Starts a local callback server on `127.0.0.1:53693`, and opens the Anthropic Console authorization page with a PKCE challenge.
2. Receives the authorization code, and exchanges it for tokens with the PKCE verifier.
3. Creates an API key scoped to your organization.
4. Registers models that use the Console API endpoint.

Sometimes the port is busy, or the browser runs on another machine. Then paste the authorization code or the final redirect URL when pi asks for it.

```mermaid
sequenceDiagram
    participant pi
    participant Browser
    participant Console as Anthropic Console

    pi->>Browser: Open the authorization page (PKCE challenge)
    Browser->>Console: Sign in and approve
    Console-->>pi: Authorization code (local callback or paste)
    pi->>Console: Exchange code and PKCE verifier for tokens
    Console-->>pi: Access token and refresh token
    pi->>Console: Create an API key
    Console-->>pi: API key (pi uses it for requests)
```

### Token refresh

The extension refreshes the login token when it expires. The Console accepts each refresh token once. So the extension sends a token request again only when the first one did not leave the machine. If a login already fails with `invalid_grant`, it cannot recover. Run `/login` again.

### Model refresh

The provider's `refreshModels` callback keeps the model list current. It reads the saved list that pi passes in, and saves each successful fetch through `publish`.

## Development

The tests use [Bun](https://bun.sh):

```bash
bun test
```

See [CHANGELOG.md](CHANGELOG.md) for the release history.

## License

MIT. See [LICENSE](LICENSE).
