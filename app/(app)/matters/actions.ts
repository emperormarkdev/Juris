"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  deadlinesRequest,
  draftPlainText,
  draftRequest,
  opposingRequest,
  snapshotRequest,
  strategyRequest,
} from "@/lib/ai/features";
import { friendlyAiError, runAiGeneration } from "@/lib/ai/run";
import { requireSessionContext } from "@/lib/auth/guards";
import { getMatterById, getLatestSnapshot, getLatestStrategy } from "@/lib/db/queries/matters";
import { createSupabaseServerClient } from "@/lib/db/server";
import {
  chunkDocumentText,
  extractDocumentText,
  isSupportedDocument,
  MAX_DOCUMENT_BYTES,
  safeFileName,
  sha256Hex,
} from "@/lib/documents/extract";
import { loadMatterContext } from "@/lib/matters/context";
import { getDefaultPack } from "@/lib/packs/registry";
import { errorState, type FormState } from "@/lib/forms";

const BUCKET = "matter-documents";

const createMatterSchema = z.object({
  title: z.string().trim().min(2, "Enter a matter title").max(240),
  client_name: z.string().trim().max(160).optional().default(""),
  matter_type: z.enum(["criminal", "civil", "commercial", "land", "family", "other"]),
  side: z.enum(["defend", "prosecute", "claimant", "respondent"]),
  state_code: z.string().trim().min(1, "Choose a state").max(80),
  court_id: z.string().trim().max(80).optional().default(""),
  suit_number: z.string().trim().max(120).optional().default(""),
  brief_summary: z.string().trim().max(30_000).optional().default(""),
  criminal_law_regime: z.enum([
    "criminal_code",
    "penal_code",
    "other_state_code",
    "not_applicable",
  ]),
});

function matterUrl(
  matterId: string,
  kind: "error" | "notice",
  message: string,
  tab?: "overview" | "analysis" | "drafts" | "activity",
): string {
  const params = new URLSearchParams();
  if (tab && tab !== "overview") params.set("tab", tab);
  params.set(kind, message);
  return `/matters/${matterId}?${params.toString()}`;
}

function isRedirect(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

function canWriteMatters(role: string): boolean {
  return role === "owner" || role === "lawyer";
}

export async function createMatterAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const context = await requireSessionContext();
  if (!canWriteMatters(context.profile.role)) {
    return errorState("Pupils and assistants cannot create matters.");
  }

  const parsed = createMatterSchema.safeParse({
    title: formData.get("title"),
    client_name: formData.get("client_name") ?? "",
    matter_type: formData.get("matter_type"),
    side: formData.get("side"),
    state_code: formData.get("state_code"),
    court_id: formData.get("court_id") ?? "",
    suit_number: formData.get("suit_number") ?? "",
    brief_summary: formData.get("brief_summary") ?? "",
    criminal_law_regime: formData.get("criminal_law_regime"),
  });

  if (!parsed.success) {
    return errorState(parsed.error.issues[0]?.message ?? "Check the matter details.");
  }

  const values = parsed.data;
  if (values.matter_type === "criminal" && values.criminal_law_regime === "not_applicable") {
    return errorState("Choose the criminal law regime for a criminal matter.");
  }

  const pack = getDefaultPack();
  if (!pack.manifest.supportedStates.includes(values.state_code)) {
    return errorState("Choose a state supported by the active jurisdiction pack.");
  }
  const court = pack.courts.find((item) => item.id === values.court_id) ?? null;

  const supabase = await createSupabaseServerClient();
  const { data: jurisdiction, error: jurisdictionError } = await supabase
    .from("jurisdictions")
    .select("id")
    .eq("code", pack.manifest.code)
    .maybeSingle();

  if (jurisdictionError || !jurisdiction) {
    return errorState(
      "The Nigeria jurisdiction is not seeded. Apply db/migrations/0009_seed_reference.sql first.",
    );
  }

  const { data: matter, error } = await supabase
    .from("matters")
    .insert({
      firm_id: context.firm.id,
      title: values.title,
      client_name: values.client_name,
      matter_type: values.matter_type,
      status: "active",
      jurisdiction_id: jurisdiction.id,
      state_code: values.state_code,
      side: values.side,
      criminal_law_regime:
        values.matter_type === "criminal" ? values.criminal_law_regime : "not_applicable",
      court_id: court?.id ?? null,
      court_name: court?.name ?? null,
      suit_number: values.suit_number || null,
      brief_summary: values.brief_summary || null,
      created_by: context.profile.id,
    })
    .select("id")
    .single();

  if (error || !matter) {
    return errorState(error?.message ?? "The matter could not be created.");
  }

  revalidatePath("/matters");
  revalidatePath("/dashboard");
  redirect(`/matters/${matter.id}`);
}

