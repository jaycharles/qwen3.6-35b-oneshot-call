export class SignalingClient {
    state = "disconnected";
    roomId;
    username;
    isCaller = null;
    ws = null;
    peerConnection = null;
    localStream = null;
    remoteStream = null;
    pendingICE = [];
    callbacks = {};
    callStartedResolve = null;
    constructor(roomId, username, callbacks) {
        this.roomId = roomId;
        this.username = username;
        if (callbacks) {
            this.callbacks = callbacks;
        }
    }
    _createPeerConnection() {
        const pc = new RTCPeerConnection({
            iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });
        this.peerConnection = pc;
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                this._sendICECandidate(event.candidate);
            }
        };
        pc.ontrack = (event) => {
            if (this.remoteStream == null) {
                this.remoteStream = new MediaStream();
            }
            if (event.track) {
                console.log("got remote track");
                this.remoteStream.addTrack(event.track);
                this.callbacks.onRemoteStream?.(this.remoteStream);
            }
        };
        pc.onconnectionstatechange = () => {
            switch (pc.connectionState) {
                case "connected":
                    this.state = "connected";
                    this.callbacks.onStateChange?.(this.state);
                    break;
                case "disconnected":
                case "failed":
                    this.state = "disconnected";
                    this.callbacks.onStateChange?.(this.state);
                    break;
                default:
                    break;
            }
        };
    }
    async connect() {
        this._createPeerConnection();
        this.state = "connecting";
        this.callbacks.onStateChange?.(this.state);
        return new Promise((resolve, reject) => {
            this.ws = new WebSocket("ws://localhost:3001");
            this.ws.onopen = () => {
                this.ws.send(JSON.stringify({
                    type: "join",
                    roomId: this.roomId,
                    username: this.username,
                }));
            };
            this.ws.onmessage = (event) => {
                const msg = JSON.parse(event.data.toString());
                switch (msg.type) {
                    case "connected":
                        break;
                    case "call-started":
                        this.isCaller = msg.isCaller === true;
                        this.state = "calling";
                        this.callbacks.onStateChange?.(this.state);
                        if (this.callStartedResolve) {
                            this.callStartedResolve();
                        }
                        if (this.isCaller) {
                            // Caller will call startCall() explicitly
                        }
                        else {
                            // Callee waits for offer via signaling
                        }
                        break;
                    case "call-offer":
                        this._handleCallOffer(msg.sdp).catch(reject);
                        break;
                    case "call-answer":
                        this._handleCallAnswer(msg.sdp).catch(reject);
                        break;
                    case "ice-candidate":
                        this._handleICECandidate(msg.candidate);
                        break;
                    case "call-ended":
                        this._closePeerConnection();
                        this.callbacks.onCallEnded?.();
                        this.state = "disconnected";
                        this.callbacks.onStateChange?.(this.state);
                        this._cleanupWebSocket();
                        break;
                    case "peer-left":
                        this._closePeerConnection();
                        this.state = "disconnected";
                        this.callbacks.onStateChange?.(this.state);
                        this._cleanupWebSocket();
                        break;
                    case "error":
                        this.callbacks.onError?.(msg.message);
                        break;
                    default:
                        console.warn("unknown signaling message:", msg.type);
                        break;
                }
            };
            this.ws.onerror = () => {
                this.callbacks.onError?.("WebSocket connection failed");
                reject(new Error("WebSocket connection failed"));
            };
            this.ws.onclose = () => {
                this.state = "disconnected";
                this.callbacks.onStateChange?.(this.state);
            };
            this.callStartedResolve = () => {
                resolve();
            };
        });
    }
    async startCall(localStream) {
        if (!this.peerConnection) {
            throw new Error("PeerConnection not created. Call connect() first.");
        }
        this.localStream = localStream;
        for (const track of localStream.getTracks()) {
            this.peerConnection.addTrack(track);
        }
        if (!this.isCaller) {
            return;
        }
        const offer = await this.peerConnection.createOffer();
        await this.peerConnection.setLocalDescription(offer);
        this.ws.send(JSON.stringify({
            type: "call-offer",
            sdp: offer,
        }));
    }
    async hangUp() {
        if (this.ws) {
            try {
                this.ws.send(JSON.stringify({ type: "hang-up" }));
            }
            catch {
                // Socket may already be closed
            }
        }
        await this._closePeerConnection();
        this._cleanupWebSocket();
        this.callbacks.onCallEnded?.();
        this.state = "disconnected";
        this.callbacks.onStateChange?.(this.state);
    }
    async disconnect() {
        if (this.ws) {
            try {
                this.ws.send(JSON.stringify({ type: "leave" }));
            }
            catch {
                // Socket may already be closed
            }
        }
        await this._closePeerConnection();
        this._cleanupWebSocket();
        this.state = "disconnected";
        this.callbacks.onStateChange?.(this.state);
    }
    async _closePeerConnection() {
        if (this.localStream) {
            this.localStream.getTracks().forEach((t) => t.stop());
            this.localStream = null;
        }
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }
        this.state = "disconnected";
    }
    async _handleCallOffer(sdp) {
        if (!this.peerConnection) {
            throw new Error("PeerConnection not created. Call connect() first.");
        }
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await this.peerConnection.createAnswer();
        await this.peerConnection.setLocalDescription(answer);
        this.ws.send(JSON.stringify({
            type: "call-answer",
            sdp: answer,
        }));
    }
    async _handleCallAnswer(sdp) {
        if (!this.peerConnection) {
            throw new Error("PeerConnection not created. Call connect() first.");
        }
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(sdp));
    }
    _handleICECandidate(candidate) {
        if (!this.peerConnection) {
            this.pendingICE.push(candidate);
            return;
        }
        const iceCandidate = new RTCIceCandidate(candidate);
        this.peerConnection
            .addIceCandidate(iceCandidate)
            .catch(() => { });
    }
    _sendICECandidate(candidate) {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            return;
        }
        if (candidate.candidate) {
            this.ws.send(JSON.stringify({
                type: "ice-candidate",
                candidate: candidate.toJSON(),
            }));
        }
    }
    _cleanupWebSocket() {
        if (this.ws) {
            this.ws.onclose = null;
            this.ws.close();
            this.ws = null;
        }
    }
}
//# sourceMappingURL=index.js.map