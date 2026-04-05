# Contributing to DetectAI

Thank you for your interest in contributing! Here's how to get started.

## Getting Started

1. **Fork** the repository and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/detectAI.git
   cd detectAI
   ```

2. **Install backend dependencies**:
   ```bash
   cd backend && npm install
   ```

3. **Start the backend**:
   ```bash
   node server.js
   # or: npm run dev  (uses nodemon for auto-reload)
   ```

4. **Open the frontend** by opening `frontend/index.html` in your browser.

5. **Load the Chrome extension**:
   - Go to `chrome://extensions`
   - Enable **Developer mode**
   - Click **Load unpacked** → select the `extension/` folder

## How to Contribute

### 🐛 Reporting Bugs
- Search [existing issues](https://github.com/akrun1/detectAI/issues) first.
- Use the **Bug Report** issue template.
- Include steps to reproduce and expected vs. actual behavior.

### 💡 Suggesting Features
- Open a [Feature Request](https://github.com/akrun1/detectAI/issues/new/choose).
- Explain the problem you're solving, not just the solution.

### 🔧 Submitting Pull Requests

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes with clear, focused commits.

3. Test your changes:
   - Backend: ensure `node server.js` starts without errors
   - Run `npm audit` and resolve any high/critical issues
   - Test the frontend and extension manually

4. Open a PR and fill out the PR template.

## Code Style Guidelines

- **JavaScript**: Use ES6+ features. Keep functions small and single-purpose.
- **Comments**: Write comments for non-obvious logic — especially for detection signal algorithms.
- **No secrets**: Never commit `.env` files, API keys, or credentials.
- **Naming**: Use `camelCase` for variables/functions, `UPPER_SNAKE_CASE` for constants.

## Detection Engine (`backend/detector.js`)

When adding or modifying detection signals:
- Add a clear JSDoc comment explaining what the signal measures and why it's indicative of AI text.
- Justify the weight you assign (all weights must sum to 1.0).
- Add the new signal to the `signals` array in `detectAI()`.

## Questions?

Open a [Discussion](https://github.com/akrun1/detectAI/discussions) or file an issue — happy to help!
