// Main application entry point
import { SceneManager } from './core/Scene.js';
import { AnimationController } from './animations/ScrollAnimations.js';
import { Navigation } from './ui/Navigation.js';
import { Performance } from './utils/Performance.js';

class App {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    this.sceneManager = null;
    this.animationController = null;
    this.navigation = null;
    this.performance = null;
    
    this.init();
  }

  async init() {
    try {
      // Initialize performance monitoring
      this.performance = new Performance();
      
      // Initialize 3D scene
      this.sceneManager = new SceneManager(this.canvas);
      await this.sceneManager.init();
      
      // Initialize animation controller
      this.animationController = new AnimationController(
        this.sceneManager.scene,
        this.sceneManager.camera
      );
      
      // Initialize navigation
      this.navigation = new Navigation();
      
      // Start the application
      this.start();
      
      console.log('NetRAWTech Portfolio initialized successfully');
    } catch (error) {
      console.error('Failed to initialize application:', error);
      this.handleInitError(error);
    }
  }

  start() {
    // Start the render loop
    this.sceneManager.startRenderLoop();
    
    // Initialize scroll animations
    this.animationController.init();
    
    // Setup navigation
    this.navigation.init();
    
    // Setup resize handling
    this.setupResizeHandler();
    
    // Setup scroll handling
    this.setupScrollHandler();
  }

  setupResizeHandler() {
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.sceneManager.handleResize();
        this.animationController.handleResize();
      }, 100);
    });
  }

  setupScrollHandler() {
    let scrollTimeout;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const scrollProgress = window.scrollY / (document.body.scrollHeight - window.innerHeight);
        this.sceneManager.updateOnScroll(scrollProgress);
        this.animationController.updateOnScroll(scrollProgress);
      }, 16); // ~60fps
    });
  }

  handleInitError(error) {
    // Fallback to 2D experience if WebGL fails
    console.warn('Falling back to 2D experience');
    
    // Hide canvas
    if (this.canvas) {
      this.canvas.style.display = 'none';
    }
    
    // Add fallback background
    document.body.style.background = 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)';
    
    // Initialize basic navigation and animations
    this.navigation = new Navigation();
    this.navigation.init();
    
    // Show content immediately
    const sections = document.querySelectorAll('.content-section');
    sections.forEach((section, index) => {
      setTimeout(() => {
        section.style.opacity = '1';
        section.style.transform = 'translateY(0)';
      }, index * 200);
    });
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new App();
});

// Handle page visibility changes for performance
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // Pause animations when page is hidden
    console.log('Page hidden - pausing animations');
  } else {
    // Resume animations when page is visible
    console.log('Page visible - resuming animations');
  }
});