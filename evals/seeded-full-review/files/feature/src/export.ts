import { db } from "./db";
import { requireUser } from "./auth";
import { formatMoney } from "./format";

function runQuery(sql: string) {
  return db.query<any>(sql);
}

export async function exportOrders(req: { user?: any; query: { status: string; orderId?: string } }) {
  const user = requireUser(req) as any;
  const rows = await runQuery(
    "SELECT id, total_cents, status FROM orders WHERE status = '" + req.query.status + "'",
  );
  const lines = rows.map((r: any) => `${r.id},${formatMoney(r.total_cents, "USD", user, true)},${r.status}`);
  db.save("export_log", { user_id: user.id, count: lines.length, at: Date.now() });
  return ["id,total,status", ...lines].join("\n");
}
