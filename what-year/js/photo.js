/* What Year Is This Room? – the photo you look around in: drag, pinch, wheel and keyboard, with a button over every
   findable thing, plus the orange date stamp. Everything on the photo is placed in fractions of its size. */
(function () {
  "use strict";
  const W = (window.WYR = window.WYR || {});
  const RATIO = 1.5, MAX = 5;
  let stage, layer, img, back, stamp, x = 0, y = 0, w = 0, fit = 0, start = 0, moved = false, touched = false;
  const pts = new Map();

  function clamp() {
    const sw = stage.clientWidth, sh = stage.clientHeight, h = w / RATIO;
    x = w <= sw ? (sw - w) / 2 : Math.min(0, Math.max(sw - w, x));
    y = h <= sh ? (sh - h) / 2 : Math.min(0, Math.max(sh - h, y));
  }
  function draw() {
    clamp();
    const sw = stage.clientWidth, sh = stage.clientHeight, h = w / RATIO;
    layer.style.width = w + "px"; layer.style.height = h + "px";
    layer.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    // The stamp stays in the corner of whatever part of the photo is showing.
    stamp.style.right = Math.max(0, sw - x - w) + "px";
    stamp.style.bottom = Math.max(0, sh - y - h) + "px";
  }
  // Whole photo when it fits well; on a narrow or very short screen it fills the space and you drag to see the rest.
  function size(keep) {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    if (!sw || !sh) return;
    const contain = Math.min(sw, sh * RATIO), cover = Math.max(sw, sh * RATIO);
    const cx = w ? (sw / 2 - x) / w : 0.5, cy = w ? (sh / 2 - y) / (w / RATIO) : 0.5;
    const zoom = keep && touched && start ? w / start : 1;
    fit = contain;
    start = contain * contain / RATIO > 0.6 * sw * sh && sh > 360 ? contain : cover;
    w = Math.max(fit, start * zoom);
    x = sw / 2 - (keep ? cx : 0.5) * w; y = sh / 2 - (keep ? cy : 0.55) * (w / RATIO);
    draw();
  }
  function zoomAt(px, py, k) {
    const nw = Math.min(start * MAX, Math.max(fit, w * k)), f = nw / w;
    x = px - (px - x) * f; y = py - (py - y) * f; w = nw; touched = true;
    draw();
  }

  const P = W.photo = {
    init: function (onTap) {
      stage = document.getElementById("stage"); layer = document.getElementById("layer"); img = document.getElementById("photo");
      back = document.getElementById("backdrop"); stamp = document.getElementById("stamp");
      const at = function (e) { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      stage.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button) return;
        if (!pts.size) moved = false;
        pts.set(e.pointerId, Object.assign(at(e), { sx: e.clientX, sy: e.clientY }));
      });
      window.addEventListener("pointermove", function (e) {
        const p = pts.get(e.pointerId); if (!p) return;
        const q = at(e);
        if (!moved && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 7) return;
        moved = touched = true;
        stage.classList.add("dragging");
        if (pts.size === 1) { x += q.x - p.x; y += q.y - p.y; draw(); }
        else {
          let o = null; pts.forEach(function (v, id) { if (id !== e.pointerId && !o) o = v; });
          const was = Math.hypot(p.x - o.x, p.y - o.y), is = Math.hypot(q.x - o.x, q.y - o.y);
          x += (q.x - p.x) / 2; y += (q.y - p.y) / 2;
          if (was > 10) zoomAt((q.x + o.x) / 2, (q.y + o.y) / 2, is / was);
        }
        p.x = q.x; p.y = q.y;
      });
      const up = function (e) { pts.delete(e.pointerId); if (!pts.size) stage.classList.remove("dragging"); };
      window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
      stage.addEventListener("wheel", function (e) { e.preventDefault(); const p = at(e); zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
      layer.addEventListener("click", function (e) {
        const b = e.target.closest(".spot");
        if (b && !(moved && e.detail)) onTap(b.dataset.id); // a drag that ends on a thing isn't a tap (keyboard clicks have detail 0)
      });
      // Tabbing to something off screen brings it into view.
      layer.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible") || document.documentElement.classList.contains("ml-nav")) P.show(e.target.dataset.id); });
      stage.addEventListener("scroll", function () { stage.scrollLeft = stage.scrollTop = 0; });
      window.addEventListener("resize", function () { size(true); });
      if (window.ResizeObserver) new ResizeObserver(function () { size(true); }).observe(stage);
    },
    pan: function (dx, dy) { x -= dx; y -= dy; touched = true; draw(); },
    // The thing nearest the middle of the view: where a keyboard or controller starts.
    middle: function () {
      const cx = stage.clientWidth / 2 - x, cy = stage.clientHeight / 2 - y;
      let best = null, d = Infinity;
      layer.querySelectorAll(".spot").forEach(function (b) {
        const q = Math.hypot(b.offsetLeft + b.offsetWidth / 2 - cx, b.offsetTop + b.offsetHeight / 2 - cy);
        if (q < d) { d = q; best = b; }
      });
      return best;
    },
    zoom: function (k) { zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, k); },
    // Open room n: picture plus one button per thing.
    open: function (n, room, names) {
      const src = "rooms/" + n + ".webp";
      stage.classList.remove("ready", "failed");
      img.onload = function () { stage.classList.add("ready"); };
      img.onerror = function () { stage.classList.add("failed"); };
      img.src = src; back.style.backgroundImage = "url(" + src + ")";
      layer.querySelectorAll(".spot").forEach(function (b) { b.remove(); });
      // Big things first, so small ones in front of them stay tappable.
      room.spots.slice().sort(function (a, b) { return b[3] * b[4] - a[3] * a[4]; }).forEach(function (s) {
        const b = document.createElement("button"), sw = Math.max(s[3], 0.045), sh = Math.max(s[4], 0.065);
        b.type = "button"; b.className = "spot"; b.dataset.id = s[0];
        b.setAttribute("aria-label", names[s[0]]);
        b.style.left = (s[1] + s[3] / 2 - sw / 2) * 100 + "%"; b.style.top = (s[2] + s[4] / 2 - sh / 2) * 100 + "%";
        b.style.width = sw * 100 + "%"; b.style.height = sh * 100 + "%";
        layer.appendChild(b);
      });
      touched = false; w = 0; size(false);
    },
    spot: function (id) { return layer.querySelector('.spot[data-id="' + id + '"]'); },
    tag: function (id, text, cls) {
      const b = P.spot(id); if (!b) return;
      let t = b.querySelector(".tag");
      if (!t) { t = document.createElement("span"); t.className = "tag"; b.appendChild(t); }
      t.textContent = text; b.classList.add(cls);
      b.classList.toggle("low", b.offsetTop < 46 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ml-zoom")) || 1));
    },
    clearClass: function (c) { layer.querySelectorAll("." + c).forEach(function (b) { b.classList.remove(c); }); },
    // Slide the photo so a thing is in view.
    show: function (id) {
      const b = P.spot(id); if (!b) return;
      const sw = stage.clientWidth, sh = stage.clientHeight, l = x + b.offsetLeft, t = y + b.offsetTop;
      if (l < 20 || l + b.offsetWidth > sw - 20) x = sw / 2 - b.offsetLeft - b.offsetWidth / 2;
      if (t < 20 || t + b.offsetHeight > sh - 20) y = sh / 2 - b.offsetTop - b.offsetHeight / 2;
      draw();
    },
    resize: function () { size(true); },
    // Seven-segment digits, like a camera's date stamp. year = null leaves it smudged.
    stamp: function (year, cls) { P.digits(stamp, year, cls); },
    digits: function (el, year, cls) {
      const SEG = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
      const SHAPE = { a: "2,0 10,0 8,2 4,2", b: "11,1 11,9 9,8 9,3", c: "11,11 11,19 9,17 9,12", d: "2,20 10,20 8,18 4,18", e: "1,11 1,19 3,17 3,12", f: "1,1 1,9 3,8 3,3", g: "2,10 4,9 8,9 10,10 8,11 4,11" };
      const t = year ? String(year).slice(2) : "88";
      el.innerHTML = '<svg viewBox="-5 -1 36 22" aria-hidden="true"><polygon points="-3,0 -1,0 -2,5 -3,5"/>' + t.split("").map(function (d, i) {
        return '<g transform="translate(' + (i * 15 + 1) + ' 0)">' + SEG[+d].split("").map(function (s) { return '<polygon points="' + SHAPE[s] + '"/>'; }).join("") + "</g>";
      }).join("") + "</svg>";
      el.className = "stamp " + (cls || (year ? "" : "smudged"));
    }
  };
})();
