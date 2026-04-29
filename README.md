# EduCheck Frontend 🎓

EduCheck is a real-time classroom monitoring and analytics platform designed to empower educators with data-driven insights into student engagement and attention patterns.

## 🚀 Features

- **Live Monitoring**: Real-time video analysis with sub-second latency using WebSockets.
- **AI-Powered Insights**: Automated session summaries and pedagogical recommendations powered by Google Gemini.
- **Analytics Dashboard**: Comprehensive visualization of attention timelines, engagement scores, and student counts.
- **Session History**: Persistent storage and management of past monitoring sessions.
- **Responsive Design**: Modern, glass-morphism UI built with Tailwind CSS and Framer Motion.

## 🛠 Tech Stack

- **Framework**: [React 18](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Package Manager**: [Bun](https://bun.sh/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)

## 🏁 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed on your machine.

### Installation

1. Install dependencies:
   ```bash
   bun install
   ```

2. Configure environment variables:
   Create a `.env` file in the root directory:
   ```env
   VITE_API_URL=http://localhost:8000/api
   VITE_WS_URL=ws://localhost:8000/ws
   ```

3. Start the development server:
   ```bash
   bun run dev
   ```

## 🏗 Project Structure

- `src/pages`: Application views (LiveSession, Analytics, History, etc.)
- `src/components`: Reusable UI components (Layout, Dashboard cards, Charts)
- `src/services`: API client and WebSocket configurations
- `src/contexts`: Global state management (Theme, Auth)

## 📄 License

This project is part of a research initiative. All rights reserved.
