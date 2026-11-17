/* Party rooms for the website build of Hollowroot (/play/ on the public site).
   The game's party code (src/55_party.js) expects the Claude artifact runtime: claude.use('room') → lobby,
   lobby.join(name) → room with presence(patch), onPeers(fn), peers() and leave(). Off that host there is no
   such runtime, so this gives the game the same interface over a WebSocket to the site's relay
   (worker/index.js, a Durable Object per room). deploy/site.py loads it before the game; the game is unchanged.
   On the Claude host, or in the mp_test harness, window.claude already exists and this does nothing. */
(function () {
  if (window.claude) return;
  const HEARTBEAT = 3000;      // re-send full presence so a room that slept can rebuild it
  const MIN_GAP = 80;          // coalesce presence patches to at most ~12 sends a second

  function join(name) {
    return new Promise((resolve, reject) => {
      const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/party/' + encodeURIComponent(name);
      let ws, myId = null, closed = false, ready = false, tries = 0;
      let mine = {}, seq = 0, sendT = null, lastSend = 0;
      let pending = [];                                    // [res, rej] waiting for the next send
      const others = new Map(), subs = new Set(), inflight = new Map();   // seq -> [[res, rej], …]
      let notifyQ = false;

      const list = () => [{ peer: myId, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: mine, updatedAt: Date.now() }]
        .concat([...others].map(([id, o]) => ({ peer: id, isMe: false, sameTab: false, kind: 'viewer', guest: false, presence: o.p, updatedAt: o.t })));
      const notify = () => {
        if (notifyQ) return; notifyQ = true;
        setTimeout(() => { notifyQ = false; const peers = list(); subs.forEach(f => { try { f({ peers, joined: [], left: [], updated: [] }); } catch (e) { console.error(e); } }); }, 0);
      };
      const flush = () => {
        sendT = null;
        if (!ws || ws.readyState !== 1) return;
        lastSend = Date.now();
        const s = ++seq;
        inflight.set(s, pending); pending = [];
        ws.send(JSON.stringify({ t: 'p', s, p: mine }));
        setTimeout(() => settle(s), 5000);                 // never leave the game waiting on a lost ack
      };
      const queue = () => { if (!sendT) sendT = setTimeout(flush, Math.max(0, MIN_GAP - (Date.now() - lastSend))); };
      const settle = (s, err) => {
        const cbs = inflight.get(s); if (!cbs) return; inflight.delete(s);
        for (const [res, rej] of cbs) err ? rej(err) : res();
      };

      const room = {
        presence(patch) {
          return new Promise((res, rej) => {
            for (const k in patch) { if (patch[k] === null) delete mine[k]; else mine[k] = patch[k]; }
            pending.push([res, rej]);                        // settled by the ack for the send that carries this patch
            notify(); queue();
          });
        },
        onPeers(fn) { subs.add(fn); notify(); return () => subs.delete(fn); },
        peers: list,
        leave() { closed = true; clearInterval(hb); try { ws && ws.close(1000, 'leave'); } catch (e) {} return Promise.resolve(); },
        emit() { return Promise.resolve(); },
        on() { return () => {}; },
      };
      const hb = setInterval(() => { if (ready && Object.keys(mine).length) queue(); }, HEARTBEAT);

      function connect() {
        ws = new WebSocket(url);
        const timer = setTimeout(() => { if (!ready) { try { ws.close(); } catch (e) {} fail({ code: 'unavailable', message: 'no answer from the party server' }); } }, 8000);
        ws.onmessage = ev => {
          let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
          if (m.t === 'hello') {
            clearTimeout(timer); myId = m.id; others.clear();
            for (const p of m.peers) others.set(p.id, { p: p.p || {}, t: Date.now() });
            tries = 0;
            if (!ready) { ready = true; resolve(room); }
            if (Object.keys(mine).length) queue();
            notify();
          } else if (m.t === 'join') { others.set(m.id, { p: {}, t: Date.now() }); notify(); if (Object.keys(mine).length) queue(); }
          else if (m.t === 'leave') { others.delete(m.id); notify(); }
          else if (m.t === 'p') { others.set(m.id, { p: m.p || {}, t: Date.now() }); notify(); }
          else if (m.t === 'ack') settle(m.s);
          else if (m.t === 'nack') { if (m.s != null) settle(m.s, { code: m.code, message: m.message }); }
          else if (m.t === 'err') { clearTimeout(timer); closed = !ready; fail({ code: m.code, message: m.message }); }
        };
        ws.onclose = () => {
          clearTimeout(timer);
          if (!ready) return fail({ code: 'unavailable', message: 'could not connect' });
          if (closed) return;
          others.clear(); notify();
          for (const s of [...inflight.keys()]) settle(s);
          setTimeout(connect, Math.min(8000, 500 * 2 ** tries++));   // reconnect with backoff
        };
      }
      function fail(e) { if (!ready) { closed = true; clearInterval(hb); reject(e); } }
      connect();
    });
  }

  window.claude = { use: async n => (n === 'room' ? { join } : null) };
})();
