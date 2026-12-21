import type { NetworkMode } from "./protocol";

export const dataChannelLabel = "japps-multiplayer-v1";

export function createPeer(mode: NetworkMode) {
  return new RTCPeerConnection({
    iceServers:
      mode === "online"
        ? [
            {
              urls: [
                "stun:stun.l.google.com:19302",
                "stun:stun1.l.google.com:19302",
              ],
            },
          ]
        : [],
  });
}

// Manual signaling uses a single offer and answer with all ICE candidates
// attached. A later candidate would otherwise require a third exchange.
export async function gatherDescription(
  peer: RTCPeerConnection,
): Promise<string> {
  if (!peer.localDescription)
    throw new Error("Missing connection information.");
  if (peer.iceGatheringState !== "complete") {
    await new Promise<void>((resolve, reject) => {
      function cleanup() {
        peer.removeEventListener("icegatheringstatechange", changed);
        peer.removeEventListener("signalingstatechange", changed);
        clearTimeout(timer);
      }
      function changed() {
        if (peer.signalingState === "closed") {
          cleanup();
          reject(new Error("Connection cancelled."));
        } else if (peer.iceGatheringState === "complete") {
          cleanup();
          resolve();
        }
      }
      const timer = setTimeout(() => {
        cleanup();
        if (peer.localDescription?.sdp.includes("a=candidate:")) resolve();
        else
          reject(
            new Error(
              "Could not gather connection details. Check your network and retry.",
            ),
          );
      }, 12000);
      peer.addEventListener("icegatheringstatechange", changed);
      peer.addEventListener("signalingstatechange", changed);
      changed();
    });
  }
  const sdp = peer.localDescription?.sdp;
  if (!sdp?.includes("a=candidate:"))
    throw new Error(
      "No connection candidates found. Check your network and retry.",
    );
  return sdp;
}
