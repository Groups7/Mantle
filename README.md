# Group7 Tools Hub

A comprehensive React frontend for productivity tools with dark mode support.

## 🚀 Features

- **Modern UI**: Clean, professional design with Group7 branding
- **Dark Mode**: Toggle between light and dark themes with persistence
- **Responsive Design**: Works seamlessly across all devices
- **7 Professional Tools**: Site Builder, AI Proposal Writer, Content Planner, HR Leave Tracker, Email Signature, Onboarding Checklist, AI Post Generator
- **Smooth Animations**: GSAP-powered transitions and micro-interactions
- **API Integration**: React Query for efficient data fetching

## 🎨 Dark Mode

The application includes a comprehensive dark mode implementation:

### Features
- **Theme Toggle**: Sun/moon icon in the top navigation
- **Automatic Detection**: Respects system preference on first visit
- **Persistent Settings**: Theme choice saved in localStorage
- **Smooth Transitions**: All theme changes are animated
- **Complete Coverage**: Every component supports both themes

### Usage
Click the theme toggle button in the top-right corner of the application to switch between light and dark modes. Your preference will be remembered across sessions.

## 🛠️ Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** with custom dark mode support
- **React Router** for navigation
- **React Query** for API state management
- **GSAP** for animations
- **Heroicons** for consistent iconography

## 🏃‍♂️ Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📱 Supported Tools

1. **One Page Site Builder** - Drag-and-drop website creation
2. **AI Proposal Writer** - Generate professional proposals
3. **Calendar Content Planner** - Schedule and organize content
4. **HR Leave Tracker** - Manage employee leave requests
5. **Email Signature** - Create branded email signatures
6. **Onboarding Checklist** - Streamline employee onboarding
7. **AI Post Generator** - Generate social media content

## 🎯 Design System

The application uses a cohesive design system with:
- **Primary Colors**: Professional blue gradients
- **Secondary Colors**: Sophisticated gray scales
- **Semantic Colors**: Success, warning, and error states
- **Typography**: Inter font family for optimal readability
- **Shadows**: Layered shadow system for depth

## 🔧 Configuration

### Environment Variables
Create a `.env` file based on `.env.example`:
```
VITE_API_BASE_URL=http://localhost:8000
```

### Theme Customization
Modify `tailwind.config.js` to customize colors and themes.

## 📈 Performance

- **Fast Builds**: Vite-powered development and production builds
- **Optimized Assets**: Automatic code splitting and tree shaking
- **Efficient Updates**: React Query for smart data caching
- **Smooth Animations**: Hardware-accelerated GSAP animations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

© 2025 Group7. All rights reserved.
