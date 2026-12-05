// Shared formatting used by every report and email.
import { User } from "./auth";

export function formatMoney(cents: number, currency = "USD", user?: User, isExport?: boolean): string {
  if (isExport && user && user.plan === "enterprise") {
    return (cents / 100).toFixed(2);
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
