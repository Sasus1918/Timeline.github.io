// Timeline Application JavaScript

class TimelineApp {
  constructor() {
    this.filterButtons = document.querySelectorAll('.filter-btn');
    this.eras = document.querySelectorAll('.era');
    this.events = document.querySelectorAll('.event');
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.setupIntersectionObserver();
    this.setupSmoothScrolling();
  }

  bindEvents() {
    // Filter button events
    this.filterButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleFilterClick(button);
      });
    });

    // Event hover effects
    this.events.forEach(event => {
      event.addEventListener('mouseenter', () => {
        this.handleEventHover(event, true);
      });
      
      event.addEventListener('mouseleave', () => {
        this.handleEventHover(event, false);
      });
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      this.handleKeyboardNavigation(e);
    });
  }

  handleFilterClick(clickedButton) {
    const era = clickedButton.dataset.era;
    
    // Update active button
    this.filterButtons.forEach(btn => btn.classList.remove('active'));
    clickedButton.classList.add('active');
    
    // Filter eras
    this.filterEras(era);
    
    // Smooth scroll to first visible era
    if (era !== 'all') {
      setTimeout(() => {
        const targetEra = document.getElementById(`era-${era}`);
        if (targetEra) {
          this.smoothScrollTo(targetEra);
        }
      }, 100);
    } else {
      // Scroll to top when showing all
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
    }
  }

  filterEras(selectedEra) {
    this.eras.forEach(era => {
      const eraType = era.dataset.era;
      
      if (selectedEra === 'all' || eraType === selectedEra) {
        era.classList.remove('hidden');
        era.style.display = 'block';
        
        // Animate in
        setTimeout(() => {
          era.style.opacity = '1';
          era.style.transform = 'translateY(0)';
        }, 50);
      } else {
        era.style.opacity = '0';
        era.style.transform = 'translateY(20px)';
        
        // Hide after animation
        setTimeout(() => {
          era.classList.add('hidden');
          era.style.display = 'none';
        }, 250);
      }
    });
  }

  handleEventHover(event, isHovering) {
    const marker = event.querySelector('.event__marker');
    const content = event.querySelector('.event__content');
    
    if (isHovering) {
      marker.style.transform = 'translateX(-50%) scale(1.2)';
      content.style.transform = 'translateY(-4px)';
    } else {
      marker.style.transform = 'translateX(-50%) scale(1)';
      content.style.transform = 'translateY(0)';
    }
  }

  setupIntersectionObserver() {
    // Create intersection observer for scroll animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);

    // Observe all events for scroll animations
    this.events.forEach(event => {
      event.style.opacity = '0';
      event.style.transform = 'translateY(30px)';
      event.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
      observer.observe(event);
    });
  }

  setupSmoothScrolling() {
    // Enhance smooth scrolling for internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          this.smoothScrollTo(target);
        }
      });
    });
  }

  smoothScrollTo(element) {
    const offsetTop = element.offsetTop - 100; // Account for sticky nav
    window.scrollTo({
      top: offsetTop,
      behavior: 'smooth'
    });
  }

  handleKeyboardNavigation(e) {
    // Handle keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch(e.key) {
        case '1':
          e.preventDefault();
          this.handleFilterClick(document.querySelector('[data-era="pionera"]'));
          break;
        case '2':
          e.preventDefault();
          this.handleFilterClick(document.querySelector('[data-era="comunicacion"]'));
          break;
        case '3':
          e.preventDefault();
          this.handleFilterClick(document.querySelector('[data-era="digital"]'));
          break;
        case '4':
          e.preventDefault();
          this.handleFilterClick(document.querySelector('[data-era="precision"]'));
          break;
        case '5':
          e.preventDefault();
          this.handleFilterClick(document.querySelector('[data-era="ia"]'));
          break;
        case '0':
          e.preventDefault();
          this.handleFilterClick(document.querySelector('[data-era="all"]'));
          break;
      }
    }
  }

  // Utility method to get current visible era
  getCurrentVisibleEra() {
    let visibleEra = null;
    const scrollPosition = window.scrollY + window.innerHeight / 2;

    this.eras.forEach(era => {
      if (!era.classList.contains('hidden')) {
        const eraTop = era.offsetTop;
        const eraBottom = eraTop + era.offsetHeight;
        
        if (scrollPosition >= eraTop && scrollPosition <= eraBottom) {
          visibleEra = era.dataset.era;
        }
      }
    });

    return visibleEra;
  }

  // Method to highlight current era in navigation
  updateActiveEraInNav() {
    const currentEra = this.getCurrentVisibleEra();
    if (currentEra) {
      this.filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.era === currentEra);
      });
    }
  }
}

// Utility functions for enhanced user experience

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function throttle(func, limit) {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new TimelineApp();
  
  // Add scroll listener for navigation highlighting (throttled)
  const throttledScrollHandler = throttle(() => {
    app.updateActiveEraInNav();
  }, 100);
  
  window.addEventListener('scroll', throttledScrollHandler);
  
  // Add resize listener for responsive adjustments (debounced)
  const debouncedResizeHandler = debounce(() => {
    // Recalculate positions if needed
    app.setupIntersectionObserver();
  }, 250);
  
  window.addEventListener('resize', debouncedResizeHandler);
  
  // Add loading animation
  document.body.classList.add('loaded');
  
  // Preload images for better performance
  const images = document.querySelectorAll('img[loading="lazy"]');
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.src; // Trigger load
          imageObserver.unobserve(img);
        }
      });
    });
    
    images.forEach(img => imageObserver.observe(img));
  }
});

// Add CSS class for loaded state
const style = document.createElement('style');
style.textContent = `
  body {
    opacity: 0;
    transition: opacity 0.3s ease-in-out;
  }
  
  body.loaded {
    opacity: 1;
  }
  
  @media (prefers-reduced-motion: reduce) {
    * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
    
    html {
      scroll-behavior: auto;
    }
  }
`;
document.head.appendChild(style);

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TimelineApp;
}