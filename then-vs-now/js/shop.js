/* Then vs Now – the round's world: a 90s corner shop, drawn in code on a canvas behind the round's HTML.
   The HTML lays out the product, the shelf ticket and the buttons; this file measures them and draws the shop around
   them (pegboard, strip light, gondola shelving restocked each round, lino floor), plus the pricing gun.
   Pixel art only: every shape is a whole number of art pixels (`s` screen pixels each). Needs daily.js + sprites.js. */
(function () {
  "use strict";
  const T = (window.TVN = window.TVN || {});

  // The shop's own palette (the play area's world; the studio palette stays on the frame).
  const C = {
    wall: "#BFD6BE", hole: "#9AB89E", wallLit: "#CFE2CC",
    housing: "#7F868C", tube: "#FFFCE6", tubeOff: "#B9BBA9", cap: "#55595E",
    plankTop: "#E6E3DA", face: "#7D8C99", faceHi: "#A3B0BA", faceLo: "#4F5A63",
    post: "#6E7880", postHi: "#9AA4AB", slot: "#3E464C",
    ticket: "#F7F3E6", ink: "#2A2622",
    plinth: "#3E464C", tileA: "#E8DDBF", tileB: "#C9B791",
    shadow: "rgba(42,38,34,.22)"
  };
  const PACK = ["#C8463C", "#E5A33B", "#2F7F8C", "#6B3F7A", "#2D5AA0", "#E9DCC0", "#4F8A3C", "#E07A2E", "#B23A62", "#F2D04B"];
  const LABEL = "#F4EEDC";

  let section, cv, ctx, dpr = 1, seed = 1, tube = null, flickerTimer = 0;
  // Reduced motion: no gun swoop or flicker. ?motion in the address forces the animations on (for testing).
  const forced = /[?&]motion(=|&|$)/.test(location.search);
  function reduced() { return !forced && !!window.ML && window.ML.input.settings.reducedMotion(); } // no ML on the picture pages

  function rng(n) { // small seeded random (mulberry32)
    let a = n >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---- Scale: art pixels for the shop (s) and for the featured product (p) ---- */
  T.shopScale = function (w, h) {
    const s = Math.max(2, Math.min(4, Math.floor(Math.min(h / 150, w / 160))));
    const short = h < 330;
    const p = short ? 2 : Math.max(2, Math.min(5, Math.floor(Math.min(h / 140, w / 90))));
    return { s: s, p: p };
  };

  function box(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }

  /* ---- Stock: generic 90s packaging, no words or logos ---- */
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); };
    return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")";
  }
  // Draws one item standing on `floor` starting at x; returns its width in screen px.
  function item(r, x, floor, maxH, s) {
    const kind = r(), col = PACK[Math.floor(r() * PACK.length)];
    let w, h;
    const o = function (ax, ay, aw, ah, c) { box(x + ax * s, floor - (ay + ah) * s, aw * s, ah * s, c); }; // art coords from the bottom
    const max = Math.floor(maxH / s);
    if (kind < 0.38) { // box
      w = 7 + Math.floor(r() * 6); h = Math.min(max, 9 + Math.floor(r() * 10));
      if (h < 5) return 0;
      o(0, 0, w, h, C.ink); o(1, 1, w - 2, h - 2, col); o(w - 2, 1, 1, h - 2, shade(col, 0.78));
      o(1, h - 2, w - 3, 1, shade(col, 1.18));
      if (h > 8) { o(2, Math.floor(h / 3), w - 5, Math.max(2, Math.floor(h / 4)), LABEL); o(3, Math.floor(h / 3) + 1, Math.max(1, w - 8), 1, shade(col, 0.7)); }
    } else if (kind < 0.68) { // can
      w = 5 + Math.floor(r() * 3); h = Math.min(max, 6 + Math.floor(r() * 4));
      if (h < 4) return 0;
      o(0, 0, w, h, C.ink); o(1, 1, w - 2, h - 2, col); o(1, h - 2, w - 2, 1, "#C9CED4"); o(1, 1, w - 2, 1, "#A7B0BA");
      if (h > 6) o(1, Math.floor(h / 2) - 1, w - 2, 2, LABEL);
      o(1, 2, 1, h - 4, shade(col, 1.2));
    } else if (kind < 0.88) { // bottle
      w = 5 + Math.floor(r() * 2); h = Math.min(max, 12 + Math.floor(r() * 5));
      if (h < 9) return 0;
      const neck = Math.max(3, Math.floor(h / 3)), cap = PACK[Math.floor(r() * PACK.length)];
      o(0, 0, w, h - neck, C.ink); o(1, 1, w - 2, h - neck - 2, col);
      o(1, h - neck - 1, w - 2, neck - 1, C.ink); o(2, h - neck - 1, w - 4, neck - 2, shade(col, 1.15));
      o(1, h - 2, w - 2, 2, cap); o(1, Math.floor((h - neck) / 3), w - 2, 2, LABEL); o(1, 2, 1, h - neck - 4, shade(col, 1.25));
    } else { // jar
      w = 7 + Math.floor(r() * 2); h = Math.min(max, 7 + Math.floor(r() * 3));
      if (h < 5) return 0;
      o(0, 0, w, h - 2, C.ink); o(1, 1, w - 2, h - 4, col); o(0, h - 3, w, 3, C.ink); o(1, h - 2, w - 2, 1, "#C9CED4");
      o(2, 2, w - 4, Math.max(1, h - 7), LABEL); o(1, 2, 1, h - 6, shade(col, 1.25));
    }
    return w * s;
  }
  // Fill [x0, x1) on a shelf whose top surface is at `floor`.
  function stock(r, x0, x1, floor, maxH, s) {
    let x = x0 + Math.floor(r() * 3) * s;
    while (x < x1) {
      if (r() < 0.12) { x += (3 + Math.floor(r() * 6)) * s; continue; } // a gap where something sold out
      ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, floor + 1); ctx.clip(); // nothing pokes past x1
      const w = item(r, x, floor, maxH, s);
      ctx.restore();
      x += (w || 4 * s) + s * (r() < 0.6 ? 1 : 2);
    }
  }

  /* ---- Planks, posts, light, floor ---- */
  function plank(top, faceH, w, s, tickets, r) {
    box(0, top, w, 2 * s, C.plankTop);
    box(0, top + 2 * s, w, faceH, C.face);
    box(0, top + 2 * s, w, s, C.faceHi);
    box(0, top + 2 * s + faceH - s, w, s, C.faceLo);
    box(0, top + 2 * s + faceH, w, s, C.shadow);
    if (tickets) {
      for (let x = 6 * s + Math.floor(r() * 10) * s; x < w - 10 * s; x += (22 + Math.floor(r() * 18)) * s) {
        box(x, top + 3 * s, 9 * s, faceH - 3 * s, C.ticket);
        box(x + s, top + 4 * s, 4 * s, s, C.ink);
        if (faceH >= 6 * s) box(x + 5 * s, top + 3 * s + faceH - 5 * s, 3 * s, s, C.ink);
      }
    }
  }
  function posts(xs, top, bottom, s) {
    xs.forEach(function (x) {
      box(x, top, 3 * s, bottom - top, C.post);
      box(x, top, s, bottom - top, C.postHi);
      for (let y = top + 3 * s; y < bottom - 2 * s; y += 4 * s) box(x + s, y, s, 2 * s, C.slot);
    });
  }
  function light(w, s, on) {
    const h = 6 * s, x0 = Math.round(w * 0.12), x1 = Math.round(w * 0.88);
    box(x0, 0, x1 - x0, h, C.housing);
    box(x0 + 2 * s, s, x1 - x0 - 4 * s, 3 * s, on ? C.tube : C.tubeOff);
    box(x0 + s, s, s, 3 * s, C.cap); box(x1 - 2 * s, s, s, 3 * s, C.cap);
    box(x0, h - s, x1 - x0, s, C.cap);
    tube = { x: x0 + 2 * s, y: s, w: x1 - x0 - 4 * s, h: 3 * s };
  }
  function floorTiles(y, w, h, s) {
    const t = 10 * s;
    box(0, y, w, h, C.tileA);
    for (let ty = y, row = 0; ty < y + h; ty += t / 2, row++) {
      for (let tx = (row % 2) * t; tx < w; tx += 2 * t) box(tx, ty, t, Math.min(t / 2, y + h - ty), C.tileB);
    }
  }

  /* ---- Draw the whole shop around the round's HTML ---- */
  // An element's box relative to the section, from layout offsets (so the product's drop animation doesn't count).
  function rel(el) {
    let x = 0, y = 0, e = el;
    while (e && e !== section) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    const w = el.offsetWidth, h = el.offsetHeight;
    return { x: x, y: y, w: w, h: h, r: x + w, b: y + h };
  }

  function draw() {
    if (!section || section.hidden) return;
    const W = section.clientWidth, H = section.clientHeight;
    if (!W || !H) return;
    dpr = Math.max(1, Math.round(window.devicePixelRatio || 1));
    if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const sc = T.shopScale(W, H), s = sc.s, r = rng(seed);

    // Wall: pegboard back panel.
    box(0, 0, W, H, C.wall);
    for (let y = 9 * s; y < H; y += 6 * s) for (let x = 3 * s; x < W; x += 6 * s) box(x, y, s, s, C.hole);

    const prod = rel(document.getElementById("product"));
    const tick = rel(document.getElementById("ticket"));
    const prodEl = document.getElementById("product"), cs = getComputedStyle(prodEl);
    const gap = (parseFloat(cs.getPropertyValue("--gap")) || 0) * (parseFloat(cs.getPropertyValue("--p")) || 1);
    const plankTop = Math.round(prod.b - gap); // the sprite's lowest pixel, not its box
    prod.b -= gap; prod.h -= gap;
    // The ticket either clips into the shelf's front (tall screens) or stands on the shelf beside the product (short ones).
    const standing = tick.b <= plankTop + 2 * s;
    const faceH = standing ? 5 * s : Math.max(5 * s, Math.round(tick.b + 3 * s - plankTop - 2 * s));
    const bayH = Math.max(prod.h, standing ? tick.h : 0);
    const rowH = 26 * s;

    // Floor.
    const floorH = H > 420 ? 12 * s : 0, floorY = H - floorH;
    if (floorH) floorTiles(floorY, W, floorH, s);
    const plinthY = floorY - (floorH ? 5 * s : 0);
    if (floorH) box(0, plinthY, W, 5 * s, C.plinth);

    // Posts: one pair framing the featured bay, then every bay width outwards.
    const bx0 = Math.min(prod.x, tick.x), bx1 = Math.max(prod.r, tick.r);
    const bayHalf = (bx1 - bx0) / 2 + 8 * s, mid = Math.round((bx0 + bx1) / 2);
    const bayW = Math.round(bayHalf * 2), xs = [];
    for (let x = mid - bayHalf - 3 * s; x > -3 * s; x -= bayW) xs.push(Math.round(x));
    for (let x = mid + bayHalf; x < W; x += bayW) xs.push(Math.round(x));

    // Shelves above the featured one.
    const top = 7 * s;
    const rows = [];
    // The featured shelf gets a tall bay of its own, so the product stands clear of the shelf above.
    const firstUp = plankTop - Math.max(rowH, Math.round(bayH) + 12 * s);
    for (let y = firstUp; y > top + 10 * s; y -= rowH) rows.push(y);
    // Shelves below the ticket, down to the plinth.
    const below = [];
    for (let y = plankTop + 2 * s + faceH + s + rowH - 7 * s; y + 7 * s <= plinthY; y += rowH) below.push(y);

    posts(xs, top, plinthY, s);

    rows.forEach(function (y) {
      const prevTop = y - rowH;
      stock(r, 0, W, y, Math.min(rowH - 4 * s, y - Math.max(prevTop + 7 * s, top + 2 * s)), s);
      plank(y, 5 * s, W, s, true, r);
    });
    below.forEach(function (y) {
      stock(r, 0, W, y, rowH - 9 * s, s);
      plank(y, 5 * s, W, s, true, r);
    });
    // The featured shelf: stock either side, a clear space round the product.
    const featMax = Math.min(bayH * 0.75, rowH - 4 * s);
    const gapL = Math.round(Math.min(prod.x, tick.x) - 4 * s), gapR = Math.round(Math.max(prod.r, tick.r) + 4 * s);
    stock(r, 0, Math.max(0, gapL), plankTop, featMax, s);
    stock(r, gapR, W, plankTop, featMax, s);
    // Featured product's shadow on the shelf, then the shelf with its deep ticket channel.
    plank(plankTop, faceH, W, s, standing, r);
    box(Math.round(prod.x + s * 2), plankTop - s, Math.round(prod.w - 4 * s), s, C.shadow);

    light(W, s, true);
  }

  function flicker() {
    clearTimeout(flickerTimer);
    if (reduced()) { flickerTimer = setTimeout(flicker, 15000); return; }
    flickerTimer = setTimeout(function () {
      if (section && !section.hidden && tube) {
        const blink = function (on) { box(tube.x, tube.y, tube.w, tube.h, on ? C.tube : C.tubeOff); };
        blink(false);
        setTimeout(function () { blink(true); }, 70);
        setTimeout(function () { blink(false); }, 140);
        setTimeout(function () { blink(true); }, 190);
      }
      flicker();
    }, 6000 + Math.random() * 9000);
  }

  /* ---- The pricing gun ---- */
  const GUN = [ // 30x22, pointing left; the nose (where labels come out) is at art (1, 9)
    ["b", 0, 6, 6, 6, "#2A2622"],
    ["b", 4, 3, 18, 11, "#D8D2C2"], ["r", 5, 4, 16, 2, "#EFEADC"], ["r", 5, 11, 16, 2, "#B7B0A0"],
    ["b", 8, 0, 10, 6, "#F7F3E6"], ["r", 9, 1, 8, 1, "#FF9F1C"], ["r", 9, 3, 8, 1, "#FF9F1C"], ["r", 12, 0, 2, 6, "#2A2622"],
    ["r", 7, 6, 6, 1, "#2A2622"], ["r", 8, 7, 3, 3, "#2A2622"], ["r", 9, 8, 1, 1, "#EFEADC"],
    ["b", 15, 13, 7, 9, "#4A4F55"], ["r", 16, 14, 2, 7, "#6E747A"],
    ["b", 22, 6, 7, 12, "#4A4F55"], ["r", 23, 7, 2, 10, "#6E747A"], ["r", 24, 17, 4, 4, "#4A4F55"], ["r", 21, 18, 8, 3, "#2A2622"],
    ["b", 12, 13, 4, 5, "#2A2622"]
  ];
  function drawGun(c, s) {
    c.width = 30 * s; c.height = 22 * s;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    GUN.forEach(function (op) {
      if (op[0] === "b") { g.fillStyle = "#000"; g.fillRect(op[1] * s, op[2] * s, op[3] * s, op[4] * s); g.fillStyle = op[5]; g.fillRect((op[1] + 1) * s, (op[2] + 1) * s, (op[3] - 2) * s, (op[4] - 2) * s); }
      else { g.fillStyle = op[5]; g.fillRect(op[1] * s, op[2] * s, op[3] * s, op[4] * s); }
    });
  }

  // Swoop the gun to `target` (an element), call onStamp as it fires, onDone when it has gone.
  T.gunAt = function (target, onStamp, onDone) {
    const gun = document.getElementById("gun");
    if (reduced() || !gun || !gun.animate) { onStamp(); onDone(); return; }
    const W = section.clientWidth, H = section.clientHeight;
    const s = T.shopScale(W, H).s + 1;
    drawGun(gun, s);
    gun.style.width = 30 * s + "px"; gun.style.height = 22 * s + "px";
    const t = rel(target);
    const x = Math.round(t.x + t.w / 2 - s), y = Math.round(t.y + t.h / 2 - 9 * s); // nose on the target's middle
    gun.style.left = x + "px"; gun.style.top = y + "px";
    gun.hidden = false;
    const dx = W - x + 20, dy = Math.min(H - y, 160);
    const away = "translate(" + dx + "px," + dy + "px) ";
    // Three steps chained on each other's end, so the sticker always lands when the gun does.
    gun.animate([{ transform: away + "rotate(18deg)" }, { transform: "none" }],
      { duration: 400, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }).onfinish = function () {
      onStamp();
      gun.animate([{ transform: "none" }, { transform: "translate(-" + s + "px," + s + "px) rotate(-8deg)" }, { transform: "none" }],
        { duration: 160, fill: "forwards" }).onfinish = function () {
        gun.animate([{ transform: "none" }, { transform: away + "rotate(14deg)" }],
          { duration: 380, delay: 60, easing: "ease-in", fill: "forwards" }).onfinish = function () {
          gun.hidden = true;
          gun.getAnimations().forEach(function (a) { a.cancel(); });
          onDone();
        };
      };
    };
  };

  T.shop = {
    init: function () {
      section = document.getElementById("round");
      cv = document.getElementById("shop-bg");
      ctx = cv.getContext("2d");
      if (window.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(section);
      window.addEventListener("resize", draw);
      flicker();
    },
    // New stock for a new round (seeded, so a reload redraws the same shelves).
    restock: function (n) { seed = n; draw(); },
    // Size the featured product for the space, then draw.
    fit: function () {
      const sc = T.shopScale(section.clientWidth || window.innerWidth, section.clientHeight || window.innerHeight);
      section.style.setProperty("--s", sc.s);
      section.style.setProperty("--p", sc.p);
      draw();
    },
    draw: draw,
    drawGun: drawGun // for social/card.html
  };
})();
