function visitor() {
  const s = E.save;
  const pool = others(s).map((c) => c.id);
  const slot = s.slot;
  const pick = pool[(s.day + slot + s.cupWins) % pool.length];
  return CHARS[pick];
}

function finishActivity(opts) {
  const o = opts || {};
  if (o.stam) E.save.stam = Math.max(0, Math.min(E.save.maxStam, E.save.stam + o.stam));
  if (o.bond && o.who) addBond(o.who, o.bond);
  if (o.stat) addStat(o.stat, o.n || 1);
  if (o.shells) earn(o.shells);
  if (o.slot !== false) spendSlot();
  persist();
}

function lineOf(ch, key) {
  const arr = (ch.lines && ch.lines[key]) || ch.lines.greet;
  return arr[(Math.random() * arr.length) | 0];
}

E.scenes.title = {
  enter() {
    SFX.setTheme("title");
    E.overlay.innerHTML = `
      <div class="title-wrap">
        <div class="logo">HAI<span>YAKU</span>!</div>
        <div class="tag">One week on the sand. Learn every skill. Fly.</div>
        <div class="row">
          <button class="btn" data-act="new">New Camp</button>
          <button class="btn teal" data-act="cont">Continue</button>
        </div>
        <p class="fine">An original beach-camp volleyball game. Anime summer episode energy. Not affiliated with any manga.</p>
      </div>`;
    bindClicks(E.overlay, {
      new: () => go("newgame"),
      cont: () => {
        loadSave();
        if (!E.save.flags.intro) go("newgame");
        else go("hub");
      },
    });
  },
  draw(c) { drawCover(img("title")); },
};

E.scenes.newgame = {
  enter() {
    SFX.setTheme("title");
    E.save = defaultSave();
    this.pick = "haya";
    this.partner = "luna";
    this.render();
  },
  render() {
    const cards = charList().map((c) => `
      <button class="char-card ${c.id === this.pick ? "sel" : ""}" data-act="me" data-id="${c.id}">
        <img src="${c.portrait}" alt="">
        <div class="meta"><h3>${c.name}</h3><p>${c.role} · ${c.nick}</p></div>
      </button>`).join("");
    E.overlay.innerHTML = `
      <div class="grid">
        <div class="panel" style="width:min(1100px,94vw);max-height:92vh;overflow:auto">
          <h2 class="scene-title">Who walks off the ferry?</h2>
          <p class="fine">Then pick the partner who tosses to you. Beach is 2v2 — you cover the whole sky.</p>
          <div class="card-grid">${cards}</div>
          <div class="row" style="margin-top:12px;align-items:center">
            <span class="chip">Partner</span>
            ${charList().filter((c) => c.id !== this.pick).map((c) =>
              `<button class="btn sm ${c.id === this.partner ? "gold" : "ghost"}" data-act="pa" data-id="${c.id}">${c.name.split(" ")[0]}</button>`
            ).join("")}
            <button class="btn" data-act="go">Arrive</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      me: (b) => {
        this.pick = b.dataset.id;
        if (this.partner === this.pick) this.partner = others({ me: this.pick })[0].id;
        this.render();
      },
      pa: (b) => { this.partner = b.dataset.id; this.render(); },
      go: () => {
        E.save.me = this.pick;
        E.save.partner = this.partner;
        E.save.bond[this.partner] = Math.max(E.save.bond[this.partner] || 0, 12);
        E.save.flags.intro = true;
        persist();
        go("intro");
      },
    });
  },
  draw(c) { drawCover(img("hub"), 0, 0, "rgba(7,20,30,.45)"); },
};

E.scenes.intro = {
  enter() {
    SFX.setTheme("title");
    const me = CHARS[E.save.me], pa = CHARS[E.save.partner];
    E.overlay.innerHTML = `
      <div class="dlg panel">
        <img src="${COACH.portrait}" alt="">
        <div class="body">
          <h4>Coach Tiki — Kaimana Training Isle</h4>
          <p>Hayaku! You made the last ferry. This week is a beach-episode and a training camp, and I will not hear complaints about either. Tiki bar is open. Pool is mandatory. Court never sleeps.</p>
          <p>${me.name}, you cover the whole court here. ${pa.name} is your first partner. Don't waste the toss.</p>
          <div class="choices">
            <button class="btn" data-act="ok">We're here!</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, { ok: () => go("hub") });
  },
  draw(c) { drawCover(img("title"), 0, 0, "rgba(10,20,40,.25)"); },
};

