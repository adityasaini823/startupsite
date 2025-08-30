// Navigation component
export class Navigation {
  constructor() {
    this.mobileMenuButton = document.getElementById('mobile-menu-button');
    this.mobileMenu = document.getElementById('mobile-menu');
    this.mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    this.navLinks = document.querySelectorAll('.nav-link');
    this.isMenuOpen = false;
  }

  init() {
    this.setupMobileMenu();
    this.setupNavigation();
    this.setupScrollIndicator();
  }

  setupMobileMenu() {
    if (this.mobileMenuButton) {
      this.mobileMenuButton.addEventListener('click', () => {
        this.toggleMobileMenu();
      });
    }

    if (this.mobileMenuOverlay) {
      this.mobileMenuOverlay.addEventListener('click', () => {
        this.closeMobileMenu();
      });
    }
  }

  setupNavigation() {
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionIndex = parseInt(link.getAttribute('data-section'));
        this.scrollToSection(sectionIndex);
        this.closeMobileMenu();
      });
    });
  }

  setupScrollIndicator() {
    // Will be enhanced in later tasks
    console.log('Scroll indicator setup (placeholder)');
  }

  toggleMobileMenu() {
    this.isMenuOpen = !this.isMenuOpen;
    
    if (this.isMenuOpen) {
      this.openMobileMenu();
    } else {
      this.closeMobileMenu();
    }
  }

  openMobileMenu() {
    this.mobileMenu?.classList.add('open');
    this.mobileMenuOverlay?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  closeMobileMenu() {
    this.mobileMenu?.classList.remove('open');
    this.mobileMenuOverlay?.classList.remove('open');
    document.body.style.overflow = '';
    this.isMenuOpen = false;
  }

  scrollToSection(sectionIndex) {
    const targetY = sectionIndex * window.innerHeight;
    window.scrollTo({
      top: targetY,
      behavior: 'smooth'
    });
  }

  updateActiveSection(currentSection) {
    this.navLinks.forEach((link, index) => {
      if (index === currentSection) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }
}