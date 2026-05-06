export async function onRequestGet({ env, request }) {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get("q")?.trim() || "";
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const sort = url.searchParams.get("sort") === "recent" ? "last_hated_at" : "hate_count";
    const limit = 15;
    const offset = (page - 1) * limit;

    let dataQuery, countQuery, dataBindings, countBindings;

    if (q) {
      dataQuery = `SELECT id, url, hate_count, created_at, last_hated_at FROM websites WHERE url LIKE ? ORDER BY ${sort} DESC LIMIT ? OFFSET ?`;
      countQuery = `SELECT COUNT(*) as total FROM websites WHERE url LIKE ?`;
      dataBindings = [`%${q}%`, limit, offset];
      countBindings = [`%${q}%`];
    } else {
      dataQuery = `SELECT id, url, hate_count, created_at, last_hated_at FROM websites ORDER BY ${sort} DESC LIMIT ? OFFSET ?`;
      countQuery = `SELECT COUNT(*) as total FROM websites`;
      dataBindings = [limit, offset];
      countBindings = [];
    }

    const [{ results: websites }, { results: countResult }] = await Promise.all([
      env.my_db_name.prepare(dataQuery).bind(...dataBindings).all(),
      env.my_db_name.prepare(countQuery).bind(...countBindings).all(),
    ]);

    return Response.json({ websites, total: countResult[0].total, page, limit });
  } catch {
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