E.scenes.hub = {
  enter() {
    SFX.setTheme("title");
    if (E.save.day >= 8 && !E.save.flags.ending) { go("ending"); return; }
    if (E.save.slot === 2 && E.save.day === 6 && !E.save.flags.fireworks) {
      // fireworks available as extra button
    }
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div class="hotspots">
        <div class="spot" style="left:18%;top:32%"><button class="btn sm gold" data-act="tiki">Tiki Bar</button></div>
        <div class="spot" style="left:22%;top:64%"><button class="btn sm" data-act="shop">Boutique</button></div>
        <div class="spot" style="left:45%;top:48%"><button class="btn sm teal" data-act="court">Sand Court</button></div>
        <div class="spot" style="left:56%;top:24%"><button class="btn sm gold" data-act="cup">Beach Cup</button></div>
        <div class="spot" style="left:80%;top:36%"><button class="btn sm teal" data-act="pool">Infinity Pool</button></div>
        <div class="spot" style="left:64%;top:66%"><button class="btn sm ghost" data-act="room">Bungalow</button></div>
        <div class="spot" style="left:36%;top:84%"><button class="btn sm" data-act="beach">Beach Games</button></div>
      </div>
      <div class="bar bot">
        <button class="btn sm ghost" data-act="title">Title</button>
        <span class="fine">Classic summer-episode camp. Every stop is training.</span>
        ${E.save.day === 6 && E.save.slot === 2 ? `<button class="btn sm gold" data-act="fw">Fireworks</button>` : ""}
      </div>`;
    bindClicks(E.overlay, {
      tiki: () => go("tiki"),
      shop: () => go("shop"),
      court: () => go("matchpick", { cup: false }),
      cup: () => go("matchpick", { cup: true }),
      pool: () => go("pool"),
      room: () => go("bungalow"),
      beach: () => go("beach"),
      title: () => { persist(); go("title"); },
      fw: () => go("fireworks"),
    });
  },
  draw(c) { drawCover(img("hub"), 0, 0, timeTint()); },
};

E.scenes.matchpick = {
  enter(data) {
    this.cup = !!(data && data.cup);
    const list = MATCHES.filter((m) => !!m.cup === this.cup);
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div class="grid">
        <div class="panel" style="width:min(640px,92vw)">
          <h2 class="scene-title">${this.cup ? "Beach Cup" : "Open Court"}</h2>
          <p class="fine">2v2. Three touches. Look at your setter. A HAIYAKU quick fires when sync is high.</p>
          ${list.map((m) => `<div class="shop-item">
            <div><b>${m.name}</b><div class="fine">First to ${m.score} · ${m.stam} stamina · ${m.purse} shells</div></div>
            <button class="btn sm teal" data-act="play" data-id="${m.id}">Play</button>
          </div>`).join("")}
          <div class="row" style="margin-top:12px"><button class="btn ghost sm" data-act="back">Back</button></div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      back: () => go("hub"),
      play: (b) => {
        const m = MATCHES.find((x) => x.id === b.dataset.id);
        if (E.save.stam < m.stam) { toast("Too cooked. Rest or swim."); return; }
        if (m.id === "final" && E.save.cupWins < 2) { toast("Win two Cup heats first."); return; }
        go("volley", { match: m });
      },
    });
  },
  draw(c) { drawCover(img("court"), 0, 0, "rgba(7,20,30,.4)"); },
};

E.scenes.volley = {
  enter(data) {
    SFX.setTheme("match");
    this.match = data.match;
    Volley.start({ score: this.match.score, diff: this.match.diff });
    E.hud.innerHTML = `
      <div class="scorebug">
        <span class="n me" id="scMe">0</span>
        <span>first to ${this.match.score}</span>
        <span class="n them" id="scThem">0</span>
      </div>`;
    E.overlay.innerHTML = `
      <div class="pad"><div class="knob"></div></div>
      <div class="act">
        <button class="btn teal big" data-act="jump">JUMP</button>
        <button class="btn big" data-act="hit">HIT</button>
      </div>
      <div class="bar bot">
        <button class="btn sm ghost" data-act="auto">Assist ON</button>
        <span class="chip" id="syncChip">SYNC 20</span>
        <button class="btn sm ghost" data-act="quit">Forfeit</button>
      </div>`;
    attachPad(E.overlay);
    bindClicks(E.overlay, {
      jump: () => Volley.jump(),
      hit: () => Volley.hit(),
      auto: (b) => { b.textContent = Volley.toggleAuto() ? "Assist ON" : "Assist OFF"; },
      quit: () => { E.save.stam = Math.max(0, E.save.stam - 6); persist(); go("hub"); },
    });
    this.ended = false;
  },
  update(dt) {
    Volley.update(dt);
    const s = Volley.score();
    const a = document.getElementById("scMe");
    const b = document.getElementById("scThem");
    const c = document.getElementById("syncChip");
    if (a) a.textContent = s.me;
    if (b) b.textContent = s.them;
    if (c) c.innerHTML = s.specialReady ? "<b>HAIYAKU READY</b>" : "SYNC " + Math.round(s.sync);
    const r = Volley.result();
    if (r && !this.ended) {
      this.ended = true;
      const won = r === "win";
      E.save.matches++;
      if (won) {
        E.save.wins++;
        earn(this.match.purse);
        addBond(E.save.partner, 8);
        addStat("spike", 1);
        if (this.match.cup) E.save.cupWins++;
        toast(CHARS[E.save.me].lines.win[0] + "  +" + this.match.purse + " shells");
      } else {
        earn(Math.round(this.match.purse * 0.25));
        addBond(E.save.partner, 3);
        toast(CHARS[E.save.me].lines.lose[0]);
      }
      E.save.stam = Math.max(0, E.save.stam - this.match.stam);
      spendSlot();
      setTimeout(() => go("matchend", { won, match: this.match, foes: s.foes }), 700);
    }
  },
  draw(c) { Volley.draw(c); },
};

E.scenes.matchend = {
  enter(d) {
    SFX.setTheme("title");
    const me = CHARS[E.save.me], pa = CHARS[E.save.partner];
    E.overlay.innerHTML = `
      <div class="dlg panel">
        <img src="${me.portrait}" alt="">
        <div class="body">
          <h4>${d.won ? "Set won" : "Set lost"} — ${d.match.name}</h4>
          <p>${d.won ? lineOf(me, "win") : lineOf(me, "lose")} ${pa.name} nods. "${lineOf(pa, d.won ? "win" : "lose")}"</p>
          <div class="choices">
            <button class="btn" data-act="hub">Island</button>
            <button class="btn teal" data-act="again">Rematch</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      hub: () => go("hub"),
      again: () => go("matchpick", { cup: d.match.cup }),
    });
  },
  draw(c) { drawCover(img("court"), 0, 0, "rgba(7,20,30,.35)"); },
};

