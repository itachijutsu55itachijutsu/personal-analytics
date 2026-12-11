const crypto = require('crypto');
const redis = require('../lib/redis');

module.exports = async (req, res) => {
  try {
    const h = req.headers, ua = h['user-agent'] || '';
    const sites = (process.env.SITE || '')
  .split(',')
  .map(s => {
    try {
      return new URL(s.trim()).origin.toLowerCase();
    } catch {
      return '';
    }
  })
  .filter(Boolean);

const allowed = !sites.length || sites.includes((h.origin || '').toLowerCase());
    if (req.method !== 'POST' || !allowed || !ua || /bot|crawl|spider|headless|preview/i.test(ua)) return res.status(204).end();
    const { e, tab, p } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!['view', 'ping', 'leave'].includes(e) || typeof tab !== 'string' || typeof p !== 'string') return res.status(204).end();

    const t = Date.now(), day = new Date(t).toISOString().slice(0, 10), ip = h['x-real-ip'] || '';
    const hash = s => crypto.createHmac('sha256', process.env.DASH_KEY).update(s).digest('hex').slice(0, 12);
    const id = hash(day + ip + ua), member = `${id}|${tab.slice(0, 12)}`, page = p.slice(0, 120);
    const limit = `rl:${hash(ip)}:${Math.floor(t / 60000)}`;
    const [count] = await redis([['INCR', limit], ['EXPIRE', limit, 60]]);
    if (count > 200) return res.status(204).end();
    if (e === 'leave') await redis([['ZREM', 'online', member]]);
    else {
      const [, fresh] = await redis([['ZADD', 'online', t, member], ['SET', `s:${id}:${page}`, 1, 'EX', 55, 'NX']]);
      if (e === 'view' || fresh) {
        const c = h['x-vercel-ip-country'];
        const ev = { t, id, c: /^[A-Z]{2}$/.test(c) ? c : 'XX', p: page, v: e === 'view' ? 1 : 0 };
        await redis([['ZADD', `ev:${day}`, t, JSON.stringify(ev)], ['EXPIRE', `ev:${day}`, 9 * 86400]]);
      }
    }
  } catch (err) { console.error(err.message); }
  res.status(204).end();
};
