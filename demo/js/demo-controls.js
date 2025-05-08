document.addEventListener('DOMContentLoaded', () => {
  // Button click handler
  document.querySelectorAll('button').forEach(button => {
    if (!button.classList.contains('tab-btn')) { // Skip tab buttons
      button.addEventListener('click', function(e) {
        const buttonTitle = this.getAttribute('title');
        const buttonRect = this.getBoundingClientRect();
        
        // Calculate position relative to the iframe
        // Get the button's position relative to the viewport
        const popupX = buttonRect.left;
        const popupY = buttonRect.top;
        
        // Send message to parent
        window.parent.postMessage({
          type: 'showPopup',
          message: buttonTitle,
          options: {
            type: 'success',
            position: {
              x: popupX,
              y: popupY
            },
            // You can add a GIF later: gif: `${this.id}.gif`
            duration: 2000
          }
        }, '*');
      });
    }
  });

  // Tab switching logic
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      // Remove active from all buttons
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      // Hide all panels
      document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
      // Add active to clicked button
      this.classList.add('active');
      // Show corresponding panel
      const tab = this.getAttribute('data-tab');
      document.getElementById(tab).classList.add('active');
    });
  });
});
