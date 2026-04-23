# Task 2 — Signaling Server: Room Management

## Objective

Add room-based peer tracking. When two peers join the same room, the server identifies the first as the caller and notifies both.

## Prerequisites

Task 1 must be complete (server compiles, runs on port 3001, and responds with `{"type":"ready"}`).

## Acceptance Criteria

- Client sends `{"type":"join","roomId":"abc","username":"Alice"}` to join a room.
- Server responds with `{"type":"connected","roomId":"abc","username":"Alice"}`.
- When the second peer joins an existing room, the first peer receives `{"type":"call-started","isCaller":true}` and the second receives `{"type":"call-started","isCaller":false}`.
- A peer sends `{"type":"leave"}` to leave the room.
- The server notifies the other peer in the room with `{"type":"peer-left"}` when a peer leaves or disconnects.
- Empty rooms are cleaned up from memory.
- Invalid `join` (missing roomId or username) returns `{"type":"error","message":"..."}`.

## Implementation Details

### Modify `src/index.ts`

Add a `handleMessage(ws, msg)` function that dispatches on `msg.type`. Currently it only handles `join`. Add the following data structures and logic:

### Data structures

```ts
type Peer = {
  username: string;
  ws: WebSocket;
  roomId: string | null;
  isCaller: boolean | null;
};

const peersByWs = new Map<WebSocket, Peer>();
const roomsBy_id = new Map<string, Set<WebSocket>>();
```

### `join` handler

1. Validate `roomId` and `username` are non-empty strings. If not, send `{"type":"error","message":"..."}` and return.
2. If the peer is already in a room, send an error.
3. Create a `Peer` entry, add `ws` to `roomsBy_id.get(roomId)` (create the set if needed).
4. Send `{"type":"connected","roomId","username"}` to the joining peer.
5. If the room now has 2 peers:
   - Set `isCaller: true` for the first joiner, `isCaller: false` for the second.
   - Send `{"type":"call-started","isCaller":true}` to the first peer.
   - Send `{"type":"call-started","isCaller":false}` to the second peer.

### `leave` handler

1. Look up the peer by `ws`. If not found, return.
2. Get the peer's `roomId`. If null, return (not in a room).
3. Remove `ws` from the room's `Set`. Delete the room entry if empty.
4. Set peer's `roomId` to `null`.
5. If the other peer exists in the room, send `{"type":"peer-left"}` to them.

### WebSocket `close` / `error` handler

- Same cleanup as `leave`: remove peer from room, notify other peer with `peer-left`.

### Helper function

```ts
function getOtherPeer(ws: WebSocket): Peer | null {
  const roomId = peersByWs.get(ws)?.roomId;
  if (!roomId) return null;
  const room = roomsBy_id.get(roomId);
  if (!room) return null;
  for (const otherWs of room) {
    if (otherWs !== ws) return peersByWs.get(otherWs) ?? null;
  }
  return null;
}
```
