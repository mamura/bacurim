export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(
    { status: "ok", version: process.env.RELEASE_VERSION ?? "development" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
