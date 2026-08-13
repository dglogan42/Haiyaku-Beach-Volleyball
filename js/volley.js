/* 2v2 arcade beach volleyball — receive / set / spike, partner chemistry. */
const Volley = (() => {
  const GROUND = 780, NET_X = 800, NET_TOP = 455, NET_BOT = 780;
  const LEFT = [150, 780], RIGHT = [820, 1450];

  let ball, players, score, target, serving, contacts, lastSide, freeze, flash;
  let msg = "", msgT = 0, shake = 0, over = null, auto = true, rally = 0;
  let sync = 0, specialReady = false, cfg, meId, partnerId, serveWait = 0;

  function spawnPlayer(i, id, side) {
    const st = liveStats(id, E.save);
    const back = side === 0 ? 260 : 1340;
    const front = side === 0 ? 620 : 980;
    const x = (i % 2 === 0) ? back : front;
    return {
      i, id, side, st,
      x, y: GROUND, vx: 0, vy: 0,
      jump: false, cd: 0, face: side === 0 ? 1 : -1,
      color: CHARS[id].color, hair: CHARS[id].hair, skin: CHARS[id].skin,
      name: CHARS[id].name.split(" ")[0],
    };
  }

  function resetBall(side) {
    const x = side === 0 ? 280 : 1320;
    ball = { x, y: 520, vx: 0, vy: 0, live: false, rot: 0, hold: side };
    serving = side;
    contacts = 0;
    lastSide = side;
    serveWait = side === 1 ? 0.65 : 0;
  }

  function serve() {
    if (ball.live) return;
    const p = players[ball.hold === 0 ? 0 : 2];
    ball.live = true;
    ball.x = p.x + p.face * 20;
    ball.y = p.y - 110;
    const dir = p.side === 0 ? 1 : -1;
    ball.vx = dir * (320 + p.st.spike * 1.4);
    ball.vy = -520 - p.st.jump * 1.2;
    ball.hold = -1;
    contacts = 1;
    lastSide = p.side;
    SFX.hit();
  }

  function landPoint(forSide) {
    if (over) return;
    if (forSide === 0) score.me++; else score.them++;
    SFX.whistle();
    freeze = 0.85;
    rally = 0;
    sync = Math.max(0, sync - 8);
    if (score.me >= target && score.me - score.them >= 2) {
      over = "win"; SFX.cheer();
    } else if (score.them >= target && score.them - score.me >= 2) {
      over = "lose"; SFX.lose();
    } else {
      msg = forSide === 0 ? "POINT!" : "THEY SCORE";
      msgT = 0.8;
      resetBall(forSide === 0 ? 0 : 1);
    }
  }

  function hit(p) {
    if (!ball.live || p.cd > 0) return;
    const dx = ball.x - p.x, dy = ball.y - (p.y - 90);
    const reach = 78 + p.st.receive * 0.15;
    if (Math.hypot(dx, dy) > reach) return;
    if (lastSide !== p.side) contacts = 0;
    if (contacts >= 3) return;
    contacts++;
    lastSide = p.side;
    p.cd = 0.22;
    rally++;
    if (p.side === 0) sync = Math.min(100, sync + (p.i === 0 ? 8 : 10));
    if (sync >= 80) specialReady = true;

    const dir = p.side === 0 ? 1 : -1;
    const high = ball.y < p.y - 150;
    const nearNet = Math.abs(p.x - NET_X) < 160;
    const jumping = p.jump && p.vy < 80;
    let kind = "bump";
    if (jumping && high && nearNet) kind = specialReady && p.i === 0 ? "haiyaku" : "spike";
    else if (contacts === 2 || (high && !nearNet)) kind = "set";
    else if (jumping && nearNet) kind = "block";

    if (kind === "bump") {
      ball.vx = dir * (180 + p.st.receive * 1.1) + (Math.random() - 0.5) * 40;
      ball.vy = -560 - p.st.set * 1.4;
      SFX.hit();
    } else if (kind === "set") {
      const mate = players.find((q) => q.side === p.side && q !== p);
      const tx = mate ? mate.x : p.x + dir * 180;
      ball.vx = (tx - ball.x) * 1.35;
      ball.vy = -640 - p.st.set * 2.2;
      SFX.hit();
    } else if (kind === "block") {
      ball.vx = -Math.sign(ball.vx || dir) * (280 + p.st.block);
      ball.vy = -220;
      SFX.hit();
    } else if (kind === "spike") {
      ball.vx = dir * (520 + p.st.spike * 3.2);
      ball.vy = 80 + (1 - p.st.spike / 120) * 140;
      shake = 10; SFX.spike(); SFX.haptic();
    } else if (kind === "haiyaku") {
      ball.vx = dir * (680 + p.st.spike * 3.6 + p.st.jump);
      ball.vy = 40;
      specialReady = false; sync = 20;
      shake = 16; flash = 0.18;
      msg = "HAIYAKU!!"; msgT = 0.7;
      SFX.spike(); SFX.cheer(); SFX.haptic();
    }
    ball.x += dir * 8;
  }

  function think(p, dt) {
    if (p.i === 0) return;
    const mine = (ball.x < NET_X) === (p.side === 0);
    const home = p.i % 2 === 0
      ? (p.side === 0 ? 300 : 1300)
      : (p.side === 0 ? 600 : 1000);
    let tx = home;
    if (ball.live && mine) {
      const t = Math.max(0.05, (-ball.vy + Math.sqrt(Math.max(0, ball.vy * ball.vy + 2 * 1600 * (GROUND - 40 - ball.y)))) / 1600);
      tx = ball.x + ball.vx * Math.min(t, 0.7);
    } else if (ball.live && !mine && p.i % 2 === 1) {
      tx = p.side === 0 ? 640 : 960;
    }
    const zone = p.side === 0 ? LEFT : RIGHT;
    tx = Math.max(zone[0], Math.min(zone[1], tx));
    const skill = (p.st.speed + p.st.receive) / 200 * (cfg.diff || 1);
    const spd = 220 + skill * 180;
    p.vx = Math.max(-spd, Math.min(spd, (tx - p.x) * 4));
    if (ball.live && mine && Math.abs(ball.x - p.x) < 90 && ball.y < p.y - 120 && !p.jump) {
      if (Math.random() < 0.035 + skill * 0.04) { p.vy = -720 - p.st.jump * 2; p.jump = true; }
    }
    if (ball.live && Math.hypot(ball.x - p.x, ball.y - (p.y - 90)) < 70 + skill * 20) hit(p);
  }

  function start(opts) {
    cfg = opts;
    meId = E.save.me;
    partnerId = E.save.partner;
    const foes = opts.foes || pickFoes();
    players = [
      spawnPlayer(0, meId, 0),
      spawnPlayer(1, partnerId, 0),
      spawnPlayer(2, foes[0], 1),
      spawnPlayer(3, foes[1], 1),
    ];
    score = { me: 0, them: 0 };
    target = opts.score || 7;
    over = null; freeze = 0; flash = 0; sync = 20; specialReady = false; rally = 0;
    resetBall(0);
    msg = "TAP HIT TO SERVE"; msgT = 2;
    auto = true;
  }

  function pickFoes() {
    const pool = charList().map((c) => c.id).filter((id) => id !== meId && id !== partnerId);
    while (pool.length < 2) pool.push("rio");
    return [pool[0], pool[1]];
  }

  function update(dt) {
    if (over) return;
    if (freeze > 0) { freeze -= dt; return; }
    if (!ball.live && serving === 1) {
      serveWait -= dt;
      if (serveWait <= 0) serve();
    }
    if (flash > 0) flash -= dt;
    if (msgT > 0) msgT -= dt;
    if (shake > 0) shake *= 0.86;

    const p = players[0];
    const a = axis();
    const zone = LEFT;
    const spd = 260 + p.st.speed * 1.6;
    if (auto && ball.live && ball.x < NET_X) {
      const want = ball.x;
      p.vx = Math.max(-spd, Math.min(spd, (want - p.x) * 5 + a.x * spd * 0.55));
    } else {
      p.vx = a.x * spd;
    }
    if ((pressed("jump") || E._jump) && !p.jump) {
      p.vy = -760 - p.st.jump * 2.4; p.jump = true; E._jump = false;
    }
    if ((pressed("hit") || E._hit)) {
      if (!ball.live) serve(); else hit(p);
      E._hit = false;
    }

    for (const q of players) {
      think(q, dt);
      q.vy += 1600 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const z = q.side === 0 ? LEFT : RIGHT;
      q.x = Math.max(z[0], Math.min(z[1], q.x));
      if (q.y >= GROUND) { q.y = GROUND; q.vy = 0; q.jump = false; }
      q.cd = Math.max(0, q.cd - dt);
      q.face = q.side === 0 ? 1 : -1;
    }

    if (ball.live) {
      ball.vy += 1600 * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.rot += dt * 8;
      if (ball.x > NET_X - 10 && ball.x < NET_X + 10 && ball.y > NET_TOP && ball.y < NET_BOT) {
        ball.vx *= -0.35;
        ball.x += ball.x < NET_X ? -8 : 8;
        ball.vy *= 0.7;
      }
      if (ball.y >= GROUND - 16) {
        const side = ball.x < NET_X ? 1 : 0;
        landPoint(side);
      }
      if (ball.x < 40 || ball.x > 1560) {
        landPoint(ball.x < 800 ? 1 : 0);
      }
    }
  }

  function drawBody(c, p) {
    const k = 1 + Math.sin(E.t * 8 + p.i) * (p.jump ? 0 : 0.02);
    c.save();
    c.translate(p.x, p.y);
    c.scale(p.face, 1);
    // shadow
    c.fillStyle = "rgba(0,0,0,.25)";
    c.beginPath(); c.ellipse(0, 6, 28, 8, 0, 0, 7); c.fill();
    // legs
    c.fillStyle = p.skin;
    c.fillRect(-14, -38, 10, 38 * k);
    c.fillRect(4, -38, 10, 36 * k);
    // torso
    c.fillStyle = p.color;
    c.beginPath();
    if (c.roundRect) c.roundRect(-18, -108, 36, 74, 10);
    else { c.rect(-18, -108, 36, 74); }
    c.fill();
    // head
    c.fillStyle = p.skin;
    c.beginPath(); c.arc(0, -128, 18, 0, 7); c.fill();
    c.fillStyle = p.hair;
    c.beginPath(); c.ellipse(0, -138, 18, 14, 0, 3.2, 6.5); c.fill();
    c.restore();
    c.fillStyle = "#fff";
    c.font = "700 12px Trebuchet MS,sans-serif";
    c.textAlign = "center";
    c.fillText(p.name, p.x, p.y + 22);
  }

  function draw(c) {
    const sx = (Math.random() - 0.5) * shake;
    const sy = (Math.random() - 0.5) * shake;
    c.save();
    c.translate(sx, sy);
    drawCover(img("court"), 0, 0, "rgba(0,20,40,0.12)");
    // net
    c.strokeStyle = "rgba(255,255,255,.85)";
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(NET_X, NET_TOP); c.lineTo(NET_X, NET_BOT); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.35)";
    c.lineWidth = 1;
    for (let y = NET_TOP; y < NET_BOT; y += 18) {
      c.beginPath(); c.moveTo(NET_X - 22, y); c.lineTo(NET_X + 22, y); c.stroke();
    }
    const ordered = [...players].sort((a, b) => a.y - b.y);
    for (const p of ordered) drawBody(c, p);
    // ball
    const bx = ball.live ? ball.x : players[ball.hold === 0 ? 0 : 2].x + 24;
    const by = ball.live ? ball.y : players[ball.hold === 0 ? 0 : 2].y - 130;
    c.save();
    c.translate(bx, by);
    c.rotate(ball.rot);
    c.fillStyle = "#f4d35e";
    c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, 16, 0, 7); c.stroke();
    c.strokeStyle = "#e07a2f"; c.lineWidth = 2;
    c.beginPath(); c.arc(-2, 0, 10, 1, 4); c.stroke();
    c.restore();
    if (flash > 0) {
      c.fillStyle = `rgba(255,230,120,${flash})`;
      c.fillRect(0, 0, 1600, 900);
    }
    c.restore();

    if (msgT > 0) {
      c.fillStyle = "rgba(0,0,0,.35)";
      c.fillRect(500, 140, 600, 70);
      c.fillStyle = "#f2c14e";
      c.font = "900 40px Trebuchet MS,sans-serif";
      c.textAlign = "center";
      c.fillText(msg, 800, 188);
    }
  }

  return {
    start, update, draw,
    jump() { E._jump = true; },
    hit() { E._hit = true; },
    toggleAuto() { auto = !auto; return auto; },
    result() { return over; },
    score() { return { ...score, target, sync, specialReady, foes: [players[2].id, players[3].id] }; },
  };
})();
