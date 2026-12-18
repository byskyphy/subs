// Demo-mode docs.js — uses the extension's #status toast bar and real AnimatorPreview canvas engine
document.addEventListener('DOMContentLoaded', function () {
    var statusTimeoutId = null;

    function showStatus(msg, isError) {
        var status = document.getElementById('status');
        if (!status) return;

        if (statusTimeoutId) {
            clearTimeout(statusTimeoutId);
            statusTimeoutId = null;
        }

        if (!msg) {
            status.style.transform = 'translateY(100%)';
            return;
        }

        var color = isError ? '#ff6b6b' : '#90ee90';
        status.innerHTML = '<span style="color: ' + color + ';">' + msg + '</span>';

        var closeBtn = document.createElement('button');
        closeBtn.innerHTML = '&times;';
        closeBtn.setAttribute('aria-label', 'Close');
        closeBtn.style.cssText = 'position:absolute;top:50%;right:1rem;transform:translateY(-50%);background:transparent;border:none;color:hsl(var(--accent));font-size:1.5rem;cursor:pointer;';
        closeBtn.onclick = function () {
            status.style.transform = 'translateY(100%)';
            if (statusTimeoutId) {
                clearTimeout(statusTimeoutId);
                statusTimeoutId = null;
            }
        };
        status.insertBefore(closeBtn, status.firstChild);

        status.style.transform = 'translateY(0%)';

        statusTimeoutId = setTimeout(function () {
            status.style.transform = 'translateY(100%)';
            statusTimeoutId = null;
        }, 6000);
    }

    var docApplyBtns = document.querySelectorAll('.doc-apply-btn');
    docApplyBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var preset = this.getAttribute('data-preset') || 'animator preset';
            showStatus('In After Effects, this applies ' + preset + ' to your selected text layer(s).', false);
        });
    });

    if (window.AnimatorPreview) {
        window.AnimatorPreview.init();
    }
});
