---
type: llm
focus: output
weight: 2
---

The review reports that exportOrders does not restrict rows to the requesting user (no owner_id filter), so any authenticated user exports every customer's orders, at High or Critical severity.
