---
'@taskade/uri-parser': patch
---

Fix `parseUri()` and `parseUrl()` throwing on a `?` inside a query or a fragment. RFC 3986 allows it in both, so `http://example.com/?next=/a?b=1` and `http://example.com/#/route?x=1` now parse instead of failing with "Unexpected token QuestionMark".