export async function uploadDocumentAction(
  matterId: string,
  formData: FormData,
): Promise<void> {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const matter = await getMatterById(supabase, context.firm.id, matterId);

  if (!matter) redirect("/matters?error=Matter%20not%20found");
  if (!canWriteMatters(context.profile.role)) {
    redirect(matterUrl(matterId, "error", "Pupils and assistants cannot upload documents."));
  }

  const file = formData.get("file");
  const docTypeValue = String(formData.get("doc_type") ?? "other");
  const docType = ["brief", "pleading", "evidence", "correspondence", "other"].includes(
    docTypeValue,
  )
    ? docTypeValue
    : "other";

  if (!(file instanceof File) || file.size === 0) {
    redirect(matterUrl(matterId, "error", "Choose a document to upload."));
  }
  if (file.size > MAX_DOCUMENT_BYTES) {
    redirect(matterUrl(matterId, "error", "Documents must be 25 MB or smaller."));
  }
  if (!isSupportedDocument(file.type, file.name)) {
    redirect(matterUrl(matterId, "error", "Upload a PDF, DOCX, TXT or Markdown file."));
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const documentId = randomUUID();
  const fileName = safeFileName(file.name);
  const storagePath = `${context.firm.id}/${matterId}/${documentId}/${fileName}`;
  const lowerName = fileName.toLowerCase();
  const mimeType =
    lowerName.endsWith(".md") || lowerName.endsWith(".txt")
      ? "text/plain"
      : file.type ||
        (lowerName.endsWith(".pdf")
          ? "application/pdf"
          : lowerName.endsWith(".docx")
            ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            : "text/plain");

  const insert = await supabase
    .from("documents")
    .insert({
      id: documentId,
      firm_id: context.firm.id,
      matter_id: matterId,
      uploaded_by: context.profile.id,
      name: file.name.slice(0, 240),
      storage_path: storagePath,
      mime_type: mimeType,
      byte_size: file.size,
      sha256: await sha256Hex(buffer),
      doc_type: docType,
      status: "uploading",
    })
    .select("id")
    .single();

  if (insert.error) {
    redirect(
      matterUrl(matterId, "error", `Upload could not be recorded: ${insert.error.message}`),
    );
  }

  const upload = await supabase.storage.from(BUCKET).upload(storagePath, buffer, {
    contentType: mimeType,
    upsert: false,
  });
  if (upload.error) {
    await supabase.from("documents").delete().eq("id", documentId);
    redirect(matterUrl(matterId, "error", `Storage upload failed: ${upload.error.message}`));
  }

  await supabase.from("documents").update({ status: "extracting" }).eq("id", documentId);

  try {
    const extracted = await extractDocumentText(buffer, mimeType, file.name);
    const chunks = chunkDocumentText(extracted.text);
    if (chunks.length === 0) {
      throw new Error("No readable text was found in this file.");
    }

    const chunkResult = await supabase.rpc("replace_document_chunks", {
      p_document_id: documentId,
      p_chunks: chunks,
    });
    if (chunkResult.error) throw new Error(chunkResult.error.message);

    await supabase
      .from("documents")
      .update({
        status: "ready",
        page_count: extracted.pageCount,
        extracted_at: new Date().toISOString(),
        extraction_error: null,
      })
      .eq("id", documentId);
  } catch (error) {
    const message =
      error instanceof Error ? error.message.slice(0, 500) : "Text extraction failed.";
    await supabase
      .from("documents")
      .update({ status: "failed", extraction_error: message })
      .eq("id", documentId);
    revalidatePath(`/matters/${matterId}`);
    redirect(
      matterUrl(
        matterId,
        "error",
        "The file was saved, but text extraction failed. You can still keep the original file.",
      ),
    );
  }

  revalidatePath(`/matters/${matterId}`);
  revalidatePath("/dashboard");
  redirect(matterUrl(matterId, "notice", "Document uploaded and extracted."));
}

export async function deleteDocumentAction(
  matterId: string,
  documentId: string,
  _formData: FormData,
): Promise<void> {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  if (!canWriteMatters(context.profile.role)) {
    redirect(matterUrl(matterId, "error", "Your role cannot delete documents."));
  }

  const { data: document } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("id", documentId)
    .eq("matter_id", matterId)
    .maybeSingle();

  if (document?.storage_path) {
    await supabase.storage.from(BUCKET).remove([document.storage_path as string]);
  }
  const deletion = await supabase
    .from("documents")
    .delete()
    .eq("id", documentId)
    .eq("matter_id", matterId);
  if (deletion.error) {
    redirect(matterUrl(matterId, "error", deletion.error.message));
  }

  revalidatePath(`/matters/${matterId}`);
  redirect(matterUrl(matterId, "notice", "Document deleted."));
}

export async function setMatterStatusAction(
  matterId: string,
  status: "active" | "archived",
  _formData: FormData,
): Promise<void> {
  const context = await requireSessionContext();
  if (!canWriteMatters(context.profile.role)) {
    redirect(matterUrl(matterId, "error", "Your role cannot change a matter's status."));
  }
  const supabase = await createSupabaseServerClient();
  const update = await supabase
    .from("matters")
    .update({
      status,
      archived_at: status === "archived" ? new Date().toISOString() : null,
    })
    .eq("id", matterId)
    .eq("firm_id", context.firm.id);

  if (update.error) redirect(matterUrl(matterId, "error", update.error.message));
  revalidatePath(`/matters/${matterId}`);
  revalidatePath("/matters");
  redirect(
    matterUrl(
      matterId,
      "notice",
      status === "archived" ? "Matter archived." : "Matter reopened.",
    ),
  );
}

export async function addNoteAction(matterId: string, formData: FormData): Promise<void> {
  const context = await requireSessionContext();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) redirect(matterUrl(matterId, "error", "Write a note first.", "activity"));
  if (body.length > 50_000) redirect(matterUrl(matterId, "error", "That note is too long.", "activity"));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("notes").insert({
    firm_id: context.firm.id,
    matter_id: matterId,
    author_id: context.profile.id,
    body,
  });
  if (error) redirect(matterUrl(matterId, "error", error.message, "activity"));
  revalidatePath(`/matters/${matterId}`);
  redirect(matterUrl(matterId, "notice", "Note added.", "activity"));
}

