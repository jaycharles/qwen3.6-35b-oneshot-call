export type ConnectionState = "disconnected" | "connecting" | "connected" | "calling";
export interface SignalingCallbacks {
    onStateChange?: (state: ConnectionState) => void;
    onRemoteStream?: (stream: MediaStream) => void;
    onCallEnded?: () => void;
    onError?: (msg: string) => void;
}
export declare class SignalingClient {
    state: ConnectionState;
    roomId: string;
    username: string;
    isCaller: boolean | null;
    private ws;
    private peerConnection;
    private localStream;
    private remoteStream;
    private pendingICE;
    private callbacks;
    private callStartedResolve;
    constructor(roomId: string, username: string, callbacks?: SignalingCallbacks);
    private _createPeerConnection;
    connect(): Promise<void>;
    startCall(localStream: MediaStream): Promise<void>;
    hangUp(): Promise<void>;
    disconnect(): Promise<void>;
    private _closePeerConnection;
    private _handleCallOffer;
    private _handleCallAnswer;
    private _handleICECandidate;
    private _sendICECandidate;
    private _cleanupWebSocket;
}
//# sourceMappingURL=index.d.ts.map