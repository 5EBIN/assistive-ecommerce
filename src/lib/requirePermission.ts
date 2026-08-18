import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";

export async function requirePermission(permissionKey: string) {
  const user = await getCurrentUser();

  if (!user) {
    return { user: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) } as const;
  }
  if (!can(user, permissionKey)) {
    return { user: null, error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) } as const;
  }
  return { user, error: null } as const;
}
