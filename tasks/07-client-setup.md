# Task 7 — React Client: Project Setup

## Objective

Create a Vite + React + TypeScript project that compiles, dev-serves, and displays a blank page. Add `@video/webrtc-sdk` as a local dependency.

## Prerequisites

Task 6 must be complete (the SDK package builds and exports `SignalingClient`).

## Acceptance Criteria

- `packages/client/` directory exists with a complete Vite + React + TypeScript setup.
- `package.json` has scripts: `dev`, `build`, `preview`.
- `npm install` at the monorepo root installs all dependencies (root `package.json` uses workspaces).
- `npm run build` at the monorepo root builds all packages.
- `npm run dev` in `packages/client` starts a dev server on `http://localhost:5173`.
- The dev server shows a page with the text "Hello".
- `packages/client` depends on `@video/webrtc-sdk` as a local file dependency.
- The project compiles without TypeScript errors.

## Implementation Details

### Monorepo root

Create a `package.json` at the project root (same level as `packages/`):

```json
{
  "name": "video-call",
  "private": true,
  "workspaces": [
    "packages/signaling-server",
    "packages/webrtc-sdk",
    "packages/client"
  ]
}
```

### package.json (packages/client)

```json
{
  "name": "@video/client",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@video/webrtc-sdk": "file:../webrtc-sdk",
    "react": "^18.3.0",
    "react-dom": "^18.3.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.4.0",
    "vite": "^5.4.0"
  }
}
```

### vite.config.ts

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
```

### tsconfig.json

Use the standard Vite React TypeScript tsconfig (equivalent to `npm create vite --template react-ts`).

### src/main.tsx

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### src/App.tsx

```tsx
function App() {
  return <div>Hello</div>;
}
export default App;
```

### index.html

Standard Vite HTML with `<div id="root"></div>`.

### Post-setup steps

Run `npm install` from the monorepo root to link all workspace packages.
