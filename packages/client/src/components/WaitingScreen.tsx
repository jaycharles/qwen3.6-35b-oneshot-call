interface WaitingScreenProps {
  onLeave: () => void;
}

function WaitingScreen({ onLeave }: WaitingScreenProps) {
  return (
    <div>
      <h2>Waiting for the other peer...</h2>
      <button onClick={onLeave}>Leave</button>
    </div>
  );
}

export default WaitingScreen;
