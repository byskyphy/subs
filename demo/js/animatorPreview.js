/**
 * AnimatorPreview - Universal Engine for CEP Animated Canvas Buttons
 * Handles canvas lifecycle, high-DPI scaling, RAF hover playback, text layout, and marker progression.
 */
(function (window) {
  'use strict';

  var profiles = {};

  var Easings = {
    easeLow75: function (t) { return t * t * (2.75 - 1.75 * t); },
    easeOut: function (t) { return t * (2 - t); },
    easeIn: function (t) { return t * t; }
  };

  var AnimatorPreview = {
    easings: Easings,

    /**
     * Register an animator profile
     * @param {number|string} id - Unique identifier (e.g., 1, 2, 'animator1')
     * @param {Object} config - Profile configuration (text, markers, renderWord, etc.)
     */
    register: function (id, config) {
      profiles[String(id)] = config;
    },

    getProfile: function (id) {
      return profiles[String(id)];
    },

    /**
     * Initializes all preview buttons matching a selector or within a root element
     * @param {HTMLElement|string} [container=document] - Element or selector to search within
     */
    init: function (container) {
      var root = typeof container === 'string'
        ? document.querySelector(container)
        : (container || document);

      if (!root) return;

      var buttons = root.querySelectorAll('.anim-preview-btn, [data-animator]');
      for (var i = 0; i < buttons.length; i++) {
        var btn = buttons[i];
        if (!btn.dataset.animInitialized) {
          AnimatorPreview.attach(btn);
        }
      }
    },

    /**
     * Attaches a live canvas animator preview to an individual button element
     * @param {HTMLElement} btn - The button or container element
     * @param {number|string} [animatorId] - Optional animator ID (defaults to dataset.animator)
     */
    attach: function (btn, animatorId) {
      var id = animatorId || btn.dataset.animator;
      var profile = profiles[String(id)];

      if (!profile) {
        console.warn('[AnimatorPreview] Profile not found for id:', id);
        return;
      }

      btn.dataset.animInitialized = 'true';

      // Ensure button has appropriate styling if not already styled
      if (!btn.style.position || btn.style.position === 'static') {
        btn.style.position = 'relative';
      }
      btn.style.overflow = 'hidden';

      // Create high-DPI canvas
      var canvas = btn.querySelector('canvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        btn.appendChild(canvas);
      }

      var ctx = canvas.getContext('2d');

      // Setup data
      var text = profile.text || "DING DONG POOKIE! SCRIB DOON";
      var words = text.trim().split(/\s+/).filter(Boolean);
      var markers = profile.markers || [
        { time: 0, duration: 0.33 },
        { time: 0.38, duration: 0.28 },
        { time: 0.73, duration: 0.36 },
        { time: 1.23, duration: 0.30 },
        { time: 1.56, duration: 0.32 }
      ];
      var totalDur = profile.totalDur !== undefined ? profile.totalDur : 2;
      var wordSpacing = profile.wordSpacing !== undefined ? profile.wordSpacing : 1;
      var textAlign = profile.textAlign || 'center';
      var restTime = typeof profile.restTime === 'function'
        ? profile.restTime(totalDur)
        : (profile.restTime !== undefined ? profile.restTime : totalDur);

      function resize() {
        var dpr = window.devicePixelRatio || 1;
        var rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      window.addEventListener('resize', resize);
      resize();

      function draw(t) {
        var w = canvas.clientWidth;
        var h = canvas.clientHeight;
        if (!w || !h) return;

        // Verify backing store matches display size
        var dpr = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          resize();
        }

        ctx.clearRect(0, 0, w, h);
        ctx.globalAlpha = 1.0;

        var fontSize = Math.max(9, Math.min(13, h * 0.32));
        ctx.font = "600 " + fontSize + "px sans-serif";
        ctx.textBaseline = "alphabetic";

        var spaceW = ctx.measureText(" ").width * wordSpacing;
        var wWidths = words.map(function (item) { return ctx.measureText(item).width; });
        var totW = wWidths.reduce(function (a, b) { return a + b; }, 0) + (words.length - 1) * spaceW;
        var scale = Math.min(1.0, (w * 0.90) / Math.max(1, totW));
        var curTotalW = totW * scale;
        var curX = textAlign === "left" ? w * 0.05 : (w - curTotalW) / 2;
        var baselineY = h * 0.62;

        var curWord = 0, visWords = 0, prog = 0;
        for (var i = 1; i <= markers.length; i++) {
          var m = markers[i - 1];
          if (t < m.time) break;
          if (t >= m.time + m.duration) {
            visWords = i;
          } else {
            visWords = i - 1;
            prog = (t - m.time) / m.duration;
            curWord = i;
            break;
          }
        }

        // Optional pre-render pass (e.g. for Animator 3 in/out calculations)
        var prepass = null;
        if (typeof profile.beforeWords === 'function') {
          prepass = profile.beforeWords(t, words, markers, totalDur, Easings);
        }

        for (var j = 0; j < words.length; j++) {
          var wordStr = words[j];
          var ww = wWidths[j] * scale;
          var idx = j + 1;

          var contextInfo = {
            ctx: ctx,
            wordStr: wordStr,
            idx: idx,
            curWord: curWord,
            visWords: visWords,
            prog: prog,
            curX: curX,
            baselineY: baselineY,
            ww: ww,
            scale: scale,
            t: t,
            totalDur: totalDur,
            spaceW: spaceW,
            prepass: prepass,
            easings: Easings,
            profile: profile
          };

          ctx.save();
          if (typeof profile.renderWord === 'function') {
            profile.renderWord(ctx, contextInfo);
          } else {
            ctx.fillStyle = "#fff";
            ctx.fillText(wordStr, curX, baselineY);
          }
          ctx.restore();

          curX += ww + spaceW * scale;
        }
      }

      // Initial rest frame draw
      draw(restTime);

      // Playback loop on hover or autoplay
      var isAutoplay = btn.dataset.autoplay === 'true';
      var isHovered = false;
      var timer = 0;
      var rafId = null;

      function loop() {
        if (!isAutoplay && !isHovered) return;
        timer += 0.016;
        if (timer > totalDur) timer = 0;
        draw(timer);
        rafId = requestAnimationFrame(loop);
      }

      function startPlayback() {
        resize();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      }

      if (isAutoplay) {
        startPlayback();
      }

      btn.addEventListener('mouseenter', function () {
        if (!isAutoplay) {
          resize();
          isHovered = true;
          timer = 0;
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(loop);
        }
      });

      btn.addEventListener('mouseleave', function () {
        if (!isAutoplay) {
          isHovered = false;
          if (rafId) cancelAnimationFrame(rafId);
          draw(restTime);
        }
      });

      window.addEventListener('resize', function () {
        resize();
        if (isAutoplay) {
          if (!rafId) rafId = requestAnimationFrame(loop);
        } else if (!isHovered) {
          draw(restTime);
        }
      });

      // Forward click if preset is defined or delegate to parent
      btn.addEventListener('click', function () {
        var preset = profile.preset || btn.dataset.preset;
        if (preset && typeof window.runAnimator === 'function') {
          window.runAnimator(preset);
        } else {
          var parentCard = btn.closest ? btn.closest('.doc-card') : null;
          var applyBtn = parentCard ? parentCard.querySelector('.doc-apply-btn') : null;
          if (applyBtn) applyBtn.click();
        }
      });
    },

    /**
     * Start playing a specific animator on a standalone canvas (e.g. status toast)
     * @param {HTMLCanvasElement} canvas - Target canvas element
     * @param {number|string} animatorId - Profile ID to play
     */
    playOn: function (canvas, animatorId) {
      if (!canvas) return;
      var profile = profiles[String(animatorId)];
      if (!profile) return;

      AnimatorPreview.stop(canvas);

      var ctx = canvas.getContext('2d');
      var text = profile.text || "DING DONG POOKIE! SCRIB DOON";
      var words = text.trim().split(/\s+/).filter(Boolean);
      var markers = profile.markers || [
        { time: 0, duration: 0.33 },
        { time: 0.38, duration: 0.28 },
        { time: 0.73, duration: 0.36 },
        { time: 1.23, duration: 0.30 },
        { time: 1.56, duration: 0.32 }
      ];
      var totalDur = profile.totalDur !== undefined ? profile.totalDur : 2;
      var wordSpacing = profile.wordSpacing !== undefined ? profile.wordSpacing : 1;
      var textAlign = profile.textAlign || 'center';

      function resize() {
        var dpr = window.devicePixelRatio || 1;
        var rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      resize();

      function draw(t) {
        var w = canvas.clientWidth;
        var h = canvas.clientHeight;
        if (!w || !h) return;

        var dpr = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          resize();
        }

        ctx.clearRect(0, 0, w, h);
        ctx.globalAlpha = 1.0;

        var fontSize = Math.max(10, Math.min(14, h * 0.38));
        ctx.font = "600 " + fontSize + "px sans-serif";
        ctx.textBaseline = "alphabetic";

        var spaceW = ctx.measureText(" ").width * wordSpacing;
        var wWidths = words.map(function (item) { return ctx.measureText(item).width; });
        var totW = wWidths.reduce(function (a, b) { return a + b; }, 0) + (words.length - 1) * spaceW;
        var scale = Math.min(1.0, (w * 0.92) / Math.max(1, totW));
        var curTotalW = totW * scale;
        var curX = textAlign === "left" ? w * 0.04 : (w - curTotalW) / 2;
        var baselineY = h * 0.62;

        var curWord = 0, visWords = 0, prog = 0;
        for (var i = 1; i <= markers.length; i++) {
          var m = markers[i - 1];
          if (t < m.time) break;
          if (t >= m.time + m.duration) {
            visWords = i;
          } else {
            visWords = i - 1;
            prog = (t - m.time) / m.duration;
            curWord = i;
            break;
          }
        }

        var prepass = null;
        if (typeof profile.beforeWords === 'function') {
          prepass = profile.beforeWords(t, words, markers, totalDur, Easings);
        }

        for (var j = 0; j < words.length; j++) {
          var wordStr = words[j];
          var ww = wWidths[j] * scale;
          var idx = j + 1;

          var contextInfo = {
            ctx: ctx,
            wordStr: wordStr,
            idx: idx,
            curWord: curWord,
            visWords: visWords,
            prog: prog,
            curX: curX,
            baselineY: baselineY,
            ww: ww,
            scale: scale,
            t: t,
            totalDur: totalDur,
            spaceW: spaceW,
            prepass: prepass,
            easings: Easings,
            profile: profile
          };

          ctx.save();
          if (typeof profile.renderWord === 'function') {
            profile.renderWord(ctx, contextInfo);
          } else {
            ctx.fillStyle = "#fff";
            ctx.fillText(wordStr, curX, baselineY);
          }
          ctx.restore();

          curX += ww + spaceW * scale;
        }
      }

      var timer = 0;

      function loop() {
        timer += 0.016;
        if (timer > totalDur) timer = 0;
        draw(timer);
        canvas._animPreviewRafId = requestAnimationFrame(loop);
      }

      canvas._animPreviewResize = resize;
      window.addEventListener('resize', resize);
      canvas._animPreviewRafId = requestAnimationFrame(loop);
    },

    /**
     * Stop playing animation on a standalone canvas
     * @param {HTMLCanvasElement} canvas - Target canvas element
     */
    stop: function (canvas) {
      if (!canvas) return;
      if (canvas._animPreviewRafId) {
        cancelAnimationFrame(canvas._animPreviewRafId);
        canvas._animPreviewRafId = null;
      }
      if (canvas._animPreviewResize) {
        window.removeEventListener('resize', canvas._animPreviewResize);
        canvas._animPreviewResize = null;
      }
      try {
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      } catch (e) {}
    }
  };

  window.AnimatorPreview = AnimatorPreview;
})(window);
