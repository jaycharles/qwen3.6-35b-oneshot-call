# Task Manifest — P2P Video Call

## Sequence

Tasks **must** be completed in order (IDs 1-10). Each task only depends on the immediately preceding task.

| #   | Task                                            | Package             | Depends On |
| --- | ----------------------------------------------- | ------------------- | ---------- |
| 1   | Signaling server — project setup                | `signaling-server`  | —          |
| 2   | Signaling server — room management              | `signaling-server`  | 1          |
| 3   | Signaling server — message routing              | `signaling-server`  | 2          |
| 4   | WebRTC SDK — core PeerConnection                | `webrtc-sdk`        | 3          |
| 5   | WebRTC SDK — signaling protocol                 | `webrtc-sdk`        | 4          |
| 6   | WebRTC SDK — consolidate public API             | `webrtc-sdk`        | 5          |
| 7   | React client — project setup                    | `client`            | 6          |
| 8   | React client — login screen                     | `client`            | 7          |
| 9   | React client — call UI                          | `client`            | 8          |
| 10  | React client — full SDK integration             | `client`            | 9          |

## How to use these tasks

1. Read `docs/architecture.md` first for the full system design and message schema.
2. Complete tasks in order. Each task only requires you to understand the code from the previous task — you only modify files introduced in that task or earlier ones.
3. Each task is self-contained: read the task file, implement the acceptance criteria, verify it works.
4. Keep each task under ~500 lines of code.
5. After all 10 tasks, the app works: two browser tabs enter the same room, see each other's video, and can hang up.

## Package summary

| Package             | What it is                                      |
| ------------------- | ----------------------------------------------- |
| `@video/signaling-server` | WebSocket server on port 3001, manages rooms   |
| `@video/webrtc-sdk`     | Browser library wrapping RTCPeerConnection + signaling |
| `@video/client`         | React + Vite app that uses the SDK             |
