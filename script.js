document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.feature-solutions .tab');
  const mediaContainer = document.querySelector('.split-tabs-media');
  let currentMediaElement = document.getElementById('solution-media');

  if (!tabs.length || !mediaContainer) {
    console.warn('Tab elements or media container not found for feature solutions.');
    return; // Exit if essential elements aren't found
  }

  function createMediaElement(mediaType, src) {
    // Remove existing media element
    if (currentMediaElement) {
      currentMediaElement.remove();
    }

    let newMediaElement;
    
    if (mediaType === 'video') {
      // Create video element with autoplay attributes
      newMediaElement = document.createElement('video');
      newMediaElement.controls = true;
      newMediaElement.autoplay = true;
      newMediaElement.loop = true;
      newMediaElement.muted = true; // Required for autoplay in most browsers
      newMediaElement.playsInline = true;
      newMediaElement.style.width = '100%';
      newMediaElement.style.maxWidth = '420px';
      newMediaElement.style.borderRadius = '0.5rem';
      newMediaElement.style.boxShadow = '0 4px 20px rgba(32,119,255,0.12)';
      
      // Create source element for better browser compatibility
      const source = document.createElement('source');
      source.src = src;
      source.type = `video/${src.split('.').pop()}`;
      newMediaElement.appendChild(source);
    } else {
      // Default to image
      newMediaElement = document.createElement('img');
      newMediaElement.src = src;
      newMediaElement.alt = 'Subtitle Workflow Demo';
      newMediaElement.style.width = '100%';
      newMediaElement.style.maxWidth = '420px';
      newMediaElement.style.borderRadius = '0.5rem';
      newMediaElement.style.boxShadow = '0 4px 20px rgba(32,119,255,0.12)';
    }

    newMediaElement.classList.add('solution-media');
    mediaContainer.appendChild(newMediaElement);
    currentMediaElement = newMediaElement;
    
    return newMediaElement;
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Don't do anything if the clicked tab is already active
      if (tab.classList.contains('active')) {
        return;
      }

      // Remove active class from all tabs
      tabs.forEach(t => t.classList.remove('active'));

      // Add active class to the clicked tab
      tab.classList.add('active');

      // Get media source and type
      const mediaSrc = tab.dataset.media;
      const mediaType = tab.dataset.mediaType || 'image';

      if (mediaSrc) {
        createMediaElement(mediaType, mediaSrc);
      } else {
        console.warn('Clicked tab is missing data-media attribute.');
      }
    });
  });

  // Initialize first tab
  const initialActiveTab = document.querySelector('.feature-solutions .tab.active');
  if (initialActiveTab) {
    const mediaSrc = initialActiveTab.dataset.media;
    const mediaType = initialActiveTab.dataset.mediaType || 'image';
    if (mediaSrc) {
      createMediaElement(mediaType, mediaSrc);
    }
  }
});

// --- Modal Functionality ---
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('subscribe-modal');
    const openBtn = document.getElementById('open-subscribe-modal');
    const closeBtn = document.getElementById('close-subscribe-modal');

    // Function to open the modal
    const openModal = () => {
        if (modal) {
            modal.style.display = 'block';
            document.body.classList.add('modal-open'); // Prevent background scroll
        }
    };

    // Function to close the modal
    const closeModal = () => {
        if (modal) {
            modal.style.display = 'none';
            document.body.classList.remove('modal-open'); // Allow background scroll
        }
    };

    // Event listener for the open button
    if (openBtn) {
        openBtn.addEventListener('click', openModal);
    }

    // Event listener for the close button
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Event listener to close modal if clicked outside the content
    if (modal) {
        modal.addEventListener('click', (event) => {
            // Check if the click is directly on the modal background (not the content)
            if (event.target === modal) {
                closeModal();
            }
        });
    }

    // Optional: Close modal with the Escape key
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal && modal.style.display === 'block') {
            closeModal();
        }
    });
});

