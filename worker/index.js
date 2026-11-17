/* Sentinel Verse site Worker: serves dist/ as static assets and relays Hollowroot party rooms.

   /party/<room>  WebSocket. One Durable Object per room relays each player's presence to the others.
   Anything else  falls through to the static site (the assets binding).

   The game's party code (src/55_party.js) was written for the Claude artifact `room`. site/play/party-net.js
   gives it the same interface over this socket, so the game itself does not change.

   Protocol (JSON text frames)
     client → server  {t:'p', s:<seq>, p:<full presence object>}
     server → client  {t:'hello', id, peers:[{id, p}]}   on connect
                      {t:'join', id} / {t:'leave', id}
                      {t:'p', id, p}                     another player's presence
                      {t:'ack', s} / {t:'nack', s, code, message}
                      {t:'err', code, message}           then the socket closes
   Limits match the artifact room so behaviour is identical: 4 KiB of presence, 1 KiB per string, 8 levels deep. */

const MAX_PEERS = 8;          // the game uses 4; spare room for other tabs and reconnects
const MAX_FRAME = 8192;       // bytes per incoming message
const ROOM_RE = /^\/party\/([A-Za-z0-9_-]{1,64})$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(ROOM_RE);
    if (!m) return env.ASSETS.fetch(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    // Only pages served from this site may open rooms.
    const origin = req.headers.get('Origin');
    if (origin && new URL(origin).host !== url.host) return new Response('Forbidden', { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};

const enc = new TextEncoder();
const bytes = s => enc.encode(s).length;

function checkPresence(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return 'presence must be an object';
  let bad = '';
  const walk = (v, d, k) => {
    if (bad) return;
    if (d > 8) bad = 'too deep at ' + k;
    else if (typeof v === 'string' && bytes(v) > 1024) bad = 'string over 1 KiB at ' + k;
    else if (v && typeof v === 'object') for (const kk in v) walk(v[kk], d + 1, k + '.' + kk);
  };
  walk(p, 1, '');
  if (!bad && bytes(JSON.stringify(p)) > 4096) bad = 'presence over 4 KiB';
  return bad;
}

/* Uses the hibernation API, so an idle room costs nothing. Presence is kept in memory; if the object is evicted
   while idle, every client re-sends its full presence every few seconds, which rebuilds it. */
export class Room {
  constructor(state) {
    this.state = state;
    this.pres = new Map();
  }

  idOf(ws) {
    try { return (ws.deserializeAttachment() || {}).id || null; } catch { return null; }
  }

  others(except) {
    return this.state.getWebSockets().filter(ws => ws !== except);
  }

  send(ws, msg) {
    try { ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg)); } catch {}
  }

  async fetch() {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const open = this.state.getWebSockets();
    this.state.acceptWebSocket(server);
    if (open.length >= MAX_PEERS) {
      this.send(server, { t: 'err', code: 'limit_reached', message: 'This party room is full.' });
      server.close(1008, 'room full');
      return new Response(null, { status: 101, webSocket: client });
    }
    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    server.serializeAttachment({ id });
    const peers = open.map(ws => this.idOf(ws)).filter(Boolean).map(pid => ({ id: pid, p: this.pres.get(pid) || {} }));
    this.send(server, { t: 'hello', id, peers });
    const j = JSON.stringify({ t: 'join', id });
    for (const ws of open) this.send(ws, j);
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, data) {
    const id = this.idOf(ws);
    if (!id || typeof data !== 'string') return;
    if (bytes(data) > MAX_FRAME) return this.send(ws, { t: 'nack', s: null, code: 'invalid_argument', message: 'message too large' });
    let msg;
    try { msg = JSON.parse(data); } catch { return; }
    if (msg.t !== 'p') return;
    const bad = checkPresence(msg.p);
    if (bad) return this.send(ws, { t: 'nack', s: msg.s, code: 'invalid_argument', message: bad });
    this.pres.set(id, msg.p);
    const out = JSON.stringify({ t: 'p', id, p: msg.p });
    for (const o of this.others(ws)) this.send(o, out);
    this.send(ws, { t: 'ack', s: msg.s });
  }

  gone(ws) {
    const id = this.idOf(ws);
    if (!id) return;
    this.pres.delete(id);
    const out = JSON.stringify({ t: 'leave', id });
    for (const o of this.others(ws)) this.send(o, out);
  }

  webSocketClose(ws, code) {
    this.gone(ws);
    try { ws.close(code === 1005 ? 1000 : code, 'bye'); } catch {}
  }

  webSocketError(ws) {
    this.gone(ws);
  }
}
