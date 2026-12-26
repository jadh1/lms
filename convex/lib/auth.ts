import type { ActionCtx, MutationCtx, QueryCtx } from "../_generated/server";
import type { UserIdentity } from "convex/server";
import { getProAccessConfig } from "./config";

type AuthCtx = QueryCtx | MutationCtx | ActionCtx;

export async function getOptionalIdentity(
  ctx: AuthCtx,
): Promise<UserIdentity | null> {
  return await ctx.auth.getUserIdentity();
}

export async function requireIdentity(ctx: AuthCtx): Promise<UserIdentity> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Authentication required.");
  }
  return identity;
}

export function isAdminIdentity(identity: UserIdentity | null): boolean {
  if (!identity) return false;
  const record = identity as Record<string, unknown>;
  if (record.role === "admin") return true;
  const meta =
    (record.metadata as Record<string, unknown> | undefined) ??
    (record.publicMetadata as Record<string, unknown> | undefined) ??
    (record.public_metadata as Record<string, unknown> | undefined);
  return Boolean(meta && meta.role === "admin");
}

/** Clerk lists user-level plans and features as "u:slug", separated by commas. */
function hasClaim(claim: unknown, slugs: string[]): boolean {
  if (typeof claim !== "string") return false;
  return claim
    .split(",")
    .map((item) => item.trim().replace(/^u:/, ""))
    .some((item) => slugs.includes(item));
}

export function isProIdentity(identity: UserIdentity | null): boolean {
  if (!identity) return false;
  if (isAdminIdentity(identity)) return true;
  const record = identity as Record<string, unknown>;
  const { planSlug, features } = getProAccessConfig();
  return (
    hasClaim(record.pla, [planSlug]) || hasClaim(record.fea, features)
  );
}

export async function requireAdmin(ctx: AuthCtx): Promise<UserIdentity> {
  const identity = await requireIdentity(ctx);
  if (!isAdminIdentity(identity)) {
    throw new Error("Admin access required.");
  }
  return identity;
}