E.scenes.tiki = {
  enter() {
    SFX.setTheme("night");
    this.who = visitor();
    this.talk = 0;
    this.render();
  },
  render() {
    const w = this.who;
    const lines = [
      lineOf(w, E.save.slot === 2 ? "night" : "greet"),
      "Coach Tiki leans on the bar. \"" + COACH.lines[E.save.day % COACH.lines.length] + "\"",
      w.bio,
    ];
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div class="dlg panel">
        <img src="${w.portrait}" alt="">
        <div class="body">
          <h4>${w.name} · ${bondWord(E.save.bond[w.id] || 0)}</h4>
          <p>${lines[this.talk] || lines[0]}</p>
          <div class="choices">
            ${DRINKS.map((d) => `<button class="btn sm ${d.id === "water" ? "ghost" : "gold"}" data-act="drink" data-id="${d.id}">${d.name} ${d.cost ? "· " + d.cost : ""}</button>`).join("")}
            <button class="btn sm teal" data-act="chat">Talk</button>
            <button class="btn sm ghost" data-act="back">Leave</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      back: () => go("hub"),
      chat: () => {
        this.talk = (this.talk + 1) % 3;
        addBond(w.id, 3);
        persist();
        this.render();
      },
      drink: (b) => {
        const d = DRINKS.find((x) => x.id === b.dataset.id);
        if (!pay(d.cost)) return;
        if (d.buff) E.save.buff = { ...(E.save.buff || {}), ...d.buff };
        finishActivity({ stam: d.stam || 0, bond: d.bond || 6, who: w.id, slot: true });
        toast(d.talk);
        go("hub");
      },
    });
  },
  draw(c) { drawCover(img("tiki"), 0, 0, timeTint()); },
};

