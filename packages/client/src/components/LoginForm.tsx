interface LoginFormProps {
  roomId: string;
  username: string;
  onRoomChange: (v: string) => void;
  onUsernameChange: (v: string) => void;
  onSubmit: () => void;
  error: string;
}

function LoginForm({
  roomId,
  username,
  onRoomChange,
  onUsernameChange,
  onSubmit,
  error,
}: LoginFormProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h2>Join a Call</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <div>
        <label htmlFor="roomId">Room ID</label>
        <input
          id="roomId"
          type="text"
          value={roomId}
          onChange={(e) => onRoomChange(e.target.value)}
          placeholder="Enter room ID"
        />
      </div>
      <div>
        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => onUsernameChange(e.target.value)}
          placeholder="Enter username"
        />
      </div>
      <button type="submit">Join</button>
    </form>
  );
}

export default LoginForm;
