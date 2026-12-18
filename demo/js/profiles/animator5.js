/**
 * Animator 5: Elastic Reveal / Karaoke
 * Karaoke Effect: Active words jump and scale up along a sine curve to emphasize spoken dialogue.
 */
(function () {
  'use strict';

  var profile = {
    id: 5,
    name: "Scale & Lift Current Word",
    preset: "animator5.ffx",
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
    restTime: 0, // Rest at 0 so all words sit on baseline

    renderWord: function (ctx, info) {
      var sc5 = 1.0;
      var lift5 = 0;

      if (info.idx === info.curWord) {
        var norm = Math.sin(info.prog * Math.PI);
        sc5 = 1.0 + norm * 0.16;
        lift5 = -norm * 4;
      }

      ctx.save();
      ctx.translate(info.curX + info.ww / 2, info.baselineY + lift5);
      ctx.scale(sc5, sc5);
      ctx.fillStyle = "#fff";
      ctx.fillText(info.wordStr, -info.ww / 2, 0);
      ctx.restore();
    }
  };

  if (window.AnimatorPreview) {
    window.AnimatorPreview.register(5, profile);
  } else {
    window.AnimatorProfiles = window.AnimatorProfiles || {};
    window.AnimatorProfiles[5] = profile;
  }
})();