E.scenes.pool = {
  enter() {
    SFX.setTheme("title");
    const w = visitor();
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div class="grid" style="align-items:end;justify-content:start;padding:4%">
        <div class="panel" style="max-width:520px">
          <h2 class="scene-title">Infinity Pool</h2>
          <p>${w.name} is on a lounge chair. "${lineOf(w, "beach")}"</p>
          <div class="row">
            <button class="btn teal" data-act="laps">Lap set</button>
            <button class="btn" data-act="dive">Dive rings</button>
            <button class="btn gold" data-act="lounge">Lounge talk</button>
            <button class="btn ghost" data-act="back">Back</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      back: () => go("hub"),
      lounge: () => {
        finishActivity({ stam: 8, bond: 7, who: w.id, stat: "stam", n: 1 });
        toast("The sun does half the coaching.");
        go("hub");
      },
      laps: () => go("mini", { kind: "laps", who: w.id, stat: "stam", stam: -6, shells: 20 }),
      dive: () => go("mini", { kind: "dive", who: w.id, stat: "jump", stam: -4, shells: 18 }),
    });
  },
  draw(c) { drawCover(img("pool"), 0, 0, timeTint()); },
};

E.scenes.beach = {
  enter() {
    SFX.setTheme("title");
    const w = visitor();
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div class="grid" style="align-items:end;justify-content:start;padding:4%">
        <div class="panel" style="max-width:560px">
          <h2 class="scene-title">Beach Episode Hour</h2>
          <p>Umbrellas, a watermelon, a crooked coconut alley. ${w.name} is already arguing about rules.</p>
          <div class="row">
            <button class="btn gold" data-act="suika">Suikawari</button>
            <button class="btn" data-act="coco">Coconut bowl</button>
            <button class="btn teal" data-act="fris">Frisbee</button>
            <button class="btn ghost" data-act="run">Sunrise run</button>
            <button class="btn ghost" data-act="back">Back</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      back: () => go("hub"),
      suika: () => go("mini", { kind: "suika", who: w.id, stat: "spike", stam: 2, shells: 16 }),
      coco: () => go("mini", { kind: "coco", who: w.id, stat: "set", stam: -4, shells: 18 }),
      fris: () => go("mini", { kind: "frisbee", who: w.id, stat: "receive", stam: -5, shells: 18 }),
      run: () => {
        finishActivity({ stam: -8, bond: 5, who: w.id, stat: "speed", n: 2 });
        toast("Feet in wet sand. Coach would call it plyometrics.");
        go("hub");
      },
    });
  },
  draw(c) { drawCover(img("beach"), 0, 0, timeTint()); },
};

