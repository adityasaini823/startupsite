import { SceneManager } from "../Scene.js";

// Mock Three.js for testing
const mockThree = {
  Scene: jest.fn(() => ({
    add: jest.fn(),
    remove: jest.fn(),
    clear: jest.fn(),
    fog: null,
  })),
  PerspectiveCamera: jest.fn(() => ({
    aspect: 1,
    updateProjectionMatrix: jest.fn(),
    position: { z: 0 },
    rotation: { z: 0 },
  })),
  WebGLRenderer: jest.fn(() => ({
    setSize: jest.fn(),
    setPixelRatio: jest.fn(),
    setClearColor: jest.fn(),
    render: jest.fn(),
    dispose: jest.fn(),
    getPixelRatio: jest.fn(() => 1),
    shadowMap: { enabled: false, type: null },
    outputColorSpace: null,
    toneMapping: null,
    toneMappingExposure: 1,
  })),
  Group: jest.fn(() => ({
    add: jest.fn(),
    rotation: { x: 0, y: 0 },
  })),
  AmbientLight: jest.fn(() => ({})),
  DirectionalLight: jest.fn(() => ({
    position: { set: jest.fn() },
    castShadow: false,
    shadow: {
      mapSize: { width: 0, height: 0 },
      camera: { near: 0, far: 0, left: 0, right: 0, top: 0, bottom: 0 },
    },
  })),
  Clock: jest.fn(() => ({
    getElapsedTime: jest.fn(() => 0),
  })),
  Fog: jest.fn(),
  SRGBColorSpace: "srgb",
  ACESFilmicToneMapping: "aces",
  PCFSoftShadowMap: "pcf",
};

// Mock the Three.js module
jest.mock("three", () => mockThree);

