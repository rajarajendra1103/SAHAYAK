# 🧘 Sahayak (सहायक) - Your AI Educational Architect

Sahayak is a premium, AI-powered educational platform designed to help educators and students transform abstract concepts into interactive, visual, and personalized learning experiences.

![Project Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Tech Stack](https://img.shields.io/badge/Stack-React%20+%20Vite%20+%20AI-6366f1)

---

## 🚀 Vision
To bridge the gap between traditional syllabus and modern student engagement using the power of Large Language Models (LLMs) and interactive visualization tools.

---

## ✨ Key Features

### 🧩 Input Hub (Neural Core)
*   **Syllabus Analysis**: Upload or paste syllabus content to extract topics, skills, and objectives.
*   **Lesson Intelligence**: Deep-dive into specific topics to generate structured lesson plans automatically.

### 🎨 Digital Board
*   **AI Shape Generation**: Type "Draw a triangle with 5cm base" and watch the AI illustrate it with labels and measurements.
*   **Interactive Geometry**: Native support for rulers, protractors, and mathematical symbols.
*   **Canvas History**: Undo/Redo support for all drawings and annotations.

### 📝 Smart Content Generators
*   **Worksheet Generator**: Create custom practice sheets with diverse question types (MCQ, Short Answer, True/False).
*   **Local Stories**: Generate culturally relevant stories, letters, and diary entries to teach complex concepts.
*   **Visual Aids**: Turn text into flowcharts, cycles, and diagrams (Tree, Flow, Block) using AI.

### 🎓 Learning & Search
*   **Smart Dictionary**: Explains complex terms using age-appropriate analogies.
*   **Media Search**: Safe, student-friendly educational search powered by YouTube API.
*   **Live Tests**: Instant assessment tools with progress tracking.

---

## 🛠️ Tech Stack
*   **Core**: React 19 + Vite 7
*   **AI Engine**: Groq (Llama-3 Models) / Gemini
*   **Visualization**: Konva.js / React-Konva
*   **Animations**: Framer Motion
*   **Document Export**: jsPDF + jsPDF-AutoTable
*   **Icons**: Lucide React
*   **Storage**: LocalStorage + Firebase

---

## ⚙️ Setup & Installation

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (Version 18+) installed on your machine.

### 2. Clone the Project
```bash
git clone <repository-url>
cd Sahayak
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Environment Variables
Create a `.env` file in the root directory and add your API keys:
```env
VITE_GROQ_API_KEY=your_groq_api_key_here
VITE_YOUTUBE_API_KEY=your_youtube_api_key_here
```

### 5. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 📂 Project Structure
*   `src/pages/`: Main feature modules (DigitalBoard, InputHub, etc.)
*   `src/services/`: AI logic and external API integrations.
*   `src/components/`: Reusable UI elements.
*   `src/hooks/`: Custom React hooks (LocalStorage, etc.)
*   `public/`: Static assets and icons.

---

## 📱 Mobile Support
Sahayak includes a **Floating Unique Dock Navigation** for a premium mobile experience, featuring glassmorphism effects and optimized touch controls.

---

## 📄 License
This project is private and intended for educational research purposes.

---
*Built with ❤️ for the future of education.*
