You are a senior engineer designing a minimal peer-to-peer video call system.

Stack:

* React (TypeScript)
* Node.js (TypeScript)
* WebRTC
* WebSocket signaling (ws)
* Vite

Constraints:

* 1:1 only
* Room based, each peer will enter the same room ID to join
* Each call will have caller and a callee, and the caller will send the initial offer
* No auth
* Local-first
* Minimal but correct

Project components:
* A typescript / nodejs websocket signaling server
* A typescript SDK for interacting with the signaling server. The SDK will own signaling and the peerconnection, and will and expose methods to connect, disconnect, add/remove tracks, etc
* A react client frontend 

Expected Application behavior:
* User is presented with login screen to enter room id
* Each enters and connects to the signaling server, waiting for the other if necessary
* Once both users are connected to the signaling server, the signaling server chooses a user to act as the caller.
* The caller sends the first offer to begin webrtc signaling with the other (callee) user

Output EXACTLY:

1. Architecture overview at docs/architecture.md . Be complete but not overly verbose
2. Step-by-step WebRTC signaling flow, including offer and answer
3. Message schema for signaling
4. File structure
5. Task list broken into SMALL sequential steps each with a limited scope, 500 lines of code or less
6. A separate .md file in /tasks for each task with complete instructions for completing the task
7. A .md file with a manifest of the tasks and instructions about sequence if needed

Rules:

* No code yet
* Task order should require the signaling server and sdk completed first, then the react client
* Avoid abstractions unless necessary
* Prefer single-file implementations per component initially
