/**
 * Animator 3: Word Jumper
 * In & Out Animation: Features controllers for in/out positions, out-delay between words, and out-animation duration.
 */
(function () {
  'use strict';

  var profile = {
    id: 3,
    name: "Staggered In+Out Animations x3",
    preset: "animator3.ffx",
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
    restTime: function (totalDur) { return totalDur * 0.5; },

    // Precalculate in/out opacity array before rendering each word
    beforeWords: function (t, words, markers, totalDur, easings) {
      var defaultWordDur = 0.35;
      var durationPerWord = 0.30;
      var totalOutSpan = Math.min(1.2, totalDur * 0.40);
      var totalDelay = Math.max(0, totalOutSpan - durationPerWord);
      var outDelay = words.length > 1 ? totalDelay / (words.length - 1) : 0;
      var opacities = [];

      for (var k = 1; k <= words.length; k++) {
        var inAmt = 0;
        var inFin = 0;

        if (k <= markers.length) {
          var mk = markers[k - 1];
          var st = mk.time;
          var dur = mk.duration || defaultWordDur;
          inFin = st + dur;
          if (t < st) inAmt = 100;
          else if (t >= inFin) inAmt = 0;
          else inAmt = 100 - easings.easeOut((t - st) / dur) * 100;
        } else {
          inFin = 0.5;
        }

        var outAmt = 0;
        var baseOut = totalDur - durationPerWord - (words.length - k) * outDelay;
        var wordOut = Math.max(baseOut, inFin + 0.05);

        if (t >= wordOut) {
          var outEnd = wordOut + durationPerWord;
          if (t >= outEnd) {
            outAmt = 100;
          } else {
            outAmt = easings.easeIn((t - wordOut) / durationPerWord) * 100;
          }
        }

        var net = Math.min(100, Math.max(0, inAmt + outAmt));
        opacities.push(Math.max(0, Math.min(1, (100 - net) / 100)));
      }

      return opacities;
    },

    renderWord: function (ctx, info) {
      var opacities = info.prepass || [];
      var op3 = opacities[info.idx - 1] !== undefined ? opacities[info.idx - 1] : 1;

      if (op3 > 0.01) {
        ctx.save();
        ctx.globalAlpha = op3;
        ctx.fillStyle = "#fff";
        ctx.fillText(info.wordStr, info.curX, info.baselineY + (1 - op3) * 2);
        ctx.restore();
      }
    }
  };

  if (window.AnimatorPreview) {
    window.AnimatorPreview.register(3, profile);
  } else {
    window.AnimatorProfiles = window.AnimatorProfiles || {};
    window.AnimatorProfiles[3] = profile;
  }
})();
