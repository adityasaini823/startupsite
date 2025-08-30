import * as THREE from "three";

// Scene management system
export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.cameraGroup = null;

    // Lighting
    this.directionalLight = null;
    this.ambientLight = null;

    // Animation properties
    this.clock = null;
    this.previousTime = 0;
    this.isAnimating = false;

    // Mouse tracking for parallax
    this.mouse = { x: 0, y: 0 };
    this.targetMouse = { x: 0, y: 0 };

    // Performance monitoring
    this.frameCount = 0;
    this.lastFPSUpdate = 0;
    this.fps = 60;
  }

  async init() {
    try {
      // Initialize Three.js components
      this.initScene();
      this.initCamera();
      this.initRenderer();
      this.initLighting();
      this.initEventListeners();

      // Initialize clock
      this.clock = new THREE.Clock();

      console.log("SceneManager initialized successfully");
      return true;
    } catch (error) {
      console.error("Failed to initialize SceneManager:", error);
      throw error;
    }
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0f172a, 10, 50);
  }

  initCamera() {
    // Create perspective camera
    this.camera = new THREE.PerspectiveCamera(
      75, // FOV
      window.innerWidth / window.innerHeight, // Aspect ratio
      0.1, // Near plane
      100 // Far plane
    );

    // Create camera group for parallax movement
    this.cameraGroup = new THREE.Group();
    this.cameraGroup.add(this.camera);
    this.scene.add(this.cameraGroup);

    // Position camera
    this.camera.position.z = 6;
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    // Configure renderer
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Set clear color to match background
    this.renderer.setClearColor(0x0f172a, 0);
  }

  initLighting() {
    // Ambient light for overall illumination
    this.ambientLight = new THREE.AmbientLight(0x6366f1, 0.4);
    this.scene.add(this.ambientLight);

    // Directional light for shadows and highlights
    this.directionalLight = new THREE.DirectionalLight(0x8b5cf6, 1);
    this.directionalLight.position.set(5, 5, 5);
    this.directionalLight.castShadow = true;

    // Configure shadow properties
    this.directionalLight.shadow.mapSize.width = 1024;
    this.directionalLight.shadow.mapSize.height = 1024;
    this.directionalLight.shadow.camera.near = 0.1;
    this.directionalLight.shadow.camera.far = 50;
    this.directionalLight.shadow.camera.left = -10;
    this.directionalLight.shadow.camera.right = 10;
    this.directionalLight.shadow.camera.top = 10;
    this.directionalLight.shadow.camera.bottom = -10;

    this.scene.add(this.directionalLight);
  }

  initEventListeners() {
    // Mouse movement for parallax effect
    window.addEventListener("mousemove", (event) => {
      this.targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    // Touch events for mobile parallax
    window.addEventListener("touchmove", (event) => {
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        this.targetMouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
        this.targetMouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
      }
    });
  }

  startRenderLoop() {
    this.isAnimating = true;
    this.animate();
  }

  animate() {
    if (!this.isAnimating) return;

    requestAnimationFrame(() => this.animate());

    const elapsedTime = this.clock.getElapsedTime();
    const deltaTime = elapsedTime - this.previousTime;
    this.previousTime = elapsedTime;

    // Update mouse parallax with smooth interpolation
    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

    // Apply parallax to camera group
    if (this.cameraGroup) {
      this.cameraGroup.rotation.y = this.mouse.x * 0.1;
      this.cameraGroup.rotation.x = this.mouse.y * 0.1;
    }

    // Update performance monitoring
    this.updatePerformanceMetrics(deltaTime);

    // Render the scene
    this.renderer.render(this.scene, this.camera);
  }

  updatePerformanceMetrics(deltaTime) {
    this.frameCount++;
    const now = performance.now();

    if (now - this.lastFPSUpdate >= 1000) {
      this.fps = Math.round(
        (this.frameCount * 1000) / (now - this.lastFPSUpdate)
      );
      this.frameCount = 0;
      this.lastFPSUpdate = now;

      // Adjust quality based on performance
      if (this.fps < 30) {
        this.adjustQualityForPerformance();
      }
    }
  }

  adjustQualityForPerformance() {
    // Reduce pixel ratio for better performance
    const currentPixelRatio = this.renderer.getPixelRatio();
    if (currentPixelRatio > 1) {
      this.renderer.setPixelRatio(Math.max(1, currentPixelRatio * 0.8));
      console.log("Adjusted pixel ratio for better performance");
    }
  }

  updateOnScroll(scrollProgress) {
    if (!this.camera) return;

    // Smooth camera movement based on scroll
    const targetY = scrollProgress * 10;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.1;

    // Rotate camera slightly based on scroll
    this.camera.rotation.z = scrollProgress * 0.1;

    // Update lighting intensity based on scroll
    if (this.directionalLight) {
      this.directionalLight.intensity = 1 + scrollProgress * 0.5;
    }
  }

  handleResize() {
    if (!this.camera || !this.renderer) return;

    // Update camera aspect ratio
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();

    // Update renderer size
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    console.log(
      "Scene resized to:",
      window.innerWidth,
      "x",
      window.innerHeight
    );
  }

  // Method to add objects to the scene
  addObject(object) {
    if (object && this.scene) {
      this.scene.add(object);
    }
  }

  // Method to remove objects from the scene
  removeObject(object) {
    if (object && this.scene) {
      this.scene.remove(object);
    }
  }

  // Get current FPS for performance monitoring
  getFPS() {
    return this.fps;
  }

  // Stop animation loop
  stop() {
    this.isAnimating = false;
  }

  dispose() {
    // Stop animation loop
    this.stop();

    // Dispose of renderer
    if (this.renderer) {
      this.renderer.dispose();
    }

    // Clear scene
    if (this.scene) {
      this.scene.clear();
    }

    console.log("SceneManager disposed");
  }
}
