function normalizeUrl(input) {
  return input.trim().toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    let { website_url, reason } = body;

    if (!website_url || !reason) {
      return Response.json({ error: "website_url and reason are required" }, { status: 400 });
    }

    website_url = normalizeUrl(website_url);

    if (!website_url || website_url.length > 500 || reason.length > 2000) {
      return Response.json({ error: "Invalid input" }, { status: 400 });
    }

    const now = new Date().toISOString();

    await env.my_db_name.prepare(`
      INSERT INTO websites (url, hate_count, last_hated_at)
      VALUES (?, 1, ?)
      ON CONFLICT(url) DO UPDATE SET
        hate_count = hate_count + 1,
        last_hated_at = ?
    `).bind(website_url, now, now).run();

    const { results } = await env.my_db_name.prepare(
      "SELECT id FROM websites WHERE url = ?"
    ).bind(website_url).all();

    await env.my_db_name.prepare(
      "INSERT INTO hates (website_id, reason) VALUES (?, ?)"
    ).bind(results[0].id, reason).run();

    return Response.json({ success: true, website_id: results[0].id }, { status: 201 });
  } catch {
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
