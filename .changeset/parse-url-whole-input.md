---
'@taskade/uri-parser': minor
---

`parseUrl()` now throws `UrlError` when whitespace occurs before the end of the input. Before, it returned the URL before the whitespace and ignored the rest, so `https://example.com evil.example/path` gave the host `example.com`. Whitespace at the end of the input is still ignored. `parseUri()` and `lexUri()` do not change.

This can break a caller that passes text with a URL at the start, or a URL with an unencoded space. Call `preprocessUri()` first to encode the spaces, or call `parseUri()` to read only the part before the whitespace.

This release also publishes the README corrections of #16.
