export async function onRequestGet({ env, request }) {
  try {
    const url = new URL(request.url);
    const websiteId = parseInt(url.searchParams.get("website_id"));
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = 20;
    const offset = (page - 1) * limit;

    if (!websiteId) {
      return Response.json({ error: "website_id is required" }, { status: 400 });
    }

    const [{ results: websiteRows }, { results: comments }, { results: countResult }] = await Promise.all([
      env.my_db_name.prepare("SELECT id, url, hate_count FROM websites WHERE id = ?").bind(websiteId).all(),
      env.my_db_name.prepare(
        "SELECT id, reason, created_at FROM hates WHERE website_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?"
      ).bind(websiteId, limit, offset).all(),
      env.my_db_name.prepare("SELECT COUNT(*) as total FROM hates WHERE website_id = ?").bind(websiteId).all(),
    ]);

    if (!websiteRows[0]) {
      return Response.json({ error: "Website not found" }, { status: 404 });
    }

    return Response.json({
      website: websiteRows[0],
      comments,
      total: countResult[0].total,
      page,
      limit,
    });
  } catch {
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
