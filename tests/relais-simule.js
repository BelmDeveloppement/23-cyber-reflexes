// © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.
// Relais simulé (protocole cpro-relay /ps) pour les tests du jeu 23.
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 8787 });
const rooms = {}; const log = [];
wss.on('connection', (ws, req) => {
  const room = new URL(req.url, 'http://x').searchParams.get('room'); const R = rooms[room] = rooms[room] || { id: 0, store: {}, subs: {} };
  ws.on('message', (raw) => {
    const s = raw.toString(); if (s === 'ping') return ws.send('pong');
    let o; try { o = JSON.parse(s); } catch (e) { return; }
    if (o.a === 'sub') { (R.subs[o.t] = R.subs[o.t] || new Set()).add(ws); (R.store[o.t] || []).filter(m => m.id > (o.since || 0)).forEach(m => ws.send(JSON.stringify(m))); }
    if (o.a === 'pub') { const m = { a: 'msg', t: o.t, id: ++R.id, m: o.m, ts: Date.now() }; log.push({ room, t: o.t, m: o.m });
      const keepLast = /[hs]$/.test(o.t); R.store[o.t] = keepLast ? [m] : (R.store[o.t] || []).concat([m]);
      const subs = [...(R.subs[o.t] || [])]; subs.forEach(c => { try { c.send(JSON.stringify(m)); } catch (e) {} }); ws.send(JSON.stringify({ a: 'ack', u: o.u, n: subs.length })); }
  });
  ws.on('close', () => Object.values(R.subs).forEach(set => set.delete(ws)));
});
require('http').createServer((q, r) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(log)); }).listen(8788);
console.log('relais simulé prêt');