describe("SceneManager", () => {
  let canvas;
  let sceneManager;

  beforeEach(() => {
    // Create mock canvas
    canvas = {
      width: 800,
      height: 600,
      getContext: jest.fn(() => ({})),
    };

    // Mock window dimensions
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1024,
    });
    Object.defineProperty(window, "innerHeight", {
      writable: true,
      configurable: true,
      value: 768,
    });

    // Mock devicePixelRatio
    Object.defineProperty(window, "devicePixelRatio", {
      writable: true,
      configurable: true,
      value: 2,
    });

    // Mock addEventListener
    window.addEventListener = jest.fn();

    sceneManager = new SceneManager(canvas);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Initialization", () => {
    test("should initialize successfully with valid canvas", async () => {
      const result = await sceneManager.init();

      expect(result).toBe(true);
      expect(sceneManager.scene).toBeDefined();
      expect(sceneManager.camera).toBeDefined();
      expect(sceneManager.renderer).toBeDefined();
      expect(sceneManager.cameraGroup).toBeDefined();
      expect(sceneManager.clock).toBeDefined();
    });

    test("should create scene with fog", async () => {
      await sceneManager.init();

      expect(mockThree.Scene).toHaveBeenCalled();
      expect(mockThree.Fog).toHaveBeenCalledWith(0x0f172a, 10, 50);
    });

    test("should create camera with correct parameters", async () => {
      await sceneManager.init();

      expect(mockThree.PerspectiveCamera).toHaveBeenCalledWith(
        75, // FOV
        1024 / 768, // Aspect ratio
        0.1, // Near
        100 // Far
      );
    });

    test("should create renderer with correct configuration", async () => {
      await sceneManager.init();

      expect(mockThree.WebGLRenderer).toHaveBeenCalledWith({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    });

    test("should setup lighting correctly", async () => {
      await sceneManager.init();

      expect(mockThree.AmbientLight).toHaveBeenCalledWith(0x6366f1, 0.4);
      expect(mockThree.DirectionalLight).toHaveBeenCalledWith(0x8b5cf6, 1);
    });

    test("should setup event listeners", async () => {
      await sceneManager.init();

      expect(window.addEventListener).toHaveBeenCalledWith(
        "mousemove",
        expect.any(Function)
      );
      expect(window.addEventListener).toHaveBeenCalledWith(
        "touchmove",
        expect.any(Function)
      );
    });
  });

  describe("Resize Handling", () => {
    beforeEach(async () => {
      await sceneManager.init();
    });

    test("should update camera aspect ratio on resize", () => {
      // Change window dimensions
      Object.defineProperty(window, "innerWidth", { value: 1920 });
      Object.defineProperty(window, "innerHeight", { value: 1080 });

      sceneManager.handleResize();

      expect(sceneManager.camera.aspect).toBe(1920 / 1080);
      expect(sceneManager.camera.updateProjectionMatrix).toHaveBeenCalled();
    });

    test("should update renderer size on resize", () => {
      Object.defineProperty(window, "innerWidth", { value: 1920 });
      Object.defineProperty(window, "innerHeight", { value: 1080 });

      sceneManager.handleResize();

      expect(sceneManager.renderer.setSize).toHaveBeenCalledWith(1920, 1080);
      expect(sceneManager.renderer.setPixelRatio).toHaveBeenCalledWith(2);
    });

    test("should handle resize when camera is not initialized", () => {
      sceneManager.camera = null;

      expect(() => sceneManager.handleResize()).not.toThrow();
    });

    test("should handle resize when renderer is not initialized", () => {
      sceneManager.renderer = null;

      expect(() => sceneManager.handleResize()).not.toThrow();
    });
  });

  describe("Animation and Rendering", () => {
    beforeEach(async () => {
      await sceneManager.init();
      // Mock requestAnimationFrame
      global.requestAnimationFrame = jest.fn((cb) => setTimeout(cb, 16));
    });

    test("should start render loop", () => {
      sceneManager.startRenderLoop();

      expect(sceneManager.isAnimating).toBe(true);
    });

    test("should stop render loop", () => {
      sceneManager.startRenderLoop();
      sceneManager.stop();

      expect(sceneManager.isAnimating).toBe(false);
    });
  });

  describe("Scene Management", () => {
    beforeEach(async () => {
      await sceneManager.init();
    });

    test("should add objects to scene", () => {
      const mockObject = { type: "Mesh" };

      sceneManager.addObject(mockObject);

      expect(sceneManager.scene.add).toHaveBeenCalledWith(mockObject);
    });

    test("should remove objects from scene", () => {
      const mockObject = { type: "Mesh" };

      sceneManager.removeObject(mockObject);

      expect(sceneManager.scene.remove).toHaveBeenCalledWith(mockObject);
    });

    test("should handle null objects gracefully", () => {
      expect(() => sceneManager.addObject(null)).not.toThrow();
      expect(() => sceneManager.removeObject(null)).not.toThrow();
    });
  });

  describe("Performance Monitoring", () => {
    beforeEach(async () => {
      await sceneManager.init();
    });

    test("should return current FPS", () => {
      const fps = sceneManager.getFPS();

      expect(typeof fps).toBe("number");
      expect(fps).toBeGreaterThanOrEqual(0);
    });

    test("should adjust quality for poor performance", () => {
      sceneManager.fps = 25; // Below 30 FPS threshold
      sceneManager.renderer.getPixelRatio = jest.fn(() => 2);

      sceneManager.adjustQualityForPerformance();

      expect(sceneManager.renderer.setPixelRatio).toHaveBeenCalledWith(1.6);
    });
  });

  describe("Scroll Updates", () => {
    beforeEach(async () => {
      await sceneManager.init();
    });

    test("should update camera position on scroll", () => {
      const initialY = sceneManager.camera.position.y;

      sceneManager.updateOnScroll(0.5);

      // Camera should move towards target position
      expect(sceneManager.camera.position.y).not.toBe(initialY);
      expect(sceneManager.camera.rotation.z).toBe(0.05);
    });

    test("should update lighting on scroll", () => {
      const initialIntensity = sceneManager.directionalLight.intensity;

      sceneManager.updateOnScroll(0.5);

      expect(sceneManager.directionalLight.intensity).toBe(1.25);
    });

    test("should handle scroll when camera is not initialized", () => {
      sceneManager.camera = null;

      expect(() => sceneManager.updateOnScroll(0.5)).not.toThrow();
    });
  });

  describe("Cleanup", () => {
    beforeEach(async () => {
      await sceneManager.init();
    });

    test("should dispose resources properly", () => {
      sceneManager.dispose();

      expect(sceneManager.isAnimating).toBe(false);
      expect(sceneManager.renderer.dispose).toHaveBeenCalled();
      expect(sceneManager.scene.clear).toHaveBeenCalled();
    });
  });
});
