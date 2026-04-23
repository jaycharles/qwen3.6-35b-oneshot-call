import { useState, useRef } from "react";
import { SignalingClient } from "@video/webrtc-sdk";
import LoginForm from "./components/LoginForm";
import WaitingScreen from "./components/WaitingScreen";
import CallView from "./components/CallView";

type View = "login" | "connecting" | "waiting" | "calling" | "ended";

function App() {
  const [view, setView] = useState<View>("login");
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const clientRef = useRef<SignalingClient | null>(null);

  const handleJoin = async () => {
    setError("");
    setView("connecting");

    try {
      const client = new SignalingClient(roomId, username, {
        onStateChange: (state) => {
          if (state === "calling") setView("calling");
         },
        onRemoteStream: (stream) => {
          setRemoteStream(stream)
        },
        onCallEnded: () => {
          localStreamRef.current?.getTracks().forEach((t) => t.stop());
          localStreamRef.current = null;
          setLocalStream(null);
          setRemoteStream(null);
          setView("ended");
         },
        onError: (msg) => setError(msg),
       });
      clientRef.current = client;

      await client.connect();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
       });
      localStreamRef.current = stream;
      setLocalStream(stream);
      await client.startCall(stream);
     } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to join";
      setError(msg);
      setView("login");
     }
   };

  const handleHangUp = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalStream(null);
    clientRef.current?.hangUp();
   };

  const handleLeave = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalStream(null);
    setView("login");
    setRoomId("");
    setUsername("");
    setError("");
    clientRef.current?.disconnect();
    clientRef.current = null;
   };

  const renderView = () => {
    switch (view) {
      case "login":
        return (
             <LoginForm
              roomId={roomId}
              username={username}
              onRoomChange={setRoomId}
              onUsernameChange={setUsername}
              onSubmit={handleJoin}
              error={error}
              />
            );
      case "connecting":
        return <p>Connecting...</p>;
      case "waiting":
        return <WaitingScreen onLeave={handleLeave} />;
      case "calling":
        return (
             <CallView
              localStream={localStream}
              remoteStream={remoteStream}
              onHangUp={handleHangUp}
              />
            );
      case "ended":
        return (
             <div style={styles.centered}>
               <p>Call ended.</p>
               <button onClick={handleLeave}>Leave</button>
              </div>
            );
     }
   };

  return (
       <div style={styles.container}>
         {renderView()}
       </div>
     );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    fontFamily: "sans-serif",
    padding: "20px",
     },
  centered: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1rem",
     },
};

export default App;
