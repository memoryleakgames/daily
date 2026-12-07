/* What Year Is This Room? – launch date and icon, used by the game and the Daily hub. Load after shared/daily.js and
   shared/sprites.js. Kept out of Daily.LAUNCH on purpose, so Then vs Now's code never changes for this game. */
(function () {
  "use strict";
  const W = (window.WYR = window.WYR || {});
  W.GAME = "what-year";
  W.LAUNCH = "2027-01-01"; // room #1. Never change it once the day has come.
  W.TRIES = 4;
  // Saved score: 4 = first try … 1 = fourth try, 0 = ran out of tries. Saved rounds = the years guessed.
  W.resultText = function (res) { return res.s ? "Got it in " + (W.TRIES + 1 - res.s) : "Stumped"; };
  // A print with a date stamp.
  window.Daily.SPRITES.snapshot = [
    ["b", 3, 4, 26, 24, "W"], ["b", 5, 6, 22, 17, "U"], ["r", 6, 17, 20, 5, "N"], ["b", 9, 10, 8, 8, "B"], ["r", 11, 12, 4, 3, "Z"],
    ["b", 19, 12, 4, 6, "C"], ["r", 19, 19, 2, 2, "Y"], ["r", 22, 19, 1, 2, "Y"], ["r", 24, 19, 1, 2, "Y"]
  ];
})();
