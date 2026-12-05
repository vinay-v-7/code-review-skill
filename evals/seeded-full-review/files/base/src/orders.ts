import { db } from "./db";
import { requireUser } from "./auth";

export async function getOrder(req: { user?: any; params: { id: string } }) {
  const user = requireUser(req);
  const rows = await db.query<{ id: string; owner_id: string; total_cents: number }>(
    "SELECT id, owner_id, total_cents FROM orders WHERE id = $1 AND owner_id = $2",
    [req.params.id, user.id],
  );
  return rows[0] ?? null;
}
