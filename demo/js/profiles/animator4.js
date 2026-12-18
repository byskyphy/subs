/**
 * Animator 4: Pop and Drop
 * Directional & Character: Words slide in with character rotation and tracking expansion.
 */
(function () {
  'use strict';

  var profile = {
    id: 4,
    name: "Slide In With Rotating Characters",
    preset: "animator4.ffx",
    text: "DING DONG POOKIE! SCRIB DOON",
    totalDur: 2,
    wordSpacing: 1,
    textAlign: "center",
    posX: 5,
    posY: -10,
    rotDeg: 15,
    startOp: 0,
    markers: [
      { time: 0, duration: 0.33 },
      { time: 0.38, duration: 0.28 },
      { time: 0.73, duration: 0.36 },
      { time: 1.23, duration: 0.30 },
      { time: 1.56, duration: 0.32 }
    ],
    restTime: 2,

    renderWord: function (ctx, info) {
      // Skip words that have not started yet
      if (info.idx > info.curWord && info.idx > info.visWords) {
        return;
      }

      var easings = info.easings;
      var posY = profile.posY !== undefined ? profile.posY : -10;
      var rotDeg = profile.rotDeg !== undefined ? profile.rotDeg : 15;
      var startOp = profile.startOp !== undefined ? profile.startOp : 0;

      var chars = info.wordStr.split('');
      var charWidths = [];
      var charOffsets = [];
      var offset = 0;
      for (var c = 0; c < chars.length; c++) {
        var cw = ctx.measureText(chars[c]).width;
        charWidths.push(cw);
        charOffsets.push(offset);
        offset += cw;
      }

      if (info.idx <= info.visWords) {
        // Word has landed: render each character at its exact landed position
        ctx.fillStyle = "#fff";
        ctx.globalAlpha = 1.0;
        for (var c = 0; c < chars.length; c++) {
          ctx.fillText(chars[c], info.curX + charOffsets[c], info.baselineY);
        }
      } else if (info.idx === info.curWord) {
        // Word is actively animating: rotate characters and expand tracking
        var p = easings.easeLow75(info.prog);
        var ex = 6 * (1 - p);
        ctx.fillStyle = "#fff";
        ctx.globalAlpha = Math.max(0, Math.min(1, startOp + (1 - startOp) * p));

        for (var i = 0; i < chars.length; i++) {
          var charW = charWidths[i];
          var cp = Math.max(0, Math.min(1, (p - (i / chars.length) * 0.4) / 0.6));
          var easeCp = easings.easeLow75(cp);
          var rot = (rotDeg * Math.PI / 180) * (1 - easeCp);
          var charLift = posY * 0.5 * (1 - p);

          ctx.save();
          ctx.translate(
            info.curX + charOffsets[i] + i * ex + charW / 2,
            info.baselineY + charLift
          );
          if (rot !== 0) {
            ctx.rotate(rot);
          }
          ctx.fillText(chars[i], -charW / 2, 0);
          ctx.restore();
        }
      }
    }
  };

  if (window.AnimatorPreview) {
    window.AnimatorPreview.register(4, profile);
  } else {
    window.AnimatorProfiles = window.AnimatorProfiles || {};
    window.AnimatorProfiles[4] = profile;
  }
})();
