# Delete conversations

Adds **Delete conversation** to the bottom of each session's **More** (`…`) menu and right-click menu in the DeepSeek Harness sidebar.

Confirming permanently deletes the conversation, its subagent and side conversations, and their stored history. Forked conversations are kept. The action cannot be undone.

The action is available only to the local owner and appears only when the session access check permits it. Deletion uses DSH's workspace registry, so it also respects running work, sessions owned by another process, and the active storage backend. A session already opened in this app is released first so its still-live Agent no longer holds the write lock. The default JSONL backend supports deletion; a backend that does not support deletion reports an explicit error.

Locales: English and Simplified Chinese.
