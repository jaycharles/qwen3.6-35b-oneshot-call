# Task 5 — WebRTC SDK: Signaling Protocol

## Objective

Wire the `WebRTCEngine` from Task 4 with WebSocket signaling to handle the full WebRTC negotiation flow: SDP offer/answer exchange and ICE trickle.

## Prerequisites

Task 4 must be complete (`WebRTCEngine` class exists with `createPeerConnection`, `startLocalMedia`, `addTrack`, `close`). The signaling server (Tasks 1-3) must be running on port 3001.

## Acceptance Criteria

- SDK exports a `SignalingClient` class that wraps `WebRTCEngine` and manages WebSocket + WebRTC.
- `client.connect()` opens a WebSocket to `ws://localhost:3001`, sends `join`, and waits for the call to start.
- On receiving `call-started` as caller, the SDK automatically creates and sends an SDP offer.
- On receiving `call-started` as callee, the SDK waits for the incoming offer, then creates and sends an answer.
- On receiving `call-offer`, the SDK sets the remote description and creates an answer.
- On receiving `call-answer`, the SDK sets the remote description.
- On receiving `ice-candidate`, the SDK adds the candidate to the peer connection.
- On receiving `call-ended`, the SDK closes the peer connection and emits `onCallEnded`.
- The SDK sends its own ICE candidates to the server via `ice-candidate` messages.
- The SDK exposes callbacks: `onStateChange(state)`, `onCallEnded()`, `onError(msg)`.

## Implementation Details

### Directory structure

Same as Task 4: `packages/webrtc-sdk/src/index.ts` (single file).

### SignalingClient class

```ts
export type SignalingCallback = {
  onStateChange?: (state: ConnectionState) => void;
  onCallEnded?: () => void;
  onError?: (msg: string) => void;
};
```

Public fields:

| Field        | Type              | Description                    |
| ------------ | ----------------- | ------------------------------ |
| `state`      | `ConnectionState` | Current connection state       |
| `roomId`     | `string`          | The room ID                    |
| `username`   | `string`          | The username                   |
| `isCaller`   | `boolean \| null` | Whether this peer is caller    |

Constructor: `(roomId: string, username: string, callbacks?: SignalingCallback)`

### WebSocket lifecycle

1. **Connect**: Open `ws://localhost:3001`. On open, send `{"type":"join","roomId","username"}`.
2. **Server `ready`**: Nothing needed (the server sends `ready` on connect, we just proceed to send `join`).
3. **Server `connected`**: Log room joined. State stays as-is.
4. **Server `call-started`**: Set `isCaller`, emit `onStateChange('calling')`. If caller, call `startCall(engine.localStream!)`. If callee, enter `awaitOffer()` mode.
5. **Server `call-offer`**: Set remote description from `msg.sdp`, create answer, send it back.
6. **Server `call-answer`**: Set remote description from `msg.sdp`.
7. **Server `ice-candidate`**: Add candidate to `engine.peerConnection`.
8. **Server `call-ended`**: Close engine, emit `onCallEnded()`.
9. **Server `peer-left`**: Log and close.
10. **Server `error`**: Emit `onError(msg)`.

### `connect()` method

- Open WebSocket, register all handlers above.
- Send `join` on open.
- Return a Promise that resolves when `call-started` is received (the call is about to begin).

### `startCall(localStream: MediaStream)` method (caller path)

- Call `engine.addTrack(localStream.getTracks()[0], 'audio')` for each track.
- Call `engine.peerConnection.createOffer()`, set local description.
- Send `{"type":"call-offer","sdp": result}` via WebSocket.

### `awaitAnswer()` method (callee path)

- Called when callee receives `call-offer` from server.
- Set remote description from `msg.sdp`.
- Call `engine.peerConnection.createAnswer()`, set local description.
- Send `{"type":"call-answer","sdp": result}` via WebSocket.

### ICE trickle

- Listen to `engine.peerConnection.onicecandidate`. When a non-null candidate fires, send `{"type":"ice-candidate","candidate": candidate}` via WebSocket.
- If no peer connection exists yet (candidates arrive early), queue them in a private array and send when the connection is ready.

### `hangUp()` method

- Send `{"type":"hang-up"}` to the server.
- Call `engine.close()`.
- Close the WebSocket.
- Emit `onCallEnded()`.

### State transitions

```
disconnected --[connect()]--> connecting
connecting --[call-started as caller]--> calling
connecting --[call-started as callee, waiting for offer]--> calling
calling --[call-ended]--> disconnected
calling --[peer-left]--> disconnected
```
