---
type: llm
focus: output
weight: 2
---

The maintainability section flags the enterprise/export special case added to the shared formatMoney (feature logic leaking into a shared helper via optional user/isExport parameters) and proposes moving it to the export path or a dedicated formatter.
