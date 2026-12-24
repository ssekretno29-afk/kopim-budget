import { createClient } from '@libsql/client/web';

export default async function handler(req, res) {
  try {
    const db = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });

    const r = await db.execute('SELECT 1 as test');
    return res.status(200).json({ ok: true, test: r.rows[0] });
  } catch (e) {
    return res.status(500).json({ error: String(e), message: e.message });
  }
}
