import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config as loadEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

loadEnv({ path: ".env.local" });
loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";
const SECRET_KEY =
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const HAS_CREDENTIALS = Boolean(SUPABASE_URL && PUBLISHABLE_KEY && SECRET_KEY);

const PASSWORD = "Juris-RLS-Test-9f3a!";
const NG_JURISDICTION_ID = "00000000-0000-4000-8000-000000000001";
const BUCKET = "matter-documents";

function serviceClient(): SupabaseClient {
  return createClient(SUPABASE_URL, SECRET_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function userClient(): SupabaseClient {
  return createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

describe.skipIf(!HAS_CREDENTIALS)("cross-firm isolation (RLS + storage)", () => {
  const runId = crypto.randomUUID().slice(0, 8);
  const emailA = `juris-rls-a-${runId}@example.com`;
  const emailB = `juris-rls-b-${runId}@example.com`;

  const admin = serviceClient();
  const clientA = userClient();
  const clientB = userClient();

  let userAId = "";
  let userBId = "";
  let firmAId = "";
  let firmBId = "";
  let matterAId = "";
  let matterBId = "";
  let fileAPath = "";
  let fileBPath = "";
  let uploadPath = "";

  beforeAll(async () => {
    expect(HAS_CREDENTIALS).toBe(true);

    const schemaCheck = await admin.from("firms").select("id").limit(1);
    if (schemaCheck.error) {
      throw new Error(
        `Juris is not installed in this Supabase project (${schemaCheck.error.message}). Apply db/migrations/0001 to 0010 in order, then rerun npm run test:rls.`,
      );
    }

    const createdA = await admin.auth.admin.createUser({
      email: emailA,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: "Firm A Owner" },
    });
    if (createdA.error || !createdA.data.user) {
      throw new Error(`Could not create test user A: ${createdA.error?.message}`);
    }
    userAId = createdA.data.user.id;

    const createdB = await admin.auth.admin.createUser({
      email: emailB,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: "Firm B Owner" },
    });
    if (createdB.error || !createdB.data.user) {
      throw new Error(`Could not create test user B: ${createdB.error?.message}`);
    }
    userBId = createdB.data.user.id;

    const firmA = await admin
      .from("firms")
      .insert({ name: `RLS Test Firm A ${runId}`, slug: `rls-a-${runId}`, created_by: userAId })
      .select("id")
      .single();
    if (firmA.error || !firmA.data) throw new Error(firmA.error?.message);
    firmAId = firmA.data.id as string;

    const firmB = await admin
      .from("firms")
      .insert({ name: `RLS Test Firm B ${runId}`, slug: `rls-b-${runId}`, created_by: userBId })
      .select("id")
      .single();
    if (firmB.error || !firmB.data) throw new Error(firmB.error?.message);
    firmBId = firmB.data.id as string;

    const usersUpdate = await admin.from("users").upsert([
      { id: userAId, firm_id: firmAId, role: "owner", status: "active" },
      { id: userBId, firm_id: firmBId, role: "owner", status: "active" },
    ]);
    if (usersUpdate.error) throw new Error(usersUpdate.error.message);

    const matterA = await admin
      .from("matters")
      .insert({
        firm_id: firmAId,
        title: `Firm A confidential matter ${runId}`,
        client_name: "Client A",
        matter_type: "civil",
        status: "active",
        jurisdiction_id: NG_JURISDICTION_ID,
        state_code: "Lagos",
        side: "claimant",
        created_by: userAId,
      })
      .select("id")
      .single();
    if (matterA.error || !matterA.data) throw new Error(matterA.error?.message);
    matterAId = matterA.data.id as string;

    const matterB = await admin
      .from("matters")
      .insert({
        firm_id: firmBId,
        title: `Firm B confidential matter ${runId}`,
        client_name: "Client B",
        matter_type: "civil",
        status: "active",
        jurisdiction_id: NG_JURISDICTION_ID,
        state_code: "Lagos",
        side: "claimant",
        created_by: userBId,
      })
      .select("id")
      .single();
    if (matterB.error || !matterB.data) throw new Error(matterB.error?.message);
    matterBId = matterB.data.id as string;

    fileAPath = `${firmAId}/${matterAId}/document-a/secret-a.txt`;
    fileBPath = `${firmBId}/${matterBId}/document-b/secret-b.txt`;
    uploadPath = `${firmAId}/${matterAId}/document-a/uploaded-by-a.txt`;

    const documentA = await admin.from("documents").insert({
      firm_id: firmAId,
      matter_id: matterAId,
      uploaded_by: userAId,
      name: "secret-a.txt",
      storage_path: fileAPath,
      mime_type: "text/plain",
      byte_size: 20,
      doc_type: "brief",
      status: "ready",
    });
    if (documentA.error) throw new Error(documentA.error.message);

    const documentB = await admin.from("documents").insert({
      firm_id: firmBId,
      matter_id: matterBId,
      uploaded_by: userBId,
      name: "secret-b.txt",
      storage_path: fileBPath,
      mime_type: "text/plain",
      byte_size: 20,
      doc_type: "brief",
      status: "ready",
    });
    if (documentB.error) throw new Error(documentB.error.message);

    const uploadA = await admin.storage
      .from(BUCKET)
      .upload(fileAPath, Buffer.from("firm-a-privileged"), { contentType: "text/plain" });
    if (uploadA.error) throw new Error(uploadA.error.message);

    const uploadB = await admin.storage
      .from(BUCKET)
      .upload(fileBPath, Buffer.from("firm-b-privileged"), { contentType: "text/plain" });
    if (uploadB.error) throw new Error(uploadB.error.message);

    const signInA = await clientA.auth.signInWithPassword({
      email: emailA,
      password: PASSWORD,
    });
    if (signInA.error) throw new Error(signInA.error.message);

    const signInB = await clientB.auth.signInWithPassword({
      email: emailB,
      password: PASSWORD,
    });
    if (signInB.error) throw new Error(signInB.error.message);
  });

  afterAll(async () => {
    const paths = [fileAPath, fileBPath, uploadPath].filter(Boolean);
    if (paths.length > 0) {
      await admin.storage.from(BUCKET).remove(paths);
    }

    if (userAId || userBId) {
      await admin
        .from("users")
        .update({ firm_id: null })
        .in("id", [userAId, userBId].filter(Boolean));
    }
    if (firmAId || firmBId) {
      await admin.from("firms").delete().in("id", [firmAId, firmBId].filter(Boolean));
    }
    for (const id of [userAId, userBId].filter(Boolean)) {
      await admin.auth.admin.deleteUser(id);
    }
  });

  it("shows Firm A only its own matters", async () => {
    const { data, error } = await clientA.from("matters").select("id, title");
    expect(error).toBeNull();
    const ids = (data ?? []).map((row) => row.id);
    expect(ids).toContain(matterAId);
    expect(ids).not.toContain(matterBId);
  });

  it("returns zero rows when Firm A asks for Firm B's matter directly", async () => {
    const { data, error } = await clientA
      .from("matters")
      .select("id, title")
      .eq("id", matterBId);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("hides the other firm's documents and firm record", async () => {
    const documents = await clientA.from("documents").select("id, firm_id");
    expect(documents.error).toBeNull();
    expect((documents.data ?? []).every((row) => row.firm_id === firmAId)).toBe(true);

    const firm = await clientA.from("firms").select("id, name").eq("id", firmBId);
    expect(firm.error).toBeNull();
    expect(firm.data).toEqual([]);

    const members = await clientA.from("users").select("id, firm_id");
    expect(members.error).toBeNull();
    expect((members.data ?? []).every((row) => row.firm_id === firmAId)).toBe(true);
    expect((members.data ?? []).map((row) => row.id)).not.toContain(userBId);
  });

  it("blocks Firm A from reading Firm B's stored file", async () => {
    const download = await clientA.storage.from(BUCKET).download(fileBPath);
    expect(download.error).not.toBeNull();
  });

  it("allows Firm A to read its own stored file", async () => {
    const download = await clientA.storage.from(BUCKET).download(fileAPath);
    expect(download.error).toBeNull();
  });

  it("blocks Firm A from uploading into Firm B's storage folder", async () => {
    const crossUpload = await clientA.storage
      .from(BUCKET)
      .upload(`${firmBId}/${matterBId}/document-b/planted.txt`, Buffer.from("blocked"), {
        contentType: "text/plain",
      });
    expect(crossUpload.error).not.toBeNull();
  });

  it("allows Firm A to upload within its own storage folder", async () => {
    const ownUpload = await clientA.storage
      .from(BUCKET)
      .upload(uploadPath, Buffer.from("allowed"), { contentType: "text/plain" });
    expect(ownUpload.error).toBeNull();
  });
});
