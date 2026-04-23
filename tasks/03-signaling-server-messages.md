# Task 3 — Signaling Server: Message Routing

## Objective

Add relay logic for WebRTC signaling messages (offer, answer, ICE candidates, hang-up) between peers through the signaling server.

## Prerequisites

Task 2 must be complete (rooms, peer tracking, caller/callee identification working).

## Acceptance Criteria

- When a peer sends `call-offer`, the server forwards it to the other peer in the same room.
- When a peer sends `call-answer`, the server forwards it to the other peer.
- When a peer sends `ice-candidate`, the server forwards the candidate to the other peer.
- When a peer sends `hang-up`, the server sends `call-ended` to the other peer.
- Messages are only forwarded if both peers are present in the same room.
- Unknown message types produce a console warning (no error to the client).
- All relayed messages strip the `roomId` field — the receiver does not need it.

## Implementation Details

### What to change

Add four new cases to the `handleMessage` function from Task 2. Each case follows the same pattern:

1. Look up the sender's peer via `peersByWs.get(ws)`.
2. Verify the sender is in a room with exactly 1 other peer (use `getOtherPeer` from Task 2).
3. Find the other peer's `ws`.
4. Send the relevant payload to the other peer.

### Message types to handle

| Client message type  | What server sends to the other peer                           |
| -------------------- | ------------------------------------------------------------- |
| `call-offer`         | `{"type":"call-offer","sdp": <msg.sdp>}`                      |
| `call-answer`        | `{"type":"call-answer","sdp": <msg.sdp>}`                     |
| `ice-candidate`      | `{"type":"ice-candidate","candidate": <msg.candidate>}`       |
| `hang-up`            | `{"type":"call-ended"}`                                       |

### Code pattern

```ts
case 'call-offer': {
  const other = getOtherPeer(ws);
  if (other) {
    other.ws.send(JSON.stringify({ type: 'call-offer', sdp: msg.sdp }));
  }
  break;
}
```

Repeat the same pattern for `call-answer`, `ice-candidate`, and `hang-up`.

### `hang-up` special case

After forwarding `call-ended` to the other peer, optionally close the sender's WebSocket connection.

### Console logging

For any unknown `msg.type`, log `console.warn('unknown message type:', msg.type)` and do nothing else.
