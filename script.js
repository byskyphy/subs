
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

