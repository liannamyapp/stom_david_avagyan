import { revalidateTag, revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Ադմինի փոփոխությունից հետո գլխավոր էջը անմիջապես թարմացնելու համար */
export async function POST() {
  const sb = await createClient();
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) return NextResponse.json({ ok: false }, { status: 401 });
  revalidateTag("public", "max");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
