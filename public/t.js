(() => {
  const url = new URL('api/c', document.currentScript.src).href;
  const tab = Math.random().toString(36).slice(2, 10);
  const send = e => navigator.sendBeacon(url, JSON.stringify({ e, tab, p: location.pathname }));
  send('view');
  setInterval(() => document.hidden || send('ping'), 30000);
  document.addEventListener('visibilitychange', () => send(document.hidden ? 'leave' : 'ping'));
  addEventListener('pagehide', () => send('leave'));
})();