E.scenes.shop = {
  enter() {
    SFX.setTheme("title");
    this.render();
  },
  render() {
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div class="grid" style="align-items:end">
        <div class="panel" style="width:min(620px,92vw)">
          <h2 class="scene-title">Isle Boutique</h2>
          <p class="fine">The swimsuit episode is canon. Stats included.</p>
          <div class="shop-list">
            ${OUTFITS.map((o) => {
              const own = E.save.outfits.includes(o.id);
              const on = E.save.worn === o.id;
              return `<div class="shop-item">
                <div><b>${o.name}</b> ${on ? "· wearing" : ""}
                  <div class="fine">${o.blurb}</div>
                  <div class="statpills">${Object.entries(o.bonus).map(([k, v]) => `<span class="pill">+${v} ${k}</span>`).join("")}</div>
                </div>
                ${on ? `<span class="chip">On</span>` : own
                  ? `<button class="btn sm teal" data-act="wear" data-id="${o.id}">Wear</button>`
                  : `<button class="btn sm gold" data-act="buy" data-id="${o.id}">${o.cost} 🐚</button>`}
              </div>`;
            }).join("")}
          </div>
          <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="back">Back</button></div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      back: () => go("hub"),
      wear: (b) => { E.save.worn = b.dataset.id; persist(); toast("Changed."); this.render(); },
      buy: (b) => {
        const o = OUTFITS.find((x) => x.id === b.dataset.id);
        if (o.id === "gold" && E.save.cupWins < 3 && E.save.shells < o.cost) {
          toast("Win the Cup — or bring a lot of shells.");
        }
        if (!pay(o.cost)) return;
        E.save.outfits.push(o.id);
        E.save.worn = o.id;
        persist(); SFX.coin(); toast("New colors.");
        this.render();
      },
    });
  },
  draw(c) { drawCover(img("shop"), 0, 0, timeTint()); },
};

E.scenes.bungalow = {
  enter() {
    SFX.setTheme(E.save.slot === 2 ? "night" : "title");
    const me = CHARS[E.save.me];
    const pa = CHARS[E.save.partner];
    const bonds = others(E.save).map((c) =>
      `<div class="fine">${c.name} · ${bondWord(E.save.bond[c.id] || 0)} (${E.save.bond[c.id] || 0})</div>`
    ).join("");
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div class="grid" style="align-items:end;justify-content:start;padding:4%">
        <div class="panel" style="max-width:520px">
          <h2 class="scene-title">Bungalow</h2>
          <p>${me.name} drops a volleyball on the chair. Partner: <b>${pa.name}</b>.</p>
          ${bonds}
          <div class="row" style="margin-top:10px">
            <button class="btn teal" data-act="rest">Rest (skip slot)</button>
            <button class="btn" data-act="swap">Swap partner</button>
            <button class="btn ghost" data-act="save">Save</button>
            <button class="btn ghost" data-act="back">Island</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      back: () => go("hub"),
      save: () => { persist(); toast("Camp saved."); },
      rest: () => { finishActivity({ stam: 28, slot: true }); toast("Mosquito net. Reset."); go("hub"); },
      swap: () => go("newpartner"),
    });
  },
  draw(c) { drawCover(img("bungalow"), 0, 0, timeTint()); },
};

