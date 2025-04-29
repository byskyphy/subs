document.addEventListener('DOMContentLoaded', function() {
    const footer = document.querySelector('.panel-footer');
    // Select the last letter span (19th child overall)
    const lastLetter = document.querySelector('.panel-footer .footer-letter:nth-child(19)');

    if (footer && lastLetter) {
        // Initial trigger on hover
        footer.addEventListener('mouseenter', () => {
            // Add class to start animation if not already running
            if (!footer.classList.contains('animate-wave')) {
                 footer.classList.add('animate-wave');
            }
        });

        // Listener for when the *last* letter finishes animating
        lastLetter.addEventListener('animationend', (event) => {
            // Ensure we only react to the animation ending on the last letter itself
            // and that the animation completing is 'waveScale'
            if (event.target === lastLetter && event.animationName === 'waveScale') {
                // Check if the mouse is still over the footer
                if (footer.matches(':hover')) {
                    // Restart the animation
                    footer.classList.remove('animate-wave');
                    void footer.offsetHeight; // Force reflow
                    footer.classList.add('animate-wave');
                } else {
                    // Mouse left during animation, just remove the class
                    footer.classList.remove('animate-wave');
                }
            }
        });

        // Cleanup if mouse leaves the footer area
        footer.addEventListener('mouseleave', () => {
            footer.classList.remove('animate-wave');
        });
    }
});
