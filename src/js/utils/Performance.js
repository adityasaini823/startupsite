// Performance monitoring and optimization
export class Performance {
  constructor() {
    this.fps = 0;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.isLowEndDevice = this.detectLowEndDevice();
  }

  detectLowEndDevice() {
    // Simple heuristics for low-end device detection
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) return true;
    
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : '';
    
    // Check for mobile devices or integrated graphics
    const isMobile = /Mobile|Android|iPhone|iPad/.test(navigator.userAgent);
    const isIntegratedGPU = /Intel|Integrated/.test(renderer);
    
    return isMobile || isIntegratedGPU || navigator.hardwareConcurrency < 4;
  }

  startMonitoring() {
    // Will be implemented in Task 10
    console.log('Performance monitoring started (placeholder)');
  }

  updateFPS() {
    const currentTime = performance.now();
    this.frameCount++;
    
    if (currentTime >= this.lastTime + 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
      this.frameCount = 0;
      this.lastTime = currentTime;
      
      // Adjust quality based on FPS
      if (this.fps < 30) {
        this.reduceQuality();
      } else if (this.fps > 55) {
        this.increaseQuality();
      }
    }
  }

  reduceQuality() {
    // Will be implemented in Task 10
    console.log('Reducing quality for better performance');
  }

  increaseQuality() {
    // Will be implemented in Task 10
    console.log('Increasing quality');
  }

  getRecommendedSettings() {
    return {
      particleCount: this.isLowEndDevice ? 200 : 500,
      shadowQuality: this.isLowEndDevice ? 'low' : 'high',
      antialiasing: !this.isLowEndDevice,
      postProcessing: !this.isLowEndDevice
    };
  }
}