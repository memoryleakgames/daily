/* MemoryLeak Daily – 32x32 pixel sprites drawn in code (no image files).
   Each sprite is a list of shapes on a 32x32 grid, drawn in order:
     ["b", x, y, w, h, col]   box with a 1px black outline      ["r", x, y, w, h, col]  plain rectangle
     ["l", x0, y0, x1, y1, col] 1px line
   Colours are letters from PAL (studio palette plus the logo's CRT colours). Scale only in whole steps. */
(function () {
  "use strict";
  const D = (window.Daily = window.Daily || {});
  const PAL = D.PAL = {
    K: "#000000", W: "#FFFFFF", P: "#FAF7F0", E: "#EFE7D3", G: "#C9CED4", S: "#A7B0BA", D: "#5C6670", A: "#2C343D",
    Y: "#FFC845", U: "#3DA5F4", C: "#FF6B57", V: "#7A5CFF", L: "#80FF84", M: "#22AA3A", N: "#C8873A", T: "#8B5A2B",
    B: "#D9CAA9", H: "#EFE3C2", Z: "#204436", F: "#17E821", I: "#BFE6FF", Q: "#B8E6A0", X: "#E3F5D8", O: "#FFE9A8"
  };

  D.SPRITES = {
    // Then vs Now categories
    groceries: [
      ["b", 9, 2, 5, 14, "Y"], ["r", 10, 5, 3, 1, "N"], ["r", 10, 9, 3, 1, "N"],
      ["b", 17, 5, 8, 11, "W"], ["r", 18, 7, 6, 3, "U"], ["r", 17, 4, 8, 1, "K"],
      ["b", 5, 13, 22, 17, "N"], ["r", 6, 14, 20, 2, "T"], ["r", 6, 27, 20, 2, "T"]
    ],
    eatout: [
      ["b", 5, 6, 22, 8, "N"], ["r", 6, 7, 20, 1, "Y"], ["r", 10, 9, 2, 1, "H"], ["r", 16, 10, 2, 1, "H"], ["r", 21, 9, 2, 1, "H"],
      ["b", 4, 13, 24, 3, "M"], ["b", 4, 15, 24, 3, "Y"], ["b", 5, 17, 22, 5, "T"], ["b", 5, 21, 22, 6, "N"]
    ],
    tech: [
      ["b", 4, 3, 24, 20, "B"], ["r", 5, 4, 22, 1, "H"], ["b", 7, 6, 18, 13, "Z"],
      ["r", 9, 8, 4, 1, "F"], ["r", 9, 10, 8, 1, "F"], ["r", 9, 12, 3, 1, "F"], ["r", 13, 12, 1, 2, "F"],
      ["r", 22, 20, 3, 1, "M"], ["b", 12, 22, 8, 3, "B"], ["b", 7, 24, 18, 5, "B"], ["r", 8, 27, 16, 1, "H"]
    ],
    home: [
      ["b", 3, 13, 26, 16, "E"], ["b", 13, 3, 6, 3, "C"], ["b", 10, 5, 12, 3, "C"], ["b", 7, 7, 18, 3, "C"], ["b", 3, 9, 26, 5, "C"],
      ["b", 13, 19, 6, 10, "T"], ["r", 17, 24, 1, 1, "Y"], ["b", 6, 17, 5, 5, "I"], ["b", 21, 17, 5, 5, "I"]
    ],
    transport: [
      ["b", 8, 8, 16, 9, "U"], ["b", 10, 10, 5, 5, "I"], ["b", 17, 10, 5, 5, "I"], ["b", 3, 15, 26, 8, "U"],
      ["r", 26, 17, 2, 2, "Y"], ["r", 4, 17, 2, 2, "C"], ["b", 6, 20, 8, 8, "A"], ["r", 9, 23, 2, 2, "G"],
      ["b", 18, 20, 8, 8, "A"], ["r", 21, 23, 2, 2, "G"]
    ],
    fun: [
      ["b", 3, 9, 26, 14, "C"], ["r", 6, 12, 12, 2, "W"], ["r", 6, 16, 9, 2, "W"],
      ["r", 21, 10, 1, 2, "K"], ["r", 21, 13, 1, 2, "K"], ["r", 21, 16, 1, 2, "K"], ["r", 21, 19, 1, 2, "K"], ["r", 24, 13, 3, 6, "W"]
    ],
    school: [
      ["b", 9, 14, 14, 8, "A"], ["b", 3, 9, 26, 6, "A"], ["r", 4, 10, 24, 1, "D"], ["r", 15, 11, 2, 1, "Y"],
      ["l", 16, 11, 25, 11, "Y"], ["r", 25, 11, 1, 9, "Y"], ["b", 24, 19, 3, 5, "Y"]
    ],
    health: [
      ["b", 11, 5, 10, 6, "S"], ["r", 13, 7, 6, 4, "P"], ["b", 4, 9, 24, 18, "W"], ["r", 5, 10, 22, 1, "G"],
      ["r", 14, 12, 4, 12, "C"], ["r", 10, 16, 12, 4, "C"]
    ],
    comms: [
      ["b", 3, 8, 26, 17, "W"], ["l", 4, 9, 15, 18, "S"], ["l", 27, 9, 16, 18, "S"], ["r", 15, 18, 2, 1, "S"],
      ["b", 21, 10, 6, 6, "C"], ["r", 22, 11, 4, 1, "Y"]
    ],
    toys: [
      ["r", 15, 4, 2, 7, "A"], ["b", 3, 11, 26, 12, "G"], ["r", 4, 12, 24, 1, "W"],
      ["r", 6, 16, 7, 2, "A"], ["r", 8, 14, 3, 6, "A"], ["r", 14, 18, 2, 1, "D"], ["r", 17, 18, 2, 1, "D"],
      ["b", 19, 13, 4, 4, "C"], ["b", 23, 16, 4, 4, "V"]
    ],
    clothes: [
      ["b", 3, 9, 8, 8, "V"], ["b", 21, 9, 8, 8, "V"], ["b", 9, 9, 14, 19, "V"], ["r", 10, 10, 12, 1, "O"],
      ["r", 14, 9, 4, 3, "K"], ["r", 9, 16, 1, 1, "V"], ["r", 22, 16, 1, 1, "V"]
    ],
    money: [
      ["b", 2, 6, 26, 15, "Q"], ["r", 4, 8, 22, 11, "X"], ["b", 11, 9, 8, 9, "Q"],
      ["r", 13, 11, 4, 1, "M"], ["r", 13, 12, 1, 1, "M"], ["r", 13, 13, 4, 1, "M"], ["r", 16, 14, 1, 1, "M"], ["r", 13, 15, 4, 1, "M"],
      ["r", 14, 10, 2, 7, "M"], ["r", 13, 11, 4, 1, "M"],
      ["b", 19, 19, 11, 4, "Y"], ["b", 19, 22, 11, 4, "Y"], ["b", 19, 25, 11, 4, "Y"], ["r", 20, 26, 9, 1, "O"]
    ],
    // The Then vs Now icon: a price tag on a string.
    tag: [
      ["l", 3, 3, 8, 16, "K"], ["l", 4, 3, 9, 16, "K"],
      ["b", 5, 10, 24, 16, "W"], ["r", 6, 24, 22, 1, "G"], ["b", 7, 15, 4, 4, "Y"],
      ["r", 14, 13, 11, 2, "K"], ["r", 14, 17, 8, 2, "C"], ["r", 14, 21, 11, 1, "K"]
    ]
  };

  D.CATEGORY_NAMES = {
    groceries: "Groceries", eatout: "Eating out", tech: "Tech", home: "Home", transport: "Getting around",
    fun: "Going out", school: "School", health: "Health", comms: "Keeping in touch", toys: "Toys and games",
    clothes: "Clothes", money: "Money"
  };

  function line(px, x0, y0, x1, y1, col) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, 1, 1, col);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  // Draw sprite `id` onto a 2D context at (x, y), `s` screen pixels per sprite pixel.
  D.drawSprite = function (ctx, id, x, y, s) {
    const px = function (a, b, w, h, col) { ctx.fillStyle = PAL[col] || col; ctx.fillRect(x + a * s, y + b * s, w * s, h * s); };
    (D.SPRITES[id] || []).forEach(function (op) {
      if (op[0] === "b") { px(op[1], op[2], op[3], op[4], "K"); px(op[1] + 1, op[2] + 1, op[3] - 2, op[4] - 2, op[5]); }
      else if (op[0] === "r") px(op[1], op[2], op[3], op[4], op[5]);
      else if (op[0] === "l") line(px, op[1], op[2], op[3], op[4], op[5]);
    });
  };

  // A new <canvas> holding sprite `id` at whole-number scale `s`.
  D.spriteCanvas = function (id, s, label) {
    const c = document.createElement("canvas");
    c.width = c.height = 32 * s;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    D.drawSprite(ctx, id, 0, 0, s);
    c.className = "sprite";
    if (label) { c.setAttribute("role", "img"); c.setAttribute("aria-label", label); }
    else c.setAttribute("aria-hidden", "true");
    return c;
  };
})();
