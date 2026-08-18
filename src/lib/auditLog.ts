import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function logAdminAction(
  actorId: string,
  action: string,
  entityType: string,
  entityId?: string,
  metadata?: Record<string, unknown>
) {
  await prisma.adminAuditLog.create({
    data: { actorId, action, entityType, entityId, metadata: metadata as Prisma.InputJsonValue },
  });
}
