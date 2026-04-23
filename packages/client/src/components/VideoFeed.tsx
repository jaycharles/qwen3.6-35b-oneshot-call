import { useEffect, useRef } from "react";

interface VideoFeedProps {
  stream: MediaStream | null;
  mirror?: boolean;
  placeholder?: string;
}

function VideoFeed({
  stream,
  mirror = false,
  placeholder,
}: VideoFeedProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (stream) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
       } else {
        videoRef.current.srcObject = null;
       }
     }
    return () => {
      if (videoRef.current) {
        videoRef.current.srcObject = null;
       }
     };
   }, [stream]);

  if (!stream && placeholder) {
    return (
       <div style={styles.placeholder}>
         <p>{placeholder}</p>
       </div>
     );
   }

  return (
     <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      style={{
        ...styles.video,
        ...(mirror ? { transform: "scaleX(-1)" } : {}),
      }}
     />
   );
}

const styles: Record<string, React.CSSProperties> = {
  video: {
    width: "45vw",
    maxHeight: "80vh",
    background: "#222",
    borderRadius: "8px",
    objectFit: "cover",
  },
  placeholder: {
    width: "45vw",
    height: "30vh",
    maxWidth: "400px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#222",
    borderRadius: "8px",
    color: "#aaa",
    fontSize: "18px",
  },
};

export default VideoFeed;
