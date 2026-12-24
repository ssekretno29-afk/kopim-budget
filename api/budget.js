import { createClient } from '@libsql/client/web';
import { validate } from '@tma.js/init-data';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function auth(req) {
  const initData = req.headers['x-init-data'];
  if (!initData) throw new Error('no initData');
  const parsed = validate(initData, process.env.TELEGRAM_BOT_TOKEN);
  return parsed.user.id;
}

export default async function handler(req, res) {
  let userId;
  try {
    userId = await auth(req);
  } catch (e) {
    return res.status(401).json({ error: e.message });
  }

  if (req.method === 'GET') {
    const r = await db.execute({
      sql: `SELECT b.* FROM budgets b
            JOIN members m ON m.budget_id = b.id
            WHERE m.user_id = ? LIMIT 1`,
      args: [userId],
    });
    return res.status(200).json({ budget: r.rows[0] || null });
  }

  if (req.method === 'POST') {
    const { title, categories } = req.body;
    const id = 'b_' + Math.random().toString(36).slice(2, 10);
    const now = new Date();
    await db.execute({
      sql: `INSERT INTO budgets (id, title, owner_id, month, year, categories)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, title, userId, now.getMonth(), now.getFullYear(), JSON.stringify(categories)],
    });
    await db.execute({
      sql: `INSERT INTO members (budget_id, user_id, role) VALUES (?, ?, 'owner')`,
      args: [id, userId],
    });
    return res.status(200).json({ id });
  }

  res.status(405).json({ error: 'method not allowed' });
}
