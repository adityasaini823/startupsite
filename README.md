# NetRAWTech Professional Portfolio

A professional Three.js portfolio website showcasing our development services in mobile, web, testing, and DevOps.

## Features

- **Immersive 3D Experience**: Interactive Three.js scenes with service-specific 3D objects
- **Smooth Animations**: GSAP-powered scroll animations and micro-interactions
- **Professional Design**: Glass-morphism UI with modern color palette
- **Responsive**: Optimized for desktop, tablet, and mobile devices
- **Performance Optimized**: Automatic quality adjustment based on device capabilities
- **Accessible**: WCAG compliant with keyboard navigation and screen reader support

## Technology Stack

- **Frontend**: Vanilla JavaScript (ES6 modules)
- **3D Engine**: Three.js
- **Animations**: GSAP (GreenSock)
- **Styling**: Tailwind CSS + Custom CSS
- **Build Tool**: Vite
- **Performance**: Web Workers for heavy computations

## Development

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd netrawtech-portfolio

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── js/
│   ├── core/           # Three.js scene management
│   ├── objects/        # 3D objects for services
│   ├── animations/     # Animation controllers
│   ├── ui/            # UI components
│   └── utils/         # Utilities and helpers
├── styles/
│   ├── base.css       # Base styles and variables
│   ├── components.css # Component styles
│   └── animations.css # Animation definitions
└── assets/            # Images, models, fonts
```

## Services Showcased

1. **Mobile Development** - React Native, Flutter, iOS, Android
2. **Web Development** - React, Vue.js, Node.js, TypeScript
3. **QA & Testing** - Selenium, Jest, Cypress, Playwright
4. **DevOps & Cloud** - AWS, Docker, Kubernetes, Terraform

## Performance Features

- Automatic device capability detection
- Progressive quality adjustment
- Lazy loading of 3D assets
- Memory management and cleanup
- 60fps target with graceful degradation

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## License

© 2024 NetRAWTech. All rights reserved.