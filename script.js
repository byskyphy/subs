// --- Carousel Logic for Importing Captions Section ---
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pause autoplay looping videos when user prefers reduced motion
  if (prefersReducedMotion) {
    document.querySelectorAll('.banner-video').forEach((video) => {
      video.removeAttribute('autoplay');
      video.pause();
    });
  }

  const carouselSection = document.getElementById('feature-solutions');
  if (carouselSection) {
    const cards = carouselSection.querySelectorAll('.carousel-card');
    const videos = carouselSection.querySelectorAll('.feature-video');
    const tabs = carouselSection.querySelectorAll('.carousel-tab');
    const carouselContainer = carouselSection.querySelector('.carousel-container');
    const totalSlides = cards.length;
    let activeIdx = 0;
    let carouselTimer = null;

    function updateCarousel(resetTimer = true) {
      cards.forEach((card, idx) => {
        card.classList.remove('active', 'left', 'right');
        if (idx === activeIdx) {
          card.classList.add('active');
        } else if (idx === (activeIdx + 1) % totalSlides) {
          card.classList.add('right');
        } else if (idx === (activeIdx + totalSlides - 1) % totalSlides) {
          card.classList.add('left');
        }
      });
      tabs.forEach((tab, idx) => {
        const isActive = idx === activeIdx;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-pressed', String(isActive));
      });
      videos.forEach((video, idx) => {
        if (idx === activeIdx) {
          video.currentTime = 0;
          if (!prefersReducedMotion) {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {});
            }
          }
        } else {
          video.pause();
          video.currentTime = 0;
        }
      });
      if (resetTimer && !prefersReducedMotion) {
        resetCarouselTimer();
      }
    }

    function resetCarouselTimer() {
      if (carouselTimer) clearInterval(carouselTimer);
      if (prefersReducedMotion) return;
      carouselTimer = setInterval(() => {
        activeIdx = (activeIdx + 1) % totalSlides;
        updateCarousel(false);
      }, 10000);
    }

    const navigateLeft = (e) => {
      if (e) e.stopPropagation();
      activeIdx = (activeIdx + totalSlides - 1) % totalSlides;
      updateCarousel();
    };

    const navigateRight = (e) => {
      if (e) e.stopPropagation();
      activeIdx = (activeIdx + 1) % totalSlides;
      updateCarousel();
    };

    // Single clean click handler for cards (side cards jump directly, active card edge-clicks navigate)
    cards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();

        if (idx !== activeIdx) {
          activeIdx = idx;
          updateCarousel();
          return;
        }

        const rect = card.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const cardWidth = rect.width;
        const zoneWidth = cardWidth * 0.4;

        if (clickX < zoneWidth) {
          navigateLeft();
        } else if (clickX > cardWidth - zoneWidth) {
          navigateRight();
        }
      });
    });

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        if (idx !== activeIdx) {
          activeIdx = idx;
          updateCarousel();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (!carouselSection.contains(document.activeElement)) return;
      if (e.key === 'ArrowLeft') {
        navigateLeft();
      } else if (e.key === 'ArrowRight') {
        navigateRight();
      }
    });

    const leftNav = carouselSection.querySelector('.left-nav');
    const rightNav = carouselSection.querySelector('.right-nav');
    if (leftNav) leftNav.addEventListener('click', navigateLeft);
    if (rightNav) rightNav.addEventListener('click', navigateRight);

    // Touch swipe support on mobile
    if (carouselContainer) {
      let touchStartX = 0;
      let touchStartY = 0;

      carouselContainer.addEventListener('touchstart', (e) => {
        if (e.changedTouches.length === 1) {
          touchStartX = e.changedTouches[0].clientX;
          touchStartY = e.changedTouches[0].clientY;
        }
      }, { passive: true });

      carouselContainer.addEventListener('touchend', (e) => {
        if (e.changedTouches.length !== 1) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        const deltaY = e.changedTouches[0].clientY - touchStartY;

        // Only trigger slide change on clearly horizontal swipes
        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
          if (deltaX < 0) {
            navigateRight();
          } else {
            navigateLeft();
          }
        }
      }, { passive: true });
    }

    updateCarousel();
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

