(function boot() {
  E.canvas = document.getElementById("game");
  E.ctx = E.canvas.getContext("2d");
  E.overlay = document.getElementById("overlay");
  E.hud = document.getElementById("hud");
  E.toastEl = document.getElementById("toast");
  setupInput();
  loadSave();

  const assets = [
    ["title", "assets/img/bg_title.jpg"],
    ["hub", "assets/img/bg_hub.jpg"],
    ["court", "assets/img/bg_court.jpg"],
    ["tiki", "assets/img/bg_tiki.jpg"],
    ["pool", "assets/img/bg_pool.jpg"],
    ["beach", "assets/img/bg_beach.jpg"],
    ["shop", "assets/img/bg_shop.jpg"],
    ["bungalow", "assets/img/bg_bungalow.jpg"],
    ["hana", "assets/img/port_hana.jpg"],
    ["kai", "assets/img/port_kai.jpg"],
    ["luna", "assets/img/port_luna.jpg"],
    ["rio", "assets/img/port_rio.jpg"],
    ["niko", "assets/img/port_niko.jpg"],
    ["aya", "assets/img/port_aya.jpg"],
    ["tikiP", "assets/img/port_tiki.jpg"],
  ];

  E.ctx.fillStyle = "#07141e";
  E.ctx.fillRect(0, 0, 1600, 900);
  E.ctx.fillStyle = "#f2c14e";
  E.ctx.font = "900 64px Trebuchet MS,sans-serif";
  E.ctx.textAlign = "center";
  E.ctx.fillText("HAIYAKU!", 800, 430);
  E.ctx.fillStyle = "#f4f0e4";
  E.ctx.font = "20px Trebuchet MS,sans-serif";
  E.ctx.fillText("loading the ferry…", 800, 480);

  preload(assets).then(() => {
    go("title");
    requestAnimationFrame(loop);
  });
})();
