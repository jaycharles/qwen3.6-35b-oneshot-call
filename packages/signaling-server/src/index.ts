import { WebSocket, WebSocketServer } from "ws";

type Peer = {
	username: string;
	ws: WebSocket;
	roomId: string | null;
	isCaller: boolean | null;
};

const peersByWs = new Map<WebSocket, Peer>();
const roomsById = new Map<string, Set<WebSocket>>();

function getOtherPeer(ws: WebSocket): Peer | null {
	const roomId = peersByWs.get(ws)?.roomId;
	if (!roomId) return null;
	const room = roomsById.get(roomId);
	if (!room) return null;
	for (const otherWs of room) {
		if (otherWs !== ws) return peersByWs.get(otherWs) ?? null;
	}
	return null;
}

function cleanupPeer(ws: WebSocket): void {
	const peer = peersByWs.get(ws);
	if (!peer) return;

	if (peer.roomId) {
		const room = roomsById.get(peer.roomId);
		if (room) {
			room.delete(ws);
			if (room.size === 0) {
				roomsById.delete(peer.roomId);
			} else {
				const other = getOtherPeer(ws);
				if (other) {
					other.ws.send(JSON.stringify({ type: "peer-left" }));
				}
			}
		}
		peer.roomId = null;
	}

	peersByWs.delete(ws);
}

const server = new WebSocketServer({ port: 3001 });

server.on("listening", () => {
	console.log("signaling server running on ws://localhost:3001");
});

server.on("connection", (client: WebSocket) => {
	client.send(JSON.stringify({ type: "ready" }));

	client.on("message", (raw: Buffer | Uint8Array) => {
		let msg: Record<string, unknown>;
		try {
			msg = JSON.parse(raw.toString()) as Record<string, unknown>;
		} catch {
			client.send(JSON.stringify({ type: "error", message: "Invalid JSON" }));
			return;
		}

		switch (msg.type) {
			case "join": {
				const roomId = msg.roomId as string;
				const username = msg.username as string;

				if (
					!roomId || !username ||
					typeof roomId !== "string" ||
					typeof username !== "string"
				) {
					client.send(JSON.stringify({
						type: "error",
						message: "Missing roomId or username",
					}));
					return;
				}

				if (
					peersByWs.has(client) &&
					peersByWs.get(client)!.roomId !== null
				) {
					client.send(JSON.stringify({
						type: "error",
						message: "Already in a room",
					}));
					return;
				}

				const peer: Peer = {
					username,
					ws: client,
					roomId,
					isCaller: null,
				};
				peersByWs.set(client, peer);

				if (!roomsById.has(roomId)) {
					roomsById.set(roomId, new Set());
				}
				roomsById.get(roomId)!.add(client);

				client.send(JSON.stringify({
					type: "connected",
					roomId,
					username,
				}));

				if (roomsById.get(roomId)!.size === 2) {
					const peers = Array.from(roomsById.get(roomId)!).map(
						(ws) => peersByWs.get(ws)!,
					);
					peers[0].isCaller = true;
					peers[1].isCaller = false;
					peers[0].ws.send(JSON.stringify({
						type: "call-started",
						isCaller: true,
					}));
					peers[1].ws.send(JSON.stringify({
						type: "call-started",
						isCaller: false,
					}));
				}
				break;
			}

			case "leave": {
				cleanupPeer(client);
				break;
			}

			case "call-offer": {
				const other = getOtherPeer(client);
				if (other) {
					other.ws.send(JSON.stringify({
						type: "call-offer",
						sdp: msg.sdp,
					}));
				}
				break;
			}

			case "call-answer": {
				const other = getOtherPeer(client);
				if (other) {
					other.ws.send(JSON.stringify({
						type: "call-answer",
						sdp: msg.sdp,
					}));
				}
				break;
			}

			case "ice-candidate": {
				const other = getOtherPeer(client);
				if (other) {
					other.ws.send(JSON.stringify({
						type: "ice-candidate",
						candidate: msg.candidate,
					}));
				}
				break;
			}

			case "hang-up": {
				const other = getOtherPeer(client);
				if (other) {
					other.ws.send(JSON.stringify({ type: "call-ended" }));
				}
				client.close();
				cleanupPeer(client);
				break;
			}

			default:
				console.warn("unknown message type:", msg.type);
				break;
		}
	});

	client.on("close", () => {
		cleanupPeer(client);
	});

	client.on("error", () => {
		cleanupPeer(client);
	});
});

process.on("SIGINT", () => {
	server.close(() => {
		process.exit(0);
	});
});