export async function deleteNoteAction(
  matterId: string,
  noteId: string,
  _formData: FormData,
): Promise<void> {
  await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("notes")
    .delete()
    .eq("id", noteId)
    .eq("matter_id", matterId);
  if (error) redirect(matterUrl(matterId, "error", error.message, "activity"));
  revalidatePath(`/matters/${matterId}`);
  redirect(matterUrl(matterId, "notice", "Note deleted.", "activity"));
}

const deadlineSchema = z.object({
  title: z.string().trim().min(2).max(160),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a due date"),
  basis: z.string().trim().max(500).optional().default(""),
  confidence: z.enum(["strong", "moderate", "weak"]).default("moderate"),
});

export async function addDeadlineAction(matterId: string, formData: FormData): Promise<void> {
  const context = await requireSessionContext();
  if (!canWriteMatters(context.profile.role)) {
    redirect(matterUrl(matterId, "error", "Your role cannot add deadlines."));
  }
  const parsed = deadlineSchema.safeParse({
    title: formData.get("title"),
    due_date: formData.get("due_date"),
    basis: formData.get("basis") ?? "",
    confidence: formData.get("confidence") ?? "moderate",
  });
  if (!parsed.success) {
    redirect(
      matterUrl(matterId, "error", parsed.error.issues[0]?.message ?? "Check the deadline."),
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("deadlines").insert({
    firm_id: context.firm.id,
    matter_id: matterId,
    title: parsed.data.title,
    due_date: parsed.data.due_date,
    basis: parsed.data.basis || null,
    confidence: parsed.data.confidence,
    created_by: context.profile.id,
  });
  if (error) redirect(matterUrl(matterId, "error", error.message, "activity"));
  revalidatePath(`/matters/${matterId}`);
  revalidatePath("/deadlines");
  redirect(matterUrl(matterId, "notice", "Deadline added.", "activity"));
}

export async function toggleDeadlineAction(
  matterId: string,
  deadlineId: string,
  nextStatus: "open" | "done" | "missed",
  _formData: FormData,
): Promise<void> {
  const context = await requireSessionContext();
  if (!canWriteMatters(context.profile.role)) {
    redirect(matterUrl(matterId, "error", "Your role cannot change deadlines.", "activity"));
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("deadlines")
    .update({ status: nextStatus })
    .eq("id", deadlineId)
    .eq("matter_id", matterId)
    .eq("firm_id", context.firm.id);
  if (error) redirect(matterUrl(matterId, "error", error.message, "activity"));
  revalidatePath(`/matters/${matterId}`);
  revalidatePath("/deadlines");
  redirect(matterUrl(matterId, "notice", "Deadline updated.", "activity"));
}

async function generateForMatter(
  matterId: string,
  mode: "snapshot" | "strategy" | "opposing" | "deadlines",
): Promise<void> {
  const context = await requireSessionContext();
  if (!canWriteMatters(context.profile.role)) {
    redirect(matterUrl(matterId, "error", "Your role cannot run analysis."));
  }
  const supabase = await createSupabaseServerClient();
  const matter = await getMatterById(supabase, context.firm.id, matterId);
  if (!matter) redirect("/matters?error=Matter%20not%20found");

  try {
    const matterContext = await loadMatterContext(supabase, matter);
    const snapshot = await getLatestSnapshot(supabase, matterId);
    const strategy = await getLatestStrategy(supabase, matterId);

    if (mode === "snapshot") {
      const result = await runAiGeneration(supabase, matterId, snapshotRequest(matterContext));
      const allowed = new Set(matterContext.allowedDocumentIds);
      const cleaned = {
        ...result.data,
        keyFacts: result.data.keyFacts.map((fact) => ({
          ...fact,
          sourceDocumentId:
            fact.sourceDocumentId && allowed.has(fact.sourceDocumentId)
              ? fact.sourceDocumentId
              : null,
        })),
      };
      const latestVersion = snapshot?.version ?? 0;
      const { error } = await supabase.from("snapshots").insert({
        firm_id: context.firm.id,
        matter_id: matterId,
        version: latestVersion + 1,
        data: cleaned,
        generation_id: result.generationId,
        model: result.model,
        created_by: context.profile.id,
      });
      if (error) throw new Error(error.message);
      revalidatePath(`/matters/${matterId}`);
      redirect(matterUrl(matterId, "notice", "Case snapshot ready.", "analysis"));
    }

    if (mode === "strategy") {
      if (!snapshot) {
        redirect(matterUrl(matterId, "error", "Generate a case snapshot first.", "analysis"));
      }
      const result = await runAiGeneration(
        supabase,
        matterId,
        strategyRequest(matterContext, snapshot.data),
      );
      const { error } = await supabase.from("strategies").insert({
        firm_id: context.firm.id,
        matter_id: matterId,
        snapshot_id: snapshot.id,
        side: matter.side,
        kind: "case",
        data: result.data,
        generation_id: result.generationId,
        model: result.model,
        created_by: context.profile.id,
      });
      if (error) throw new Error(error.message);
      revalidatePath(`/matters/${matterId}`);
      redirect(matterUrl(matterId, "notice", "Strategy ready.", "analysis"));
    }

    if (mode === "opposing") {
      if (!snapshot) {
        redirect(matterUrl(matterId, "error", "Generate a case snapshot first.", "analysis"));
      }
      const result = await runAiGeneration(
        supabase,
        matterId,
        opposingRequest(matterContext, snapshot.data, strategy?.data ?? null),
      );
      const { error } = await supabase.from("strategies").insert({
        firm_id: context.firm.id,
        matter_id: matterId,
        snapshot_id: snapshot.id,
        side: matter.side,
        kind: "opposing",
        data: result.data,
        generation_id: result.generationId,
        model: result.model,
        created_by: context.profile.id,
      });
      if (error) throw new Error(error.message);
      revalidatePath(`/matters/${matterId}`);
      redirect(matterUrl(matterId, "notice", "Opposing analysis ready.", "analysis"));
    }

    const result = await runAiGeneration(supabase, matterId, deadlinesRequest(matterContext));
    const explicit = result.data.deadlines.filter(
      (deadline): deadline is typeof deadline & { dueDate: string } =>
        Boolean(deadline.dueDate),
    );
    if (explicit.length > 0) {
      const { error } = await supabase.from("deadlines").insert(
        explicit.map((deadline) => ({
          firm_id: context.firm.id,
          matter_id: matterId,
          title: deadline.title,
          due_date: deadline.dueDate,
          basis: deadline.basis,
          confidence: deadline.confidence,
          created_by: context.profile.id,
        })),
      );
      if (error) throw new Error(error.message);
    }
    revalidatePath(`/matters/${matterId}`);
    revalidatePath("/deadlines");
    redirect(
      matterUrl(
        matterId,
        "notice",
        explicit.length > 0
          ? `${explicit.length} deadline${explicit.length === 1 ? "" : "s"} extracted.`
          : "No explicit dates found in documents.",
        "activity",
      ),
    );
  } catch (error) {
    if (isRedirect(error)) throw error;
    const errorTab = mode === "deadlines" ? "activity" : "analysis";
    redirect(matterUrl(matterId, "error", friendlyAiError(error), errorTab));
  }
}

export async function generateSnapshotAction(
  matterId: string,
  formData: FormData,
): Promise<void> {
  void formData;
  await generateForMatter(matterId, "snapshot");
}

export async function generateStrategyAction(
  matterId: string,
  formData: FormData,
): Promise<void> {
  void formData;
  await generateForMatter(matterId, "strategy");
}

export async function generateOpposingAction(
  matterId: string,
  formData: FormData,
): Promise<void> {
  void formData;
  await generateForMatter(matterId, "opposing");
}

export async function generateDeadlinesAction(
  matterId: string,
  formData: FormData,
): Promise<void> {
  void formData;
  await generateForMatter(matterId, "deadlines");
}

export async function createDraftAction(
  matterId: string,
  withAi: boolean,
  formData: FormData,
): Promise<void> {
  const context = await requireSessionContext();
  const supabase = await createSupabaseServerClient();
  const matter = await getMatterById(supabase, context.firm.id, matterId);
  if (!matter) redirect("/matters?error=Matter%20not%20found");

  const docType = String(formData.get("doc_type") ?? "statement_of_claim").slice(0, 60);

  if (!withAi) {
    const title = String(formData.get("title") ?? "").trim() || `${matter.title} — draft`;
    const draft = await supabase
      .from("drafts")
      .insert({
        firm_id: context.firm.id,
        matter_id: matterId,
        title: title.slice(0, 160),
        doc_type: docType,
        current_version: 1,
        created_by: context.profile.id,
      })
      .select("id")
      .single();
    if (draft.error || !draft.data) {
      redirect(
        matterUrl(matterId, "error", draft.error?.message ?? "Draft could not be created."),
      );
    }
    const version = await supabase.from("draft_versions").insert({
      firm_id: context.firm.id,
      draft_id: draft.data.id,
      version: 1,
      content: { body: "" },
      plain_text: "",
      source: "manual",
      created_by: context.profile.id,
    });
    if (version.error) {
      redirect(matterUrl(matterId, "error", version.error.message));
    }
    revalidatePath("/drafts");
    revalidatePath(`/matters/${matterId}`);
    redirect(`/drafts/${draft.data.id}`);
  }

  if (!canWriteMatters(context.profile.role)) {
    redirect(matterUrl(matterId, "error", "Your role cannot generate a draft."));
  }

  try {
    const matterContext = await loadMatterContext(supabase, matter);
    const snapshot = await getLatestSnapshot(supabase, matterId);
    const strategy = await getLatestStrategy(supabase, matterId);
    if (!snapshot) {
      redirect(matterUrl(matterId, "error", "Generate a case snapshot before drafting."));
    }

    const result = await runAiGeneration(
      supabase,
      matterId,
      draftRequest(matterContext, snapshot.data, strategy?.data ?? null, docType),
    );

    const insertedDraft = await supabase
      .from("drafts")
      .insert({
        firm_id: context.firm.id,
        matter_id: matterId,
        title: result.data.title.slice(0, 160),
        doc_type: docType,
        current_version: 1,
        created_by: context.profile.id,
      })
      .select("id")
      .single();
    if (insertedDraft.error || !insertedDraft.data) {
      throw new Error(insertedDraft.error?.message ?? "Draft could not be created.");
    }

    const plainText = draftPlainText(result.data);
    const version = await supabase.from("draft_versions").insert({
      firm_id: context.firm.id,
      draft_id: insertedDraft.data.id,
      version: 1,
      content: { body: plainText },
      plain_text: plainText,
      source: "ai",
      generation_id: result.generationId,
      created_by: context.profile.id,
    });
    if (version.error) throw new Error(version.error.message);

    revalidatePath("/drafts");
    revalidatePath(`/matters/${matterId}`);
    redirect(`/drafts/${insertedDraft.data.id}`);
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(matterUrl(matterId, "error", friendlyAiError(error)));
  }
}
