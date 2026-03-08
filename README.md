# 🛠️ JSON Verify Pro

A powerful, fast, and feature-rich JSON validator and formatting tool built with Angular.
It goes beyond simple parsing by offering advanced features like automatic schema generation, tolerant JSON fixing, detailed node analysis, and much more.

## ✨ Features

- **✅ Real-time Validation:** Validates JSON as you type with detailed, user-friendly error messages that explain exactly _what_ went wrong.
- **🪄 Auto-Fixer (`json5`):** Tired of invalid JSON? One click to fix trailing commas, unquoted keys, single quotes, and remove comments.
- **🧹 Format & Compact:** Prettify or minify your JSON data with a single click.
- **📊 Deep Analysis:** Analyzes JSON structure in real-time. Calculates size in bytes, item counts, data types, and lets you drill down into nested objects and arrays.
- **📂 File Operations:** Upload local `.json` or `.txt` files directly into the editor and download the processed output back to your machine.
- **🧩 Schema Generation:** Automatically infers and generates a valid JSON Schema based on the data you provide.
- **🌓 Dark Mode:** Beautiful, high-contrast dark mode enabled by default for eye comfort (with a light mode option).
- **🌐 Bilingual:** Full interface support for English and Portuguese (PT-BR).
- **📋 Clipboard Support:** Quickly copy the JSON or the inferred Schema with 1 click.

## 🚀 Tech Stack

- **Framework:** Angular 19+ (Signal-based components)
- **Styling:** SCSS
- **JSON Parsing:** Native `JSON` + `json5` (for relaxed parsing and fixing)
- **Testing:** Vitest

## 💻 Getting Started

### Prerequisites

You need [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/json-verify-pro.git
   cd json-verify-pro
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm start
   ```

4. Open your browser and navigate to `http://localhost:4200/`.

## 🧪 Testing

The project includes an automated test suite verifying core capabilities, especially the `fixJson` auto-fixer.

To run the unit tests via Vitest:

```bash
npm test
```

## 🏗️ Building for Production

To generate an optimized production build:

```bash
npm run build
```

The compiled files will be located in the `dist/json-verify-pro/` directory, ready to be deployed to any static host (Vercel, Netlify, GitHub Pages, etc.).

## 📜 License

This project is licensed under the MIT License.
