export const runtime = "nodejs";

export async function POST() {
  // The queue adapter targets this authenticated worker boundary. Add provider
  // signature verification and concrete job dispatchers before enabling QStash.
  return Response.json({ error: "Job dispatcher is not enabled" }, { status: 501 });
}
