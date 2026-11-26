import { NextResponse } from "next/server";

import { requireSessionContext } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/db/server";

const BUCKET = "matter-documents";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireSessionContext();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: document, error } = await supabase
    .from("documents")
    .select("storage_path,name")
    .eq("id", id)
    .maybeSingle();

  if (error || !document) {
    return new NextResponse("Document not found.", { status: 404 });
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(document.storage_path as string, 60, {
      download: document.name as string,
    });

  if (signedError || !signed?.signedUrl) {
    return new NextResponse("Could not create a download link.", { status: 500 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
