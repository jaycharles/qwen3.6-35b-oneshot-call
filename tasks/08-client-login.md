# Task 8 — React Client: Login Screen

## Objective

Build a login screen where the user enters their room ID and username to join a video call. Implement the app's state machine for view transitions (login → connecting → waiting).

## Prerequisites

Task 7 must be complete (client project runs on `http://localhost:5173`, `@video/webrtc-sdk` is installed).

## Acceptance Criteria

- The app shows a centered form with two fields: "Room ID" and "Username".
- A "Join" button submits the form.
- Both fields are validated as non-empty before submission.
- On submit, `SignalingClient` is instantiated with the provided `roomId` and `username`, and `connect()` is called.
- While connecting, the UI shows "Connecting...".
- On success, the UI transitions to a "Waiting for the other peer..." screen.
- On error, the error message is displayed on the login form.
- A "Leave" button on the waiting screen resets the app back to the login view.

## Implementation Details

### App state machine

Define a single `View` type and manage it with `useState`:

```ts
type View = 'login' | 'connecting' | 'waiting' | 'ended';
```

State:

```ts
const [view, setView] = useState<View>('login');
const [roomId, setRoomId] = useState('');
const [username, setUsername] = useState('');
const [error, setError] = useState('');
```

### Components to create

**`src/components/LoginForm.tsx`**

Props: `{ roomId: string; username: string; onRoomChange: (v: string) => void; onUsernameChange: (v: string) => void; onSubmit: () => void; error: string }`

- Two `<input>` fields bound to `roomId` and `username` via `value` + `onChange`.
- A `<button type="submit">Join</button>`.
- Display `error` text below the inputs (if non-empty).
- `onSubmit` is called on form submit with no arguments.

**`src/components/WaitingScreen.tsx`**

Props: `{ onLeave: () => void }`

- Display text "Waiting for the other peer...".
- A "Leave" button that calls `onLeave()`.

### App.tsx logic

```tsx
// In the join handler:
const handleJoin = () => {
  if (!roomId.trim() || !username.trim()) {
    setError('Both fields are required');
    return;
  }
  setView('connecting');
  // Instantiate SignalingClient and call connect() here
  // (the actual client logic will be fleshed out in Task 10,
  //  for now just simulate a successful connection after 1s)
};
```

**Important**: For this task, simulate the connection (use `setTimeout` to transition from `connecting` to `waiting` after 1 second). The real SDK integration happens in Task 10.

### View rendering

```tsx
switch (view) {
  case 'login':      return <LoginForm ... />;
  case 'connecting': return <p>Connecting...</p>;
  case 'waiting':    return <WaitingScreen onLeave={() => setView('login')} />;
  case 'ended':      return <p>Call ended.</p>;
}
```

### Styling

- Center everything with flexbox on the body.
- Minimal styling: clean sans-serif font, centered form, some padding.
