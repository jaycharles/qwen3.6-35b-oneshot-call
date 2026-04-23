# GOAL
P2P video call app with WebSocket signaling server, WebRTC SDK library, and React client. Three workspace packages: `@video/signaling-server`, `@video/webrtc-sdk`, `@video/client`.

# CURRENT STEP
All 10 tasks complete. The app is fully implemented.

# COMPLETED STEPS
- Task 1: Signaling server — project setup: Created monorepo with root `package.json` (workspaces), root `tsconfig.json`, and `packages/signaling-server` with TypeScript config, `ws` dependency, and server that listens on port 3001, sends `{"type":"ready"}` on connect, and handles SIGINT gracefully.
- Task 2: Signaling server — room management: Added room-based peer tracking. Clients send `join` with roomId/username, server responds with `connected`. When two peers join the same room, first gets `isCaller:true`, second gets `isCaller:false`. `leave` and disconnect both clean up and notify the other peer with `peer-left`. Empty rooms are removed. Invalid joins return an error.
- Task 3: Signaling server — message routing: Added relay logic for WebRTC signaling messages. `call-offer`, `call-answer`, `ice-candidate` are forwarded to the other peer in the same room. `hang-up` sends `call-ended` to the other peer and closes the sender's connection. Unknown types log a console warning.
- Task 4: WebRTC SDK — core PeerConnection: Created `@video/webrtc-sdk` package with `WebRTCEngine` class. Exports `createPeerConnection()` (STUN config), `startLocalMedia()` (getUserMedia with browser guard), `addTrack()`/`removeTrack()`, and `close()`. State machine: disconnected → connecting → connected → calling.
- Task 5: WebRTC SDK — signaling protocol: Added `SignalingClient` class that wraps `WebRTCEngine` and manages WebSocket + WebRTC negotiation. Handles full signaling flow: `call-offer`, `call-answer`, `ice-candidate`, `call-ended`. Caller path: auto-creates SDP offer. Callee path: waits for offer, creates answer. ICE trickle with queuing.
- Task 6: WebRTC SDK — consolidate public API: Consolidated `WebRTCEngine` into `SignalingClient` as a single class. WebRTCEngine internals are now private methods/fields. Public API: `connect()`, `startCall(localStream)`, `hangUp()`, `disconnect()`. Callbacks: `onStateChange`, `onRemoteStream`, `onCallEnded`, `onError`. Exports only `SignalingClient`, `ConnectionState`, `SignalingCallbacks`.
- Task 7: React client — project setup: Created Vite + React 18 + TypeScript project at `packages/client/`. `npm run build` produces production bundle successfully. `npm run dev` starts dev server on port 5173. `@video/webrtc-sdk` linked as local file dependency.
- Task 8: React client — login screen: Built login screen with Room ID and Username fields, validation, and state machine (login → connecting → waiting). `LoginForm` component with two inputs and Join button. `WaitingScreen` component with "Waiting for the other peer..." text and Leave button. Centered layout with flexbox and clean styling.
- Task 9: React client — call UI: Added `VideoFeed` component (video element with mirror support, placeholder text, stream management via useEffect). Added `CallView` component with side-by-side local/remote video feeds and Hang Up button. Extended state machine to include `calling` view.
- Task 10: React client — full SDK integration: Wired up `SignalingClient` from the SDK into the React client. Full flow: login → connect → wait → call starts → video displays → hang up → return to login. `handleJoin` creates `SignalingClient`, calls `connect()`, `getUserMedia()`, `startCall()`. `handleHangUp` stops tracks and calls `hangUp()`. `onRemoteStream` feeds remote video. `onCallEnded` resets the UI. SDK's `startCall()` handles both caller (creates SDP offer) and callee (adds tracks, waits for offer).

# NEXT STEPS
- None. All 10 tasks are complete.

# KEY FILES
- package.json: Monorepo root with workspaces for 3 packages
- tsconfig.json: Root TypeScript config (strict, ES2022, NodeNext modules)
- packages/signaling-server/package.json: Signaling server package config
- packages/signaling-server/tsconfig.json: Server-specific TypeScript config
- packages/signaling-server/src/index.ts: WebSocket server with room management and message routing
- packages/webrtc-sdk/package.json: WebRTC SDK package config
- packages/webrtc-sdk/tsconfig.json: SDK TypeScript config
- packages/webrtc-sdk/src/index.ts: Consolidated SignalingClient class (connect, startCall, hangUp, disconnect)
- packages/client/package.json: React client package config (Vite + React + TS)
- packages/client/src/App.tsx: Root App with full SDK integration and state machine
- packages/client/src/components/LoginForm.tsx: Login form with Room ID and Username fields
- packages/client/src/components/WaitingScreen.tsx: Waiting screen with Leave button
- packages/client/src/components/VideoFeed.tsx: Video feed component with mirror support
- packages/client/src/components/CallView.tsx: Call view with local/remote video and Hang Up button
- packages/client/src/index.css: Styling for all components

# DECISIONS
- Monorepo using npm workspaces for all 3 packages
- TypeScript configured with strict mode, ES2022 target, NodeNext module resolution
- Server uses `ws` library for WebSocket functionality
- Port 3001 for signaling server per architecture spec
- Room management uses Map<WebSocket, Peer> + Map<roomId, Set<WebSocket>>
- WebRTC SDK is a standalone browser library with no runtime dependencies
- STUN server: stun:stun.l.google.com:19302
- SignalingClient consolidated to single class with private WebRTC internals
- SDK exports only: SignalingClient, ConnectionState, SignalingCallbacks
- Client uses Vite 5 with React 18 and TypeScript
- SDK's startCall() handles both caller (creates SDP offer) and callee (adds tracks only)
- Full end-to-end flow: login → connect → wait → call starts → video displays → hang up → login

# KNOWN ISSUES
- None
