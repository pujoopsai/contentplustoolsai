<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Content + (by Pujoops)

Senior Content Architect & Growth Strategist with a savage minimalist edge. This application is a full-stack web application built with React, Vite, and Express, integrated with Google's Gemini AI.

## 🚀 Features

- **AI Integration**: Powered by Google Gemini for advanced content strategies.
- **Full-Stack**: Express backend with Vite frontend.
- **Deployment Ready**: Configured for Vercel and Firebase.
- **Modern UI**: Built with Tailwind CSS and Framer Motion.

## 🛠️ Local Development

### Prerequisites

- Node.js (v18 or higher)
- npm

### Setup

1. **Clone the repository**:
   ```bash
   git clone <your-github-repo-url>
   cd <repo-name>
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Run the application**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## 📦 Deployment

### Vercel

This project is pre-configured for Vercel. 
1. Connect your GitHub repository to Vercel.
2. Add `GEMINI_API_KEY` to the project's Environment Variables in the Vercel dashboard.
3. Deploy!

### Firebase

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login to Firebase: `firebase login`
3. Initialize your project: `firebase init` (if not already done)
4. Deploy: `npm run deploy`

## 📄 License

MIT
