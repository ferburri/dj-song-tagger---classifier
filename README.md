<div align="center">

   ![Video Project 1](https://github.com/user-attachments/assets/0a989800-bffc-4227-add2-500c4b79c3f8)

# 🎵 DJ SONG TAGGER & CLASSIFIER
  
   **Automated metadata tagging for your entire music library.**

   [Report Bug](https://github.com/ferburri/dj-song-tagger---classifier/issues) · [Request Feature](https://github.com/ferburri/dj-song-tagger---classifier/issues?q=state%3Aopen%20label%3Aenhancement)

</div>

---

## 📖 About The Project

Organizing a massive music library manually is tedious. **AI Music Classifier** solves this by leveraging the power of the **AI** to analyze, classify, and tag your audio files automatically.

Whether you are a DJ, an archivist, or just a music lover, this tool ensures your library is perfectly sorted by genre, mood, and style.

### ✨ Key Features
* **Auto-Tagging:** Automatically fills in metadata for untagged tracks.
* **Smart Classification:** Detects genre, sub-genre, and mood using AI analysis.
* **Universal Compatibility:** Works with any standard music library structure.
* **High Precision:** Powered by AI multimodal capabilities.

---

## 🚀 Run Locally

Follow these steps to set up the project on your local machine.

### Prerequisites

* **Node.js**: (Version 18+ recommended)
* **Gemini API Key**: You need a valid API key from Google AI Studio.

### Installation

1.  **Clone the repository** (or download the files):
    ```bash
    git clone [https://github.com/your-username/your-repo-name.git](https://github.com/your-username/your-repo-name.git)
    cd your-repo-name
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a `.env.local` file in the root directory to store your credentials safely.
    ```bash
    cp .env.example .env.local
    ```
    Open the file and add your API key:
    ```env
    GEMINI_API_KEY=your_actual_api_key_here
    ```

4.  **Run the application**:
    ```bash
    npm run dev
    ```

The application will start, and you can begin processing your music library.

---

## 🛠️ Tech Stack

* **Runtime:** Node.js
* **AI Model:** Google Gemini API
* **Language:** JavaScript / TypeScript

---

<div align="center">
  <sub>Built with ❤️ for music lovers.</sub>
</div>
