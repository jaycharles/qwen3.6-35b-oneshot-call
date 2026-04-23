# Task 9 — React Client: Call UI

## Objective

Build the video call UI components: local/remote video feeds and a hang-up button. Extend the state machine to include a `calling` view.

## Prerequisites

Task 8 must be complete (login screen with login → connecting → waiting transitions works).

## Acceptance Criteria

- Two `<video>` elements are displayed: local video (mirrored) and remote video.
- Local video shows the user's own camera feed.
- Remote video shows the other peer's feed.
- A "Hang Up" button is visible during the call.
- If no remote stream is available, show a placeholder: "Waiting for remote video...".
- Layout is responsive: side-by-side on desktop, stacked on mobile.
- The app state machine includes a `calling` view between `waiting` and `ended`.

## Implementation Details

### Components to create

**`src/components/VideoFeed.tsx`**

Props: `{ stream: MediaStream | null; mirror?: boolean; placeholder?: string }`

- If `stream` is null, show `placeholder` text in a styled box.
- Otherwise, render `<video>` with `autoPlay`, `muted`, `playsInline`.
- Set `videoRef.current.srcObject = stream` in a `useEffect`.
- Apply `style.transform = 'scaleX(-1)'` if `mirror` is true.
- On unmount, set `srcObject = null` to release the video element.

**`src/components/CallView.tsx`**

Props: `{ localStream: MediaStream | null; remoteStream: MediaStream | null; onHangUp: () => void }`

- Render two `VideoFeed` components side by side:
  - Local: `<VideoFeed stream={localStream} mirror placeholder="Your video" />`
  - Remote: `<VideoFeed stream={remoteStream} placeholder="Waiting for remote video..." />`
- A "Hang Up" button below the videos that calls `onHangUp()`.
- Container styled with `display: flex`, `gap: 1rem`, `flex-wrap: wrap`, centered.

### App.tsx updates

Add two new states to the view type:

```ts
type View = 'login' | 'connecting' | 'waiting' | 'calling' | 'ended';
```

Add two new state variables:

```ts
const [localStream, setLocalStream] = useState<MediaStream | null>(null);
const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
```

Add new view cases:

```tsx
case 'calling':
  return (
    <CallView
      localStream={localStream}
      remoteStream={remoteStream}
      onHangUp={handleHangUp}
    />
  );
case 'ended':
  return (
    <div>
      <p>Call ended.</p>
      <button onClick={() => setView('login')}>Leave</button>
    </div>
  );
```

Add `handleHangUp`:

```ts
const handleHangUp = () => {
  localStream?.getTracks().forEach(t => t.stop());
  setLocalStream(null);
  setRemoteStream(null);
  setView('ended');
};
```

### Simulated call flow (for this task only)

Since the real SDK integration is in Task 10, simulate the call flow:

- When transitioning from `waiting` to `calling`, use a `setTimeout` (500ms) to switch to `calling`.
- For the local stream, use a placeholder: either a solid color div or a test GIF. Do NOT call `getUserMedia` yet.

### index.css

Add styles:

```css
body { margin: 0; font-family: sans-serif; }
.video-container { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
.video-feed { width: 45vw; max-height: 80vh; background: #222; border-radius: 8px; }
.hangup-btn { background: #e00; color: #fff; border: none; padding: 8px 24px; border-radius: 4px; cursor: pointer; }
```
