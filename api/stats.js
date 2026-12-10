const redis = require('../lib/redis');
const DAY = 864e5;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.DASH_KEY;
  if (!key || req.headers['x-key'] !== encodeURIComponent(key)) return res.status(401).end();
  const now = Date.now(), to = Math.min(+req.query.to, now), from = Math.max(+req.query.from, now - 9 * DAY);
  const n = Math.min(24, Math.max(1, Math.floor(+req.query.n) || 6));
  const days = [];
  if (!req.query.lite) {
    if (!(to > from)) return res.status(400).end();
    for (let d = Math.floor(from / DAY) * DAY; d <= to; d += DAY) days.push(new Date(d).toISOString().slice(0, 10));
  }
  const [, members, ...lists] = await redis([
    ['ZREMRANGEBYSCORE', 'online', 0, now - 70000], ['ZRANGE', 'online', 0, -1],
    ...days.map(d => ['ZRANGEBYSCORE', `ev:${d}`, from, to])
  ]);
  const online = new Set(members.map(m => m.split('|')[0])).size;
  if (req.query.lite) return res.json({ online });

  const all = new Set(), buckets = Array.from({ length: n }, () => new Set()), countries = new Map(), latest = new Map();
  let views = 0;
  for (const raw of lists.flat()) {
    const e = JSON.parse(raw);
    all.add(e.id); views += e.v;
    buckets[Math.min(n - 1, Math.floor((e.t - from) / (to - from) * n))].add(e.id);
    if (!countries.has(e.c)) countries.set(e.c, new Set());
    countries.get(e.c).add(e.id);
    latest.delete(e.id); latest.set(e.id, { c: e.c, p: e.p, t: e.t });
  }
  res.json({
    online, now, views, visitors: all.size,
    buckets: buckets.map(s => s.size),
    countries: [...countries].map(([c, s]) => [c, s.size]).sort((a, b) => b[1] - a[1]),
    recent: [...latest.values()].slice(-8).reverse()
  });
};
