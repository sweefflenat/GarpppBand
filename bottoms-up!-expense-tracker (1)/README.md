# Bottoms Up Band Manager

A modern, mobile-first web application for band management, featuring practice polling, setlist management, and expense tracking.

## 🚀 Getting Started Locally

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Git](https://git-scm.com/)

### 2. Setup
1. Create a new folder on your computer.
2. Recreate the file structure from this project and copy the code into the respective files.
3. Open your terminal/command prompt in that folder.
4. Install the dependencies:
   ```bash
   npm install
   ```

### 3. Configuration
The application uses Firebase for the backend. The configuration is located in `src/constants.ts`. 

**Where to find your Firebase API Key:**
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project.
3. Click the **Gear Icon** (Project settings).
4. Scroll down to **Your apps** and select the **Config** radio button.
5. Copy the values into `src/constants.ts`.

**Where to find your Gemini API Key (if needed):**
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API key** in the left sidebar.
3. For Vercel deployment, add it as an environment variable named `GEMINI_API_KEY`.

### 4. Run Development Server
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.

---

## 📤 How to Publish to GitHub

### Step 1: Initialize Git
In your project folder, run:
```bash
git init
git add .
git commit -m "Initial commit: Band Manager App"
```

### Step 2: Create a GitHub Repository
1. Go to [github.com](https://github.com/) and log in.
2. Click the **+** icon in the top right and select **New repository**.
3. Give it a name (e.g., `bottoms-up-manager`) and click **Create repository**.

### Step 3: Link and Push
Copy the commands from the "push an existing repository from the command line" section on GitHub:
```bash
git remote add origin https://github.com/YOUR_USERNAME/bottoms-up-manager.git
git branch -M main
git push -u origin main
```

---

## 🌐 How to Deploy (Make it Live)

We recommend using **Vercel** or **Netlify** for the easiest deployment:

1. Sign up for [Vercel](https://vercel.com/).
2. Click **Add New** > **Project**.
3. Import your GitHub repository.
4. Vercel will automatically detect it's a Vite/React app.
5. Click **Deploy**.
6. Your app will be live at a URL like `bottoms-up-manager.vercel.app`!

---

## 🛠 Tech Stack
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend**: Firebase (Firestore & Auth)
- **Build Tool**: Vite
