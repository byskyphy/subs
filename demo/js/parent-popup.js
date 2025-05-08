class ParentPopup {
  constructor() {
    this.popup = this.createPopup();
    this.setupEventListeners();
  }

  createPopup() {
    const popup = document.createElement('div');
    popup.id = 'parent-popup';
    popup.innerHTML = `
      <div class="popup-content">
        <div class="popup-message"></div>
        <div class="popup-gif"></div>
      </div>
    `;
    document.body.appendChild(popup);
    return popup;
  }

  show(message, options = {}) {
    const { 
      type = 'info',
      position = { x: 0, y: 0 },
      gif = null,
      duration = 2000,
      iframeRect = null
    } = options;
    
    // Hide any existing popup immediately
    this.hide();

    // Set message and type
    this.popup.querySelector('.popup-message').textContent = message;
    this.popup.className = `popup ${type}`;

    // Set GIF if provided
    const gifContainer = this.popup.querySelector('.popup-gif');
    if (gif) {
      gifContainer.innerHTML = `<img src="assets/gifs/${gif}" alt="Demo">`;
      gifContainer.style.display = 'block';
    } else {
      gifContainer.style.display = 'none';
    }

    // Position the popup with iframe context
    this.positionPopup({
      ...position,
      iframeRect: iframeRect || this.getIframeRect()
    });

    // Force reflow to ensure the popup is in the DOM with new content
    void this.popup.offsetHeight;
    
    // Show with animation after a small delay to allow positioning to take effect
    requestAnimationFrame(() => {
      this.popup.classList.add('visible');
    });

    // Auto-hide
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.hide();
    }, duration);
  }


  positionPopup({ x, y, iframeRect = null }) {
    if (!iframeRect) {
      // If no iframe rect provided, try to find the iframe
      const iframe = document.querySelector('iframe');
      iframeRect = iframe ? iframe.getBoundingClientRect() : null;
    }

    // Get popup dimensions
    const popupRect = this.popup.getBoundingClientRect();
    const popupWidth = 320; // Max width from CSS
    const popupHeight = popupRect.height || 100; // Fallback height if not rendered yet
    const offset = 10; // Space between button and popup
    
    // Calculate position relative to iframe if available
    let finalX, finalY;
    
    if (iframeRect) {
      // Position relative to iframe
      finalX = iframeRect.left + x + offset;
      finalY = iframeRect.top + y;
      
      // Check if popup would go off the right edge of the viewport
      if (finalX + popupWidth > window.innerWidth - 20) {
        // Position to the left of the button instead
        finalX = iframeRect.left + x - popupWidth - offset;
      }
      
      // Ensure popup doesn't go off the left edge
      finalX = Math.max(20, finalX);
      
      // Check if popup would go off the bottom of the viewport
      if (finalY + popupHeight > window.innerHeight - 20) {
        // Move up by the amount it would go off screen
        finalY = iframeRect.top + y - popupHeight - offset;
      }
      
      // Ensure popup doesn't go above the viewport
      finalY = Math.max(20, finalY);
    } else {
      // Fallback to viewport-relative positioning if no iframe found
      finalX = x + offset;
      finalY = y;
      
      // Check viewport boundaries
      if (finalX + popupWidth > window.innerWidth - 20) {
        finalX = x - popupWidth - offset;
      }
      if (finalY + popupHeight > window.innerHeight - 20) {
        finalY = window.innerHeight - popupHeight - 20;
      }
      finalY = Math.max(20, finalY);
    }
    
    // Apply the final position
    this.popup.style.left = `${Math.round(finalX)}px`;
    this.popup.style.top = `${Math.round(finalY)}px`;
  }


  hide() {
    this.popup.classList.remove('visible');
  }


  getIframeRect() {
    const iframe = document.querySelector('iframe');
    return iframe ? iframe.getBoundingClientRect() : null;
  }

  setupEventListeners() {
    // Listen for messages from iframe
    window.addEventListener('message', (event) => {
      if (event.data.type === 'showPopup') {
        this.show(event.data.message, {
          ...event.data.options,
          iframeRect: this.getIframeRect()
        });
      }
    });
    
    // Update iframe rect on window resize
    window.addEventListener('resize', () => {
      this.iframeRect = this.getIframeRect();
    });
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.parentPopup = new ParentPopup();
});
