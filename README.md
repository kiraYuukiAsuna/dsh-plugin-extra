# DSH Plugin Extras

Extra components for DeepSeek Harness (DSH). Each directory is a self-contained DSH plugin bundle.

## Components

- [conversation-deletion](./conversation-deletion) — Adds **Delete conversation** to each session's `…` and right-click menu, with confirmation, safe handling of the open conversation, and release of sessions already held by the running app.

## Install a component

Install the component's directory through DSH **Plugins → Add plugin**, then enable it. Each component declares its own bundle, locales, icon, and tests.

Tested with DSH `0.4.0-rc.2`.
