# Task 10 — React Client: Full SDK Integration

## Objective

Wire the `SignalingClient` from the SDK into the React client so the full video call flow works end-to-end between two browser tabs.

## Prerequisites

Tasks 1-9 must be complete. Signaling server (Tasks 1-3), SDK (Tasks 4-6), and client UI (Tasks 7-9) are all built.

## Acceptance Criteria

- Two browser tabs can join the same room and see each other's video feeds.
- Full flow works: login → connect → wait → call starts → video displays → hang up → return to login.
- The SDK's `onStateChange` callback updates the React UI view.
- The SDK's `onRemoteStream` callback sets the remote video element.
- The SDK's `onCallEnded` callback returns the UI to the login screen.
- The SDK's `onError` callback displays an error message.
- Both audio and video work in both directions.
- The simulated flow from Task 9 (setTimeout) is replaced with real SDK calls.

## Implementation Details

### App.tsx — final structure

```tsx
import { useState, useRef, useEffect } from 'react';
import { SignalingClient } from '@video/webrtc-sdk';
import LoginForm from './components/LoginForm';
import CallView from './components/CallView';

type View = 'login' | 'connecting' | 'waiting' | 'calling' | 'ended';

function App() {
  const [view, setView] = useState<View>('login');
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  const clientRef = useRef<SignalingClient | null>(null);

  // Create client once per session, clean up on unmount
  useEffect(() => {
    if (view !== 'connecting' && view !== 'waiting' && view !== 'calling') {
      clientRef.current?.disconnect();
      return;
    }

    const client = new SignalingClient(roomId, username, {
      onStateChange: (state) => {
        if (state === 'calling') setView('calling');
      },
      onRemoteStream: (stream) => setRemoteStream(stream),
      onCallEnded: () => {
        setLocalStream(null);
        setRemoteStream(null);
        setView('ended');
      },
      onError: (msg) => setError(msg),
    });
    clientRef.current = client;

    return () => {
      client.disconnect();
    };
  }, [view, roomId, username]);

  const handleJoin = async () => {
    setError('');
    const client = clientRef.current!;
    try {
      await client.connect();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true, audio: true,
      });
      setLocalStream(stream);
      await client.startCall(stream);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to join';
      setError(msg);
      setView('login');
    }
  };

  const handleHangUp = () => {
    localStream?.getTracks().forEach(t => t.stop());
    setLocalStream(null);
    clientRef.current?.hangUp();
  };

  // Render based on view:
  // login      → LoginForm with handleJoin
  // connecting → "Connecting..."
  // waiting    → WaitingScreen with onLeave={() => setView('login')}
  // calling    → CallView with localStream, remoteStream, handleHangUp
  // ended      → "Call ended." + "Leave" button → setView('login')
}
```

### Key changes from Task 9

1. **Remove all `setTimeout` simulations** — replace with real SDK calls.
2. **`SignalingClient`** is created in `useEffect` when `view` transitions to `connecting`/`waiting`/`calling`.
3. **`handleJoin`** calls `client.connect()`, then `getUserMedia`, then `client.startCall(stream)`.
4. **`handleHangUp`** stops local tracks, calls `client.hangUp()`.
5. **`onRemoteStream`** from the SDK sets `remoteStream` state, which feeds the `<VideoFeed>` component.

### End-to-end test

1. Open two tabs to `http://localhost:5173`.
2. Tab 1: enter room "test", username "Alice". Click Join.
3. Tab 2: enter room "test", username "Bob". Click Join.
4. Both tabs show each other's video within a few seconds.
5. Click "Hang Up" on either tab — both return to login.
