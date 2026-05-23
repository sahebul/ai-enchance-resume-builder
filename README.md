# Resume Builder

A full-stack web application that allows users to build, customize, and generate high-quality resumes with AI enhancements.

## Project Structure

This repository is split into two main sections:

- `/client` - The frontend web application built with React and Vite.
- `/server` - The backend API built with Python, FastAPI, and Playwright for PDF generation.

---

## Client (Frontend)

The frontend is a modern web application designed for a seamless user experience, built with **React**, **Vite**, and styled with **Tailwind CSS**.

### Prerequisites

- Node.js (v16+ recommended)
- npm or yarn

### Getting Started

1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## Server (Backend)

The backend is built with **FastAPI** for high performance and uses **Playwright** to reliably generate PDF resumes from the frontend's HTML payload. It also includes an integration with an AI service for automatically enhancing and rewriting resume content.

### Prerequisites

- Python 3.8+
- Playwright browsers installed

### Getting Started

1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Set up a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
3. Install dependencies (make sure `fastapi`, `uvicorn`, `playwright`, `pydantic`, `python-dotenv` are installed):
   ```bash
   pip install -r requirements.txt
   ```
4. Install Playwright browsers (required for PDF generation):
   ```bash
   playwright install chromium
   ```
5. Set up your environment variables:
   - Create a `.env` file in the `server` directory and add your required keys (e.g., `OPENCODE_API_KEY`).
6. Start the server:
   ```bash
   uvicorn main:app --reload
   ```

## Features

- **Dynamic Preview**: Real-time resume preview with multiple professional themes.
- **AI Enhancement**: Automatically polish resume summaries, job descriptions, and skills using AI.
- **Pixel-Perfect PDF Export**: PDF generation powered by Playwright, preserving all styling, fonts, and layouts exactly as seen on screen.


![alt text](image-4.png)
![alt text](image-3.png)

