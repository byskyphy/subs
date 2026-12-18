/**
 * Animator 1: Slide and Appear
 * Range-based animator: Words slide up individually with simultaneous opacity and scaling animations.
 */
(function () {
  'use strict';

  var profile = {
    id: 1,
    name: "Slide & Appear",
    preset: "animator1.ffx",
    text: "DING DONG POOKIE! SCRIB DOON",
    totalDur: 2,
    wordSpacing: 1,
    textAlign: "center",
    markers: [
      { time: 0, duration: 0.33 },
      { time: 0.38, duration: 0.28 },
      { time: 0.73, duration: 0.36 },
      { time: 1.23, duration: 0.30 },
      { time: 1.56, duration: 0.32 }
    ],
    restTime: 2, // Full text displayed when idle

    renderWord: function (ctx, info) {
      var easings = info.easings;
      var op = info.idx <= info.visWords
        ? 1
        : (info.idx === info.curWord ? easings.easeLow75(info.prog) : 0);

      var lift = info.idx <= info.visWords
        ? 0
        : (info.idx === info.curWord ? (1 - easings.easeLow75(info.prog)) * 6 : 6);

      if (op > 0.01) {
        ctx.save();
        ctx.globalAlpha = op;
        ctx.fillStyle = "#fff";
        ctx.fillText(info.wordStr, info.curX, info.baselineY + lift);
        ctx.restore();
      }
    }
  };

  if (window.AnimatorPreview) {
    window.AnimatorPreview.register(1, profile);
  } else {
    window.AnimatorProfiles = window.AnimatorProfiles || {};
    window.AnimatorProfiles[1] = profile;
  }
})();
