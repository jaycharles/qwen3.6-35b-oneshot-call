# P2P Video Call — Architecture

## Overview

A minimal 1:1 video call app using WebRTC for media transport and a WebSocket-based signaling server for session negotiation. Three packages:

| Package        | Role                                              |
|----------------|---------------------------------------------------|
| `signaling-server` | WebSocket server that manages rooms and relays signaling messages |
| `webrtc-sdk`       | TypeScript library that owns `RTCPeerConnection` and signaling protocol    |
| `client`           | React + Vite frontend that uses the SDK for video calls              |

## High-level flow

1. Two users open the React client and enter the same room ID.
2. Each connects to the signaling server via WebSocket and announces their username.
3. When both peers are in the room, the server picks the first joiner as the **caller** and notifies both.
4. The caller creates an SDP offer, sends it to the callee via the server.
5. The callee sets the offer as their remote description, creates an answer, and sends it back.
6. Both exchange ICE candidates via trickle ICE.
7. Media flows peer-to-peer through `RTCPeerConnection`.

## WebRTC Signaling Flow

```
Caller                              Signaling Server                    Callee
  |                                        |                                |
  |--- CONNECT (username) ---------------->|                                |
  |                                        |--- CONNECT (username) -------->|
  |                                        |                                |
  |              [both peers present]      |                                |
  |                                        |                                |
  |<-- CALLER_NOTIFIED (you are caller) -- |                                |
  |                                        |<-- CALLER_NOTIFIED ----------|
  |                                        |                                |
  |--- CALL_OFFER {sdp} ------------------>|------------------------------>|
  |                                        |                               |
  |                                        |--- CALL_ANSWER {sdp} ------->|
  |--- CALL_ANSWER {sdp} ---------------->|                               |
  |                                        |                               |
  |--- ICE_CANDIDATE ---------------------|------------------------------>|
  |                                        |<------ ICE_CANDIDATE --------|
  |                                        |                               |
  |  <========== media flows ===========> |                               |
```

### Step-by-step

1. **Server selection**: When the second peer joins a room, the server sends a `CALLER_SELECTED` event to both. The first joiner becomes caller.
2. **Offer**: Caller calls `sdk.startCall(localStream)`. SDK creates `RTCPeerConnection`, adds tracks, creates SDP offer, sends `CALL_OFFER` via WebSocket.
3. **Answer**: Callee receives `CALL_OFFER`, sets remote description, creates answer SDP, sends `CALL_ANSWER` back via server.
4. **ICE trickle**: Both sides send `ICE_CANDIDATE` messages as candidates are gathered.
5. **Media**: Once ICE handshake completes, `RTCPeerConnection` establishes the media path.

## Message Schema

All messages are JSON over WebSocket. Two directions: client→server and server→client.

### Client → Server

| Type              | Fields                  | Description                          |
|-------------------|-------------------------|--------------------------------------|
| `join`            | `type: "join"`, `roomId: string`, `username: string` | Enter a room |
| `call-offer`      | `type: "call-offer"`, `roomId: string`, `sdp: SDPObject` | SDP offer from caller |
| `call-answer`     | `type: "call-answer"`, `roomId: string`, `sdp: SDPObject` | SDP answer from callee |
| `ice-candidate`   | `type: "ice-candidate"`, `roomId: string`, `candidate: RTCIceCandidateInit` | Trickle ICE candidate |
| `hang-up`         | `type: "hang-up"`, `roomId: string` | End a call |
| `leave`           | `type: "leave"`, `roomId: string` | Leave the room |

### Server → Client

| Type              | Fields                  | Description                          |
|-------------------|-------------------------|--------------------------------------|
| `connected`       | `type: "connected"`, `roomId: string`, `username: string`, `peerUsername?: string` | Joined room, peer may be absent |
| `peer-joined`     | `type: "peer-joined"`, `username: string` | The other peer joined |
| `call-started`    | `type: "call-started"`, `isCaller: boolean` | Server says you are caller or callee |
| `call-offer`      | `type: "call-offer"`, `sdp: SDPObject` | Offer forwarded from caller |
| `call-answer`     | `type: "call-answer"`, `sdp: SDPObject` | Answer forwarded from callee |
| `ice-candidate`   | `type: "ice-candidate"`, `candidate: RTCIceCandidateInit` | ICE candidate forwarded |
| `call-ended`      | `type: "call-ended"` | Other party hung up |
| `peer-left`       | `type: "peer-left"` | The other peer left the room |
| `error`           | `type: "error"`, `message: string` | Error detail |

## File Structure

```
.
├── docs/
│   ├── architecture.md        # This file
│   └── project_overview.md    # Original spec
├── tasks/
│   ├── manifest.md            # Task manifest & sequence
│   ├── 01-signaling-server-setup.md
│   ├── 02-signaling-server-rooms.md
│   ├── 03-signaling-server-messages.md
│   ├── 04-webrtc-sdk-core.md
│   ├── 05-webrtc-sdk-signaling.md
│   ├── 06-webrtc-sdk-api.md
│   ├── 07-client-setup.md
│   ├── 08-client-login.md
│   ├── 09-client-call-ui.md
│   └── 10-client-integration.md
├── package.json               # Monorepo root (workspaces)
├── tsconfig.json              # Root tsconfig
└── .gitignore
```

Three workspace packages under `packages/signaling-server`, `packages/webrtc-sdk`, `packages/client`.
