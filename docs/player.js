// Synced video groups: every clip in a group starts together, and the group loops
// together once its longest clip ends. Groups play only while on screen.
(function () {
  const OPTS = [["continue", "Continue"], ["legs", "Freeze legs"], ["slow", "Slow"], ["stop", "Stop"]];

  function tile(dir, key, name, outcome) {
    const bad = outcome && outcome.bad;
    const t = document.createElement("div");
    t.className = "tile " + (outcome ? (bad ? "bad" : "good") : "");
    t.innerHTML =
      `<video muted playsinline preload="metadata" src="videos/${dir}/${key}.mp4"></video>` +
      `<div class="label"><span class="opt">${name}</span>` +
      (outcome ? `<span class="chip ${bad ? "bad" : "good"}">${bad ? "✗ " : "✓ "}${outcome.text}</span>` : "") +
      `</div>`;
    return t;
  }

  function fill(grid, ex) {
    for (const [key, name] of OPTS) {
      if (ex.outcomes[key] !== undefined) grid.appendChild(tile(ex.dir, key, name, ex.outcomes[key]));
    }
  }

  // Teaser
  const teaser = window.EXAMPLES.find((e) => e.dir === "teaser");
  fill(document.getElementById("teaser-grid"), teaser);

  // Example rows
  const list = document.getElementById("examples-list");
  for (const ex of window.EXAMPLES.filter((e) => e.dir !== "teaser")) {
    const wrap = document.createElement("div");
    wrap.className = "example vgroup";
    wrap.dataset.group = ex.dir;
    wrap.innerHTML =
      `<div class="meta"><h3>${ex.title}</h3><span class="src">${ex.src}</span></div>` +
      `<div class="vgrid four"></div>` +
      `<div class="vcontrols"><button class="replay" data-group="${ex.dir}">Replay</button></div>` +
      `<p class="what">${ex.what}</p>`;
    fill(wrap.querySelector(".vgrid"), ex);
    list.appendChild(wrap);
  }

  function videos(group) {
    return Array.from(document.querySelectorAll(`.vgroup[data-group="${group}"] video`));
  }
  function restart(group) {
    const vs = videos(group);
    vs.forEach((v) => { v.currentTime = 0; });
    vs.forEach((v) => { const p = v.play(); if (p) p.catch(() => {}); });
  }
  const groups = Array.from(document.querySelectorAll(".vgroup"));
  for (const g of groups) {
    const name = g.dataset.group;
    let ended = 0;
    videos(name).forEach((v) => {
      v.addEventListener("ended", () => {
        ended += 1;
        if (ended >= videos(name).length) { ended = 0; setTimeout(() => restart(name), 400); }
      });
    });
  }
  document.querySelectorAll(".replay").forEach((b) => b.addEventListener("click", () => restart(b.dataset.group)));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const name = e.target.dataset.group;
      if (e.isIntersecting) restart(name);
      else videos(name).forEach((v) => v.pause());
    }
  }, { threshold: 0.35 });
  groups.forEach((g) => io.observe(g));
})();
