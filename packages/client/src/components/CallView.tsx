import VideoFeed from "./VideoFeed";

interface CallViewProps {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  onHangUp: () => void;
}

function CallView({
  localStream,
  remoteStream,
  onHangUp,
}: CallViewProps) {
  return (
     <div style={styles.container}>
       <VideoFeed
        stream={localStream}
        mirror
        placeholder="Your video"
       />
       <VideoFeed
        stream={remoteStream}
        placeholder="Waiting for remote video..."
       />
       <button onClick={onHangUp} style={styles.hangupBtn}>
         Hang Up
       </button>
     </div>
   );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    alignItems: "center",
    padding: "1rem",
  },
  hangupBtn: {
    background: "#e00",
    color: "#fff",
    border: "none",
    padding: "8px 24px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
  },
};

export default CallView;
