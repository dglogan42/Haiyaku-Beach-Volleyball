const Mini = {
  kind: null, t: 0, done: null, score: 0, extra: {},

  start(kind) {
    this.kind = kind; this.t = 0; this.done = null; this.score = 0; this.extra = {};
    if (kind === "suika") this.extra = { angle: 0, dir: 1, locked: false, hit: 0 };
    if (kind === "laps") this.extra = { next: 0.7, hits: 0, miss: 0, win: 12 };
    if (kind === "dive") this.extra = { ring: 0.5, press: -1, depth: 0 };
    if (kind === "coco") this.extra = { aim: 0, power: 0, phase: "aim", pins: [1,1,1,1,1,1] };
    if (kind === "frisbee") this.extra = { x: 200, vx: 280, catchAt: 0, caught: 0, thrown: 0 };
    if (kind === "courage") this.extra = { step: 0 };
  },

  tap() {
    const x = this.extra;
    if (this.done) return;
    if (this.kind === "suika" && !x.locked) {
      x.locked = true;
      x.hit = 1 - Math.min(1, Math.abs(x.angle) / 1.1);
      this.score = Math.round(x.hit * 100);
      this.done = this.score > 55 ? "win" : "ok";
      SFX.hit(); if (this.score > 80) SFX.cheer();
    }
    if (this.kind === "laps") {
      const d = Math.abs(this.t - x.next);
      if (d < 0.16) { x.hits++; SFX.splash(); }
      else { x.miss++; SFX.lose(); }
      x.next = this.t + 0.55 + Math.random() * 0.25;
      if (x.hits >= x.win) { this.done = "win"; this.score = 100 + x.hits * 2; SFX.cheer(); }
      if (x.miss >= 3) { this.done = "ok"; this.score = x.hits * 8; }
    }
    if (this.kind === "dive") {
      x.press = x.ring;
      const d = Math.abs(x.ring - 0.5);
      this.score = Math.round((1 - Math.min(1, d * 3)) * 100);
      this.done = this.score > 60 ? "win" : "ok";
      SFX.splash();
    }
    if (this.kind === "coco") {
      if (x.phase === "aim") { x.phase = "power"; x.power = 0; }
      else if (x.phase === "power") {
        x.phase = "roll";
        const acc = 1 - Math.min(1, Math.abs(x.aim) / 1.2);
        const pwr = 0.45 + x.power * 0.55;
        const knock = Math.round(acc * pwr * 6);
        for (let i = 0; i < 6; i++) if (i < knock) x.pins[i] = 0;
        this.score = knock * 16;
        this.done = knock >= 4 ? "win" : "ok";
        SFX.hit();
      }
    }
    if (this.kind === "frisbee") {
      if (Math.abs(x.x - 800) < 90) { x.caught++; this.score += 25; SFX.cheer(); }
      else SFX.lose();
      x.thrown++;
      x.x = Math.random() < 0.5 ? 80 : 1520;
      x.vx = x.x < 800 ? 340 + Math.random() * 80 : -340 - Math.random() * 80;
      if (x.thrown >= 6) this.done = x.caught >= 3 ? "win" : "ok";
    }
  },

  update(dt) {
    if (!this.kind || this.done) return;
    this.t += dt;
    const x = this.extra;
    if (this.kind === "suika" && !x.locked) {
      x.angle += x.dir * dt * 2.4;
      if (x.angle > 1.05 || x.angle < -1.05) x.dir *= -1;
    }
    if (this.kind === "dive" && x.press < 0) {
      x.ring = 0.5 + Math.sin(this.t * 3.2) * 0.42;
    }
    if (this.kind === "coco") {
      if (x.phase === "aim") x.aim = Math.sin(this.t * 2.6);
      if (x.phase === "power") x.power = (Math.sin(this.t * 4) + 1) / 2;
    }
    if (this.kind === "frisbee") {
      x.x += x.vx * dt;
      if (x.x < 40 || x.x > 1560) { x.vx *= -1; x.x = Math.max(40, Math.min(1560, x.x)); }
    }
  },

  draw(c) {
    const x = this.extra;
    c.save();
    c.fillStyle = "rgba(7,20,30,.35)";
    c.fillRect(0, 0, 1600, 900);
    c.fillStyle = "#f2c14e";
    c.font = "900 36px Trebuchet MS,sans-serif";
    c.textAlign = "center";
    const titles = {
      suika: "SUIKAWARI", laps: "POOL LAPS", dive: "CLIFF DIVE",
      coco: "COCONUT BOWLING", frisbee: "FRISBEE",
    };
    c.fillText(titles[this.kind] || "", 800, 80);
    c.fillStyle = "#f4f0e4";
    c.font = "16px Trebuchet MS,sans-serif";
    if (this.kind === "suika") {
      c.fillText("Tap when the bat is straight down. Classic beach-episode pride.", 800, 120);
      c.save(); c.translate(800, 520);
      c.fillStyle = "#3a8f3a";
      c.beginPath(); c.ellipse(0, 80, 70, 50, 0, 0, 7); c.fill();
      c.fillStyle = "#d94f5c";
      c.beginPath(); c.ellipse(0, 80, 54, 36, 0, 0, 7); c.fill();
      c.rotate(x.angle);
      c.strokeStyle = "#c47a32"; c.lineWidth = 14;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -220); c.stroke();
      c.restore();
      if (x.locked) { c.fillStyle = "#f2c14e"; c.font = "900 48px Trebuchet MS,sans-serif"; c.fillText(this.score + "!", 800, 200); }
    }
    if (this.kind === "laps") {
      c.fillText("Tap on the flash — twelve clean strokes.", 800, 120);
      const ready = Math.abs(this.t - x.next) < 0.16;
      c.fillStyle = ready ? "#7af0d8" : "rgba(255,255,255,.15)";
      c.beginPath(); c.arc(800, 480, ready ? 90 : 60, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.font = "900 28px Trebuchet MS,sans-serif";
      c.fillText(x.hits + " / " + x.win, 800, 488);
    }
    if (this.kind === "dive") {
      c.fillText("Tap when the ring is centered.", 800, 120);
      c.strokeStyle = "#7af0d8"; c.lineWidth = 10;
      c.beginPath(); c.arc(800, 480, 40 + x.ring * 180, 0, 7); c.stroke();
      c.strokeStyle = "#f2c14e"; c.lineWidth = 3;
      c.beginPath(); c.arc(800, 480, 130, 0, 7); c.stroke();
    }
    if (this.kind === "coco") {
      c.fillText(x.phase === "aim" ? "Tap to lock aim" : x.phase === "power" ? "Tap to set power" : "Pins down!", 800, 120);
      c.fillStyle = "#c47a32";
      x.pins.forEach((on, i) => {
        if (!on) return;
        const px = 620 + (i % 3) * 80, py = 360 + Math.floor(i / 3) * 90;
        c.beginPath(); c.arc(px, py, 22, 0, 7); c.fill();
      });
      c.fillStyle = "#f4d35e";
      c.fillRect(760 + x.aim * 180, 700, 80, 18);
      c.fillStyle = "#ff6b4a";
      c.fillRect(500, 820, 600 * (x.phase === "power" ? x.power : 0.15), 16);
    }
    if (this.kind === "frisbee") {
      c.fillText("Tap when the disc crosses the middle. " + x.caught + " catches", 800, 120);
      c.fillStyle = "rgba(255,255,255,.2)";
      c.fillRect(760, 200, 80, 500);
      c.fillStyle = "#ff8a62";
      c.beginPath(); c.ellipse(x.x, 420, 28, 10, 0, 0, 7); c.fill();
    }
    c.restore();
  },
};
