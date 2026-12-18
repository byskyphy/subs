// --- Lazy Video Loading, Carousel Logic & YouTube Facade ---
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsIO = 'IntersectionObserver' in window;

  function loadVideo(video) {
    if (!video || !video.dataset.src) return false;
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = video.dataset.src;
    delete video.dataset.src;
    video.load();
    return true;
  }

  function safePlay(video) {
    if (!video) return;
    loadVideo(video);
    video.muted = true;
    const attemptPlay = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };
    if (video.readyState >= 2) {
      attemptPlay();
    } else {
      video.addEventListener('canplay', attemptPlay, { once: true });
      attemptPlay();
    }
  }

  // --- 1. Importing Captions Video Carousel ---
  const carouselSection = document.getElementById('feature-solutions');
  if (carouselSection) {
    const cards = carouselSection.querySelectorAll('.carousel-card');
    const videos = carouselSection.querySelectorAll('.feature-video');
    const tabs = carouselSection.querySelectorAll('.carousel-tab');
    const carouselContainer = carouselSection.querySelector('.carousel-container');
    const totalSlides = cards.length;
    let activeIdx = 0;
    let carouselTimer = null;
    let carouselInView = !supportsIO;

    function stopCarouselTimer() {
      if (carouselTimer) {
        clearInterval(carouselTimer);
        carouselTimer = null;
      }
    }

    function resetCarouselTimer() {
      stopCarouselTimer();
      if (prefersReducedMotion || !carouselInView) return;
      carouselTimer = setInterval(() => {
        activeIdx = (activeIdx + 1) % totalSlides;
        updateCarousel(false);
      }, 10000);
    }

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
          if (carouselInView) {
            loadVideo(video);
            video.currentTime = 0;
            safePlay(video);
          }
        } else {
          if (!video.paused) video.pause();
          if (video.readyState > 0) video.currentTime = 0;
        }
      });

      if (resetTimer) {
        resetCarouselTimer();
      }
    }

    const navigateLeft = (e) => {
      if (e) e.stopPropagation();
      activeIdx = (activeIdx + totalSlides - 1) % totalSlides;
      carouselInView = true;
      updateCarousel();
    };

    const navigateRight = (e) => {
      if (e) e.stopPropagation();
      activeIdx = (activeIdx + 1) % totalSlides;
      carouselInView = true;
      updateCarousel();
    };

    // Single clean click handler for cards (side cards jump directly, active card edge-clicks navigate)
    cards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();

        if (idx !== activeIdx) {
          activeIdx = idx;
          carouselInView = true;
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
          carouselInView = true;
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

        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
          if (deltaX < 0) {
            navigateRight();
          } else {
            navigateLeft();
          }
        }
      }, { passive: true });
    }

    // Observe carousel visibility so videos only load & play when scrolled into view
    if (supportsIO) {
      const carouselObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          carouselInView = entry.isIntersecting;
          const activeVideo = videos[activeIdx];
          if (carouselInView) {
            videos.forEach((v) => loadVideo(v));
            safePlay(activeVideo);
            resetCarouselTimer();
          } else {
            stopCarouselTimer();
            videos.forEach((v) => {
              if (!v.paused) v.pause();
            });
          }
        });
      }, { rootMargin: '250px 0px', threshold: 0.05 });

      carouselObserver.observe(carouselSection);
    }

    updateCarousel(false);
  }

  // --- 2. Word-Level Animation Banner Videos (Lazy Load + Viewport Play/Pause) ---
  const bannerVideos = document.querySelectorAll('.banner-video');
  if (bannerVideos.length > 0) {
    if (supportsIO) {
      const bannerObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            loadVideo(video);
            safePlay(video);
          } else if (!video.paused) {
            video.pause();
          }
        });
      }, { rootMargin: '200px 0px', threshold: 0.05 });

      bannerVideos.forEach((video) => bannerObserver.observe(video));
    } else {
      bannerVideos.forEach((video) => {
        loadVideo(video);
        safePlay(video);
      });
    }
  }

  // --- 3. Lightweight Click-to-Load YouTube Facade ---
  document.querySelectorAll('.youtube-facade').forEach((facade) => {
    facade.addEventListener('click', () => {
      const videoId = facade.dataset.videoId;
      if (!videoId) return;

      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      iframe.title = 'YouTube video player';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;

      facade.replaceWith(iframe);
    });
  });
});
