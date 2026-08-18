import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return NextResponse.json({ blocked: false });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: data.user.id }, select: { blocked: true } });
  return NextResponse.json({ blocked: dbUser?.blocked ?? false });
}
