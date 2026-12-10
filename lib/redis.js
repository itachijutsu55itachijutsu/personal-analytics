const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

module.exports = async commands => {
  const res = await fetch(url + '/pipeline', {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(commands)
  });
  if (!res.ok) throw new Error('Redis ' + res.status);
  return (await res.json()).map(r => { if (r.error) throw new Error(r.error); return r.result; });
};
