/**
 * Animator 2: Line Shifter
 * Subtle slide-up: Visible words smoothly and slightly slide up into their final position.
 */
(function () {
  'use strict';

  var profile = {
    id: 2,
    name: "Semi -Opaque, Slide Up",
    preset: "animator2.ffx",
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
    restTime: 2,

    renderWord: function (ctx, info) {
      var easings = info.easings;
      var sc = info.idx <= info.visWords
        ? 1
        : (info.idx === info.curWord ? 0.95 + 0.05 * easings.easeOut(info.prog) : 0.95);

      var op2 = info.idx <= info.visWords
        ? 1
        : (info.idx === info.curWord ? 0.5 + 0.5 * easings.easeOut(info.prog) : 0.5);

      ctx.save();
      ctx.translate(info.curX, info.baselineY);
      ctx.scale(sc, sc);
      ctx.globalAlpha = op2;
      ctx.fillStyle = "#fff";
      ctx.fillText(info.wordStr, 0, 0);
      ctx.restore();
    }
  };

  if (window.AnimatorPreview) {
    window.AnimatorPreview.register(2, profile);
  } else {
    window.AnimatorProfiles = window.AnimatorProfiles || {};
    window.AnimatorProfiles[2] = profile;
  }
})();