E.scenes.newpartner = {
  enter() {
    E.overlay.innerHTML = `
      <div class="grid">
        <div class="panel" style="width:min(700px,94vw)">
          <h2 class="scene-title">Who tosses tomorrow?</h2>
          <div class="row">
            ${others(E.save).map((c) =>
              `<button class="btn ${c.id === E.save.partner ? "gold" : "teal"}" data-act="p" data-id="${c.id}">${c.name}<br><span class="fine">${c.role}</span></button>`
            ).join("")}
          </div>
          <div style="margin-top:12px"><button class="btn ghost sm" data-act="back">Back</button></div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      back: () => go("bungalow"),
      p: (b) => { E.save.partner = b.dataset.id; persist(); toast("New pair."); go("bungalow"); },
    });
  },
  draw(c) { drawCover(img("bungalow"), 0, 0, "rgba(7,20,30,.4)"); },
};

E.scenes.mini = {
  enter(d) {
    this.d = d;
    Mini.start(d.kind);
    E.hud.innerHTML = hudTop();
    E.overlay.innerHTML = `
      <div style="position:absolute;inset:0" data-act="tap"></div>
      <div class="bar bot">
        <button class="btn" data-act="tap">TAP</button>
        <button class="btn ghost sm" data-act="skip">Skip</button>
      </div>`;
    bindClicks(E.overlay, {
      tap: () => Mini.tap(),
      skip: () => go("hub"),
    });
    this.closed = false;
  },
  update(dt) {
    Mini.update(dt);
    if (Mini.done && !this.closed) {
      this.closed = true;
      const win = Mini.done === "win";
      finishActivity({
        stam: this.d.stam || 0,
        bond: win ? 8 : 4,
        who: this.d.who,
        stat: this.d.stat,
        n: win ? 2 : 1,
        shells: win ? this.d.shells : Math.round((this.d.shells || 0) * 0.4),
      });
      toast(win ? "Clean. Coach pretends not to clap." : "Sloppy. Still counts as reps.");
      setTimeout(() => go("hub"), 900);
    }
  },
  draw(c) {
    const bg = this.d.kind === "laps" || this.d.kind === "dive" ? "pool" : "beach";
    drawCover(img(bg), 0, 0, timeTint());
    Mini.draw(c);
  },
};

E.scenes.fireworks = {
  enter() {
    SFX.setTheme("night");
    E.save.flags.fireworks = true;
    const pa = CHARS[E.save.partner];
    finishActivity({ bond: 12, who: pa.id, stam: 6, slot: true });
    E.overlay.innerHTML = `
      <div class="dlg panel">
        <img src="${pa.portrait}" alt="">
        <div class="body">
          <h4>Night 6 — Fireworks</h4>
          <p>The island does the whole cliché on purpose. ${pa.name} doesn't look at the sky. "Tomorrow is the Cup. Today we remember why we ran to the ferry."</p>
          <p>${lineOf(pa, "night")}</p>
          <div class="choices"><button class="btn gold" data-act="ok">Don't waste the toss.</button></div>
        </div>
      </div>`;
    bindClicks(E.overlay, { ok: () => go("hub") });
  },
  draw(c) {
    drawCover(img("title"), 0, 0, "rgba(20,0,40,.35)");
    c.fillStyle = "#f2c14e";
    for (let i = 0; i < 18; i++) {
      const a = E.t * 0.7 + i;
      c.globalAlpha = 0.35 + Math.sin(a * 3) * 0.25;
      c.beginPath();
      c.arc(200 + (i * 73) % 1400, 120 + (i * 37) % 280, 3 + (i % 4), 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  },
};

E.scenes.ending = {
  enter() {
    SFX.setTheme("title");
    E.save.flags.ending = true;
    persist();
    const me = CHARS[E.save.me], pa = CHARS[E.save.partner];
    const champ = E.save.cupWins >= 3;
    E.overlay.innerHTML = `
      <div class="grid">
        <div class="panel" style="max-width:640px">
          <h2 class="scene-title">${champ ? "The island remembers your jump." : "The ferry doesn't wait."}</h2>
          <p>Seven days. ${E.save.wins} wins. Partner: ${pa.name}. ${me.name} looks back at the sand court like it still has one more rally in it.</p>
          <p>${champ ? "You take the Beach Cup banner and a sunburn. Coach Tiki pours water. \"That's the real secret technique.\"" : "You didn't lift the Cup. You learned the whole court. That's the point of coming."}</p>
          <div class="row">
            <button class="btn" data-act="more">Endless summer</button>
            <button class="btn ghost" data-act="title">Title</button>
          </div>
        </div>
      </div>`;
    bindClicks(E.overlay, {
      more: () => { E.save.day = 8; persist(); go("hub"); },
      title: () => go("title"),
    });
  },
  draw(c) { drawCover(img("title"), 0, 0, "rgba(7,20,30,.3)"); },
};
