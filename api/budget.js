export default function handler(req, res) {
  res.status(200).json({
    url: process.env.TURSO_DATABASE_URL ? 'есть' : 'нет',
    token: process.env.TURSO_AUTH_TOKEN ? 'есть' : 'нет',
  });
}
