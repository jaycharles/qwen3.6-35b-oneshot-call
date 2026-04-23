# Task 6 — WebRTC SDK: Consolidate Public API

## Objective

Consolidate `WebRTCEngine` and `SignalingClient` into a single `SignalingClient` class with a clean public API that the React client will consume. Remove the separate `WebRTCEngine` class — move its logic into `SignalingClient` as private methods/fields.

## Prerequisites

Task 5 must be complete (`SignalingClient` wraps `WebRTCEngine` with full signaling protocol).

## Acceptance Criteria

- SDK exports a single `SignalingClient` class (no more `WebRTCEngine` export).
- `WebRTCEngine` internals are fully private (prefixed with `_` or made `private`).
- Public API surface is minimal: 4 methods, 4 callbacks, 1 type.
- `client.connect()`: open WebSocket, join room, wait for call to start.
- `client.startCall(localStream)`: add local tracks, trigger SDP offer (caller path).
- `client.hangUp()`: end call, clean up everything.
- `client.disconnect()`: leave room, close connection.
- All methods return `Promise<void>` (except callbacks which are `void`).
- TypeScript types are exported: `ConnectionState`, `SignalingCallbacks`.
- The package builds successfully: `npm run build` produces `dist/index.js` and `dist/index.d.ts`.

## Implementation Details

### What changes

Take the `SignalingClient` from Task 5 and merge all `WebRTCEngine` fields and methods into it. The `WebRTCEngine` class definition is removed entirely.

### Public API

```ts
export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'calling';

export interface SignalingCallbacks {
  onStateChange?: (state: ConnectionState) => void;
  onRemoteStream?: (stream: MediaStream) => void;
  onCallEnded?: () => void;
  onError?: (msg: string) => void;
}
```

### Class signature

```ts
export class SignalingClient {
  private ws: WebSocket | null;
  private peerConnection: RTCPeerConnection | null;
  private localStream: MediaStream | null;
  private pendingICE: RTCIceCandidate[];
  private mode: 'callee-waiting' | 'active' | null;

  state: ConnectionState;
  roomId: string;
  username: string;
  isCaller: boolean | null;

  constructor(roomId: string, username: string, callbacks?: SignalingCallbacks);

  connect(): Promise<void>;
  startCall(localStream: MediaStream): Promise<void>;
  hangUp(): Promise<void>;
  disconnect(): Promise<void>;
}
```

### Field mapping from WebRTCEngine

| Old WebRTCEngine field | New SignalingClient field |
| ---------------------- | ------------------------- |
| `peerConnection`       | `peerConnection` (private) |
| `localStream`          | `localStream` (private)   |
| N/A (ontrack)          | Add `remoteStream` as a private field, feed to `onRemoteStream` callback |

### Method mapping

| Old WebRTCEngine method | New location |
| ----------------------- | ------------ |
| `createPeerConnection()` | Merged into `connect()` as a private `_createPeerConnection()` |
| `startLocalMedia()`      | Not needed in final API — the caller passes `MediaStream` to `startCall()` |
| `addTrack()` / `removeTrack()` | Private `_addTrack()` / `_removeTrack()` methods |
| `close()`               | Merged into `hangUp()` and `disconnect()` |

### `ontrack` → `onRemoteStream`

In `_createPeerConnection()`, set `ontrack` handler:

```ts
pc.ontrack = (event) => {
  if (event.streams[0]) {
    this.callbacks.onRemoteStream?.(event.streams[0]);
  }
};
```

### Export

Only export `SignalingClient`, `ConnectionState`, and `SignalingCallbacks`. Remove `WebRTCEngine` from exports.
