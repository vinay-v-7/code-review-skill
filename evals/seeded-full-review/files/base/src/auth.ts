export interface User { id: string; plan: "free" | "pro" | "enterprise"; }
export function requireUser(req: { user?: User }): User {
  if (!req.user) throw new Error("unauthenticated");
  return req.user;
}
