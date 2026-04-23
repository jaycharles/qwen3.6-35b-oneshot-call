# Task 1 — Signaling Server: Project Setup

## Objective

Create a working Node.js + TypeScript project for the WebSocket signaling server that compiles and runs.

## Prerequisites

None. This is the first task.

## Acceptance Criteria

- `packages/signaling-server/` directory exists with a `package.json` and `src/index.ts`.
- `tsconfig.json` is configured (strict mode, `module: "NodeNext"`, `outDir: "./dist"`, `rootDir: "./src"`, `target: "ES2022"`).
- `ws` package is listed as a dependency.
- `npm run build` compiles the project successfully (no TypeScript errors).
- `npm start` runs the server and prints `signaling server running on ws://localhost:3001` to stdout.
- Server listens on port `3001`.
- A client connecting via WebSocket receives a `{"type":"ready"}` message immediately.
- `SIGINT` gracefully closes the server.

## Implementation Details

### Directory structure

```
packages/signaling-server/
├── package.json
├── tsconfig.json
├── .gitignore
└── src/
    └── index.ts
```

### package.json

```json
{
  "name": "@video/signaling-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx watch src/index.ts"
  },
  "dependencies": {
    "ws": "^8.18.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "tsx": "^4.7.0",
    "@types/node": "^20.11.0"
  }
}
```

### tsconfig.json

Use strict mode, `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `outDir: "./dist"`, `rootDir: "./src"`, `target: "ES2022"`.

### src/index.ts

- Create a `ws.Server` on port `3001`.
- On each `connection`, immediately send `{"type":"ready"}`.
- Log `signaling server running on ws://localhost:3001` when listening starts.
- Handle `SIGINT` to close the server.

### .gitignore

Include `dist/`, `node_modules/`.
