document.addEventListener('DOMContentLoaded', function () {
  var statusContent = document.getElementById('statusContent');
  var toastCanvas = document.getElementById('statusCanvas');
  var previewBadge = document.getElementById('statusPreviewBadge');
  var statusTimeoutId = null;
  var previewTimeout = null;
  var pinnedAnimId = null;

  function showStatus(msg, isError) {
    if (window.AnimatorPreview && toastCanvas) {
      AnimatorPreview.stop(toastCanvas);
    }
    pinnedAnimId = null;
    document.body.classList.remove('toast-preview-mode');

    if (statusTimeoutId) {
      clearTimeout(statusTimeoutId);
      statusTimeoutId = null;
    }

    if (!msg) {
      if (statusContent) statusContent.innerHTML = '';
      document.body.classList.remove('has-toast');
      return;
    }

    var color = isError ? '#ff6b6b' : '#90ee90';
    statusContent.innerHTML = '';

    var closeBtn = document.createElement('button');
    closeBtn.className = 'status-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.onclick = function () {
      statusContent.innerHTML = '';
      document.body.classList.remove('has-toast');
      if (statusTimeoutId) {
        clearTimeout(statusTimeoutId);
        statusTimeoutId = null;
      }
    };

    var msgSpan = document.createElement('span');
    msgSpan.style.color = color;
    msgSpan.textContent = msg;

    statusContent.appendChild(closeBtn);
    statusContent.appendChild(msgSpan);
    document.body.classList.add('has-toast');

    statusTimeoutId = setTimeout(function () {
      statusContent.innerHTML = '';
      document.body.classList.remove('has-toast');
      statusTimeoutId = null;
    }, 6000);
  }

  function startToastPreview(animId) {
    if (previewTimeout) {
      clearTimeout(previewTimeout);
      previewTimeout = null;
    }
    if (statusTimeoutId) {
      clearTimeout(statusTimeoutId);
      statusTimeoutId = null;
    }
    if (previewBadge) {
      previewBadge.textContent = animId;
    }
    if (window.AnimatorPreview && toastCanvas) {
      document.body.classList.add('has-toast', 'toast-preview-mode');
      AnimatorPreview.playOn(toastCanvas, animId);
    }
  }

  function stopToastPreview(immediate) {
    if (previewTimeout) {
      clearTimeout(previewTimeout);
      previewTimeout = null;
    }
    var executeStop = function () {
      if (window.AnimatorPreview && toastCanvas) {
        AnimatorPreview.stop(toastCanvas);
      }
      pinnedAnimId = null;
      document.body.classList.remove('toast-preview-mode');
      if (!statusContent || !statusContent.textContent.trim()) {
        document.body.classList.remove('has-toast');
      }
    };
    if (immediate) {
      executeStop();
    } else {
      previewTimeout = setTimeout(executeStop, 60);
    }
  }

  // Tab switching logic
  var tabBtns = document.querySelectorAll('.tab-btn');
  var tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tabId = this.getAttribute('data-tab');
      tabBtns.forEach(function (b) { b.classList.remove('active'); });
      tabPanels.forEach(function (p) { p.classList.remove('active'); });

      this.classList.add('active');
      var target = document.getElementById(tabId);
      if (target) target.classList.add('active');

      stopToastPreview(true);
    });
  });

  // Files & Text tab buttons: show button description in #status toast
  document.querySelectorAll('#files button, #text button').forEach(function (button) {
    button.addEventListener('click', function () {
      var desc = this.getAttribute('title');
      if (desc) {
        showStatus(desc, false);
      }
    });
  });

  // Animate tab buttons: live canvas preview on hover (desktop) & tap/click (mobile)
  document.querySelectorAll('#animate button[data-animator]').forEach(function (btn) {
    var animId = btn.getAttribute('data-animator');

    btn.addEventListener('mouseenter', function () {
      startToastPreview(animId);
    });

    btn.addEventListener('mouseleave', function () {
      if (pinnedAnimId !== animId) {
        stopToastPreview(false);
      }
    });

    btn.addEventListener('click', function () {
      if (pinnedAnimId === animId) {
        stopToastPreview(true);
      } else {
        pinnedAnimId = animId;
        startToastPreview(animId);
      }
    });
  });

  // Footer right button: demo update check toast
  var updateBtn = document.querySelector('.footer-icon-right');
  if (updateBtn) {
    updateBtn.addEventListener('click', function (e) {
      e.preventDefault();
      showStatus('Checking for updates...', false);
      setTimeout(function () {
        showStatus('Subs is up to date (v1.0.5).', false);
      }, 650);
    });
  }
});
