// One 2x2 video per example (continue | freeze legs / slow | stop), so the four futures
// are decoded as a single stream and stay in sync. The browser loops it natively;
// we only pause videos that are off screen.
(function () {
  const OPTS = [["continue", "Continue"], ["legs", "Freeze legs"], ["slow", "Slow"], ["stop", "Stop"]];

  function quad(ex) {
    const box = document.createElement("div");
    box.className = "quad";
    box.innerHTML =
      `<video autoplay loop muted playsinline preload="auto" poster="videos/${ex.dir}.jpg?v=202610230151" src="videos/${ex.dir}.mp4?v=202610230151"></video>`;
    (ex.opts || OPTS).forEach(([key, name], i) => {
      const o = ex.outcomes[key];
      if (!o) return;
      const l = document.createElement("div");
      l.className = `qlabel q${i}`;
      l.innerHTML = `<span class="opt">${name}</span>` +
        `<span class="chip ${o.bad ? "bad" : o.late ? "late" : "good"}">${o.bad ? "✗ " : o.late ? "◔ " : "✓ "}${o.text}</span>`;
      box.appendChild(l);
    });
    return box;
  }

  const teaser = window.EXAMPLES.find((e) => e.dir === "teaser");
  const tg = document.getElementById("teaser-grid");
  if (teaser && tg) tg.appendChild(quad(teaser));

  const speed = window.EXAMPLES.find((e) => e.dir === "speed");
  const sg = document.getElementById("speed-grid");
  if (speed && sg) sg.appendChild(quad(speed));

  const list = document.getElementById("examples-list");
  for (const ex of window.EXAMPLES.filter((e) => e.dir !== "teaser" && e.dir !== "speed")) {
    const wrap = document.createElement("div");
    wrap.className = "example";
    wrap.innerHTML = `<div class="meta"><h3>${ex.title}</h3><span class="src">${ex.src}</span></div>`;
    wrap.appendChild(quad(ex));
    const p = document.createElement("p");
    p.className = "what";
    p.textContent = ex.what;
    wrap.appendChild(p);
    list.appendChild(wrap);
  }

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { const p = e.target.play(); if (p) p.catch(() => {}); }
      else e.target.pause();
    }
  }, { threshold: 0.1 });
  document.querySelectorAll(".quad video, video.observe").forEach((v) => io.observe(v));
})();
