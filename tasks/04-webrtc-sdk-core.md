# Task 4 — WebRTC SDK: Core PeerConnection

## Objective

Build the foundational `RTCPeerConnection` management in the SDK: creation, local media access, track management, connection state, and remote track handling.

## Prerequisites

Task 3 must be complete (signaling server is running on port 3001 with rooms and message routing). The SDK package is independent — it does not need the server to be running to compile.

## Acceptance Criteria

- `packages/webrtc-sdk/` directory exists with `package.json`, `tsconfig.json`, and `src/index.ts`.
- SDK exports a `WebRTCEngine` class.
- `engine.createPeerConnection()` creates an `RTCPeerConnection` configured with a STUN server (`stun:stun.l.google.com:19302`).
- `engine.startLocalMedia()` calls `navigator.mediaDevices.getUserMedia({video:true,audio:true})` and returns a `MediaStream`.
- `engine.addTrack(track, kind)` adds a track to the peer connection.
- `engine.removeTrack(track, kind)` removes a track from the peer connection.
- `engine.close()` closes the peer connection and stops all local tracks.
- The SDK exposes a `state` field: `'disconnected' | 'connecting' | 'connected' | 'calling'`.
- The SDK exposes `onTrackAdded?: (stream: MediaStream) => void` — called when a remote track arrives.
- The SDK exposes `onICECandidate?: (candidate: RTCIceCandidate) => void` — called when a new ICE candidate is generated.
- A browser-environment guard: if `navigator.mediaDevices` is undefined, throw a descriptive error.

## Implementation Details

### Directory structure

```
packages/webrtc-sdk/
├── package.json
├── tsconfig.json
└── src/
    └── index.ts
```

### package.json

```json
{
  "name": "@video/webrtc-sdk",
  "version": "1.0.0",
  "type": "module",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": { "build": "tsc" },
  "devDependencies": {
    "typescript": "^5.4.0",
    "@types/node": "^20.11.0"
  }
}
```

### tsconfig.json

Same settings as Task 1: strict mode, `module: "NodeNext"`, `outDir: "./dist"`, `rootDir: "./src"`, `target: "ES2022"`.

### src/index.ts — WebRTCEngine class

```ts
export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'calling';

export interface WebRTCEngineCallbacks {
  onTrackAdded?: (stream: MediaStream) => void;
  onICECandidate?: (candidate: RTCIceCandidate) => void;
}
```

Public fields:

| Field              | Type                    | Description                          |
| ------------------ | ----------------------- | ------------------------------------ |
| `state`            | `ConnectionState`       | Current connection state             |
| `peerConnection`   | `RTCPeerConnection \| null` | The active peer connection      |
| `localStream`      | `MediaStream \| null`   | Local media stream                   |

Public methods:

| Method                       | Signature                                        | Description                              |
| ---------------------------- | ------------------------------------------------ | ---------------------------------------- |
| `createPeerConnection()`     | `() => Promise<void>`                            | Create RTCPeerConnection with STUN       |
| `startLocalMedia()`          | `() => Promise<MediaStream>`                     | Get user media, set localStream          |
| `addTrack(track, kind)`      | `(track: MediaTrack, kind: string) => void`      | Add track to peer connection             |
| `removeTrack(track, kind)`   | `(track: MediaTrack, kind: string) => void`      | Remove track from peer connection        |
| `close()`                    | `() => Promise<void>`                            | Close PC, stop local tracks              |

### `createPeerConnection()` implementation

- Create `RTCPeerConnection` with `{ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }`.
- Set `state = 'connecting'`.
- On `peerconnectionicecandidate`, call `onICECandidate(candidate)`.
- On `track`, if `event.streams[0]` exists, call `onTrackAdded(event.streams[0])`.
- On `connectionstatechange`, update `state`:
  - `'connected'` → `state = 'connected'`
  - `'disconnected'` or `'failed'` → `state = 'disconnected'`
- Set `state = 'connected'` when `peerconnectionstatechange` is `'connected'`.

### `startLocalMedia()` implementation

- Browser guard: `if (!navigator.mediaDevices) throw new Error('...')`.
- Call `getUserMedia({ video: true, audio: true })`.
- Set `state = 'connecting'`, then `state = 'connected'`.
- Return the stream.

### `addTrack()` / `removeTrack()`

- Add to / remove from `peerConnection.addTrack(track)` / `peerConnection.removeTrack(track)`.

### `close()`

- `peerConnection?.close()`, `localStream?.getTracks().forEach(t => t.stop())`, reset fields, set `state = 'disconnected'`.
