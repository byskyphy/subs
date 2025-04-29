document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.feature-solutions .tab');
  const mediaElement = document.getElementById('solution-media');

  if (!tabs.length || !mediaElement) {
    console.warn('Tab elements or media element not found for feature solutions.');
    return; // Exit if essential elements aren't found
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

      // Update the media source
      const newMediaSrc = tab.dataset.media;
      if (newMediaSrc) {
        mediaElement.src = newMediaSrc;
        // Optional: Add a class for transition/animation on change
        mediaElement.classList.add('media-updated');
        setTimeout(() => mediaElement.classList.remove('media-updated'), 300); // Remove class after animation duration
      } else {
        console.warn('Clicked tab is missing data-media attribute.');
      }
    });
  });

  // Ensure the first tab's media is loaded initially if it's marked active in HTML
  const initialActiveTab = document.querySelector('.feature-solutions .tab.active');
  if (initialActiveTab) {
    const initialMediaSrc = initialActiveTab.dataset.media;
    if (initialMediaSrc) {
      mediaElement.src = initialMediaSrc;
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

