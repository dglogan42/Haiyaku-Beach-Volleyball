const E = {
  canvas: null, ctx: null, w: 1600, h: 900,
  imgs: {}, scene: null, scenes: {},
  save: defaultSave(),
  t: 0, last: 0,
  keys: {}, pad: { x: 0, y: 0, on: false },
  overlay: null, hud: null, toastEl: null,
  android: /android=1/.test(location.search) || !!window.HayakuNative,
};

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) E.save = { ...defaultSave(), ...JSON.parse(raw) };
  } catch (e) { E.save = defaultSave(); }
}
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(E.save)); } catch (e) {}
}
function wipeSave() {
  localStorage.removeItem(SAVE_KEY);
  E.save = defaultSave();
}

function toast(msg) {
  E.toastEl.textContent = msg;
  E.toastEl.className = "toast show";
  clearTimeout(E._tt);
  E._tt = setTimeout(() => { E.toastEl.className = "toast"; }, 1600);
}

function img(k) { return E.imgs[k]; }

function drawCover(im, ox = 0, oy = 0, tint) {
  const c = E.ctx, W = E.w, H = E.h;
  if (!im) { c.fillStyle = "#123"; c.fillRect(0, 0, W, H); return; }
  const s = Math.max(W / im.width, H / im.height);
  const dw = im.width * s, dh = im.height * s;
  c.drawImage(im, (W - dw) / 2 + ox, (H - dh) / 2 + oy, dw, dh);
  if (tint) { c.fillStyle = tint; c.fillRect(0, 0, W, H); }
}

function timeTint() {
  const sl = E.save.slot;
  if (sl === 0) return "rgba(255,210,120,0.08)";
  if (sl === 1) return "rgba(40,80,140,0.04)";
  return "rgba(40,10,70,0.28)";
}

function spendSlot() {
  E.save.slot += 1;
  if (E.save.slot > 2) {
    E.save.slot = 0;
    E.save.day += 1;
    E.save.stam = Math.min(E.save.maxStam, E.save.stam + 35);
    E.save.buff = null;
    toast("A new morning on the island.");
  }
  persist();
}

function addBond(id, n) {
  if (!id || id === E.save.me) return;
  E.save.bond[id] = Math.min(100, (E.save.bond[id] || 0) + n);
}
function addStat(k, n) {
  E.save.statsPlus[k] = (E.save.statsPlus[k] || 0) + n;
}
function pay(n) {
  if (E.save.shells < n) { toast("Not enough shells."); return false; }
  E.save.shells -= n; persist(); return true;
}
function earn(n) { E.save.shells += n; persist(); }

function go(name, data) {
  window.go = go;
  if (E.scene && E.scene.leave) E.scene.leave();
  E.hud.innerHTML = "";
  E.overlay.innerHTML = "";
  E.scene = E.scenes[name];
  E.sceneData = data || {};
  if (E.scene && E.scene.enter) E.scene.enter(E.sceneData);
}

function hudTop() {
  const s = E.save;
  const me = CHARS[s.me];
  return `<div class="bar top">
    <span class="chip">Day ${s.day} · ${TIMES[s.slot]}</span>
    <span class="chip">🐚 <b>${s.shells}</b></span>
    <span class="chip">ST <b>${Math.round(s.stam)}</b></span>
    <span class="chip">${me ? me.name : ""} · ${CHARS[s.partner] ? CHARS[s.partner].name : ""}</span>
  </div>`;
}

function el(html) {
  const d = document.createElement("div");
  d.innerHTML = html.trim();
  return d.firstElementChild;
}

function bindClicks(root, map) {
  root.querySelectorAll("[data-act]").forEach((b) => {
    b.addEventListener("pointerup", (e) => {
      e.preventDefault();
      SFX.ui();
      const fn = map[b.getAttribute("data-act")];
      if (fn) fn(b);
    });
  });
}

function preload(list) {
  return Promise.all(list.map(([k, src]) => new Promise((res) => {
    const i = new Image();
    i.onload = () => { E.imgs[k] = i; res(); };
    i.onerror = () => res();
    i.src = src;
  })));
}

function loop(now) {
  const dt = Math.min(0.05, (now - E.last) / 1000 || 0.016);
  E.last = now;
  E.t += dt;
  SFX.pulse(dt);
  if (E.scene && E.scene.update) E.scene.update(dt);
  if (E.scene && E.scene.draw) E.scene.draw(E.ctx);
  requestAnimationFrame(loop);
}

function setupInput() {
  window.addEventListener("keydown", (e) => {
    E.keys[e.key.toLowerCase()] = true;
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) e.preventDefault();
  });
  window.addEventListener("keyup", (e) => { E.keys[e.key.toLowerCase()] = false; });
  window.addEventListener("pointerdown", () => SFX.start(), { once: true });
}

function axis() {
  let x = 0, y = 0;
  if (E.keys.a || E.keys.arrowleft) x -= 1;
  if (E.keys.d || E.keys.arrowright) x += 1;
  if (E.keys.w || E.keys.arrowup) y -= 1;
  if (E.keys.s || E.keys.arrowdown) y += 1;
  if (E.pad.on) { x = E.pad.x; y = E.pad.y; }
  const m = Math.hypot(x, y) || 1;
  return { x: x / m, y: y / m };
}

function pressed(name) {
  if (name === "hit") return !!(E.keys.j || E.keys[" "] || E.keys.enter);
  if (name === "jump") return !!(E.keys.k || E.keys.shift);
  return false;
}

function attachPad(root) {
  const pad = root.querySelector(".pad");
  if (!pad) return;
  const knob = pad.querySelector(".knob");
  const set = (cx, cy) => {
    const r = pad.getBoundingClientRect();
    const px = cx - (r.left + r.width / 2);
    const py = cy - (r.top + r.height / 2);
    const m = Math.min(1, Math.hypot(px, py) / (r.width * 0.38));
    const a = Math.atan2(py, px);
    E.pad.on = true;
    E.pad.x = Math.cos(a) * m;
    E.pad.y = Math.sin(a) * m;
    knob.style.left = 43 + E.pad.x * 40 + "px";
    knob.style.top = 43 + E.pad.y * 40 + "px";
  };
  const end = () => { E.pad.on = false; E.pad.x = 0; E.pad.y = 0; knob.style.left = "43px"; knob.style.top = "43px"; };
  pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture(e.pointerId); set(e.clientX, e.clientY); });
  pad.addEventListener("pointermove", (e) => { if (E.pad.on) set(e.clientX, e.clientY); });
  pad.addEventListener("pointerup", end);
  pad.addEventListener("pointercancel", end);
}

window.saveGame = persist;
