import { createPeer, dataChannelLabel, gatherDescription } from "./peer";
import {
  createIdentifier,
  decodeMessage,
  decodeSignal,
  encodeMessage,
  encodeSignal,
  type GameMode,
  isNetworkMode,
  type MessageBody,
  matchingAnswer,
  type Offer,
  type RoomMessage,
} from "./protocol";

type Status = "idle" | "lobby" | "playing" | "disconnected";
type Role = "host" | "guest";
type SlotStatus =
  "empty" | "invited" | "preparing" | "connecting" | "connected";

export interface MultiplayerOptions<State> {
  game: string;
  mode: GameMode;
  playerCount: number;
  allowedPlayerCounts?: readonly number[];
  createState: (count: number) => State;
  applyAction: (state: State, seat: number, action: unknown) => State | null;
  prepareAction?: (
    state: State,
    seat: number,
    request: unknown,
  ) => unknown | null;
}

interface Slot {
  seat: number;
  status: SlotStatus;
  invitation: string | null;
}

interface Peer {
  connection: RTCPeerConnection;
  channel: RTCDataChannel | null;
  offer: Offer | null;
  status: Exclude<SlotStatus, "empty">;
  invitation: string | null;
  disconnectTimer?: ReturnType<typeof setTimeout>;
  connectTimer?: ReturnType<typeof setTimeout>;
}

interface Snapshot<State> {
  status: Status;
  role: Role | null;
  seat: number | null;
  playerCount: number;
  state: State | null;
  revision: number;
  pending: boolean;
  joined: readonly number[];
  slots: readonly Slot[];
  answer: string | null;
  error: string | null;
}

export interface MultiplayerSession<State> extends Snapshot<State> {
  sendAction(action: unknown): boolean;
  leave(): void;
  createRoom(): void;
  invite(seat: number): Promise<void>;
  acceptAnswer(seat: number, answer: string): Promise<void>;
  join(invitation: string): Promise<void>;
  start(): void;
}

function initialSnapshot<State>(playerCount: number): Snapshot<State> {
  return {
    status: "idle",
    role: null,
    seat: null,
    playerCount,
    state: null,
    revision: 0,
    pending: false,
    joined: [],
    slots: [],
    answer: null,
    error: null,
  };
}

export class RoomSession<State> {
  private snapshot: Snapshot<State>;
  private readonly listeners = new Set<() => void>();
  private readonly peers = new Map<number, Peer>();
  private room: string | null = null;
  private pendingTimer?: ReturnType<typeof setTimeout>;

  constructor(private options: MultiplayerOptions<State>) {
    this.snapshot = initialSnapshot(options.playerCount);
  }

  configure(options: MultiplayerOptions<State>) {
    this.options = options;
  }

  getSnapshot = () => this.snapshot;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private update(patch: Partial<Snapshot<State>>) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }

  private validCount(count: number) {
    return (
      Number.isInteger(count) &&
      count >= 2 &&
      count <= 4 &&
      (this.options.allowedPlayerCounts ?? [2, 3, 4]).includes(count)
    );
  }

  private isCurrent(seat: number, peer: Peer) {
    return this.peers.get(seat) === peer;
  }

  private closePeer(peer: Peer) {
    clearTimeout(peer.disconnectTimer);
    clearTimeout(peer.connectTimer);
    peer.channel?.close();
    peer.connection.close();
  }

  private clearPending() {
    clearTimeout(this.pendingTimer);
    this.pendingTimer = undefined;
  }

  private closePeers() {
    const peers = Array.from(this.peers.values());
    this.peers.clear();
    for (const peer of peers) this.closePeer(peer);
    this.clearPending();
  }

  private disconnect(message: string) {
    if (
      this.snapshot.status === "idle" ||
      this.snapshot.status === "disconnected"
    )
      return;
    if (this.snapshot.role === "host") this.broadcast({ type: "closed" });
    this.closePeers();
    this.update({ status: "disconnected", error: message, pending: false });
  }

  leave = () => {
    if (this.snapshot.role === "host") this.broadcast({ type: "closed" });
    this.closePeers();
    this.room = null;
    this.update(initialSnapshot(this.options.playerCount));
  };

  createRoom = () => {
    if (this.snapshot.status !== "idle" || !isNetworkMode(this.options.mode))
      return;
    const count = this.options.playerCount;
    if (!this.validCount(count)) {
      this.update({ error: "Select a valid number of players." });
      return;
    }
    this.room = createIdentifier();
    this.update({
      role: "host",
      status: "lobby",
      seat: 0,
      playerCount: count,
      error: null,
      joined: [0],
      slots: Array.from({ length: count - 1 }, (_, index) => ({
        seat: index + 1,
        status: "empty",
        invitation: null,
      })),
    });
  };

  private send(peer: Peer, message: MessageBody) {
    if (
      !this.room ||
      peer.channel?.readyState !== "open" ||
      peer.channel.bufferedAmount > 128 * 1024
    )
      return false;
    try {
      peer.channel.send(encodeMessage(this.room, message));
      return true;
    } catch {
      return false;
    }
  }

  private broadcast(message: MessageBody) {
    // Send to every open peer even if an individual send fails.
    let success = true;
    for (const peer of this.peers.values()) {
      if (peer.status === "connected" && !this.send(peer, message))
        success = false;
    }
    return success;
  }

  private updateLobby() {
    if (this.snapshot.role !== "host" || this.snapshot.status !== "lobby")
      return;
    const slots: Slot[] = Array.from(
      { length: this.snapshot.playerCount - 1 },
      (_, index) => {
        const seat = index + 1;
        const peer = this.peers.get(seat);
        return {
          seat,
          status: peer?.status ?? "empty",
          invitation: peer?.invitation ?? null,
        };
      },
    );
    const joined = [
      0,
      ...slots
        .filter(({ status }) => status === "connected")
        .map(({ seat }) => seat),
    ];
    this.update({ slots, joined });
    for (const slot of slots) {
      const peer = this.peers.get(slot.seat);
      if (
        peer?.status === "connected" &&
        !this.send(peer, { type: "lobby", joined })
      ) {
        this.peerFailed(
          slot.seat,
          peer,
          "A player could not connect. Create another invitation.",
        );
        return;
      }
    }
  }

  private peerFailed(seat: number, peer: Peer, message: string) {
    if (!this.isCurrent(seat, peer)) return;
    if (this.snapshot.status === "lobby" && this.snapshot.role === "host") {
      this.peers.delete(seat);
      this.closePeer(peer);
      this.update({ error: message });
      this.updateLobby();
    } else {
      this.disconnect(message);
    }
  }

  private bindChannel(seat: number, peer: Peer, channel: RTCDataChannel) {
    if (
      !this.isCurrent(seat, peer) ||
      peer.channel ||
      channel.label !== dataChannelLabel ||
      !channel.ordered ||
      channel.maxRetransmits !== null ||
      channel.maxPacketLifeTime !== null
    ) {
      channel.close();
      return;
    }
    peer.channel = channel;
    const opened = () => {
      if (!this.isCurrent(seat, peer)) return;
      clearTimeout(peer.connectTimer);
      if (peer.status === "connected") return;
      peer.status = "connected";
      this.updateLobby();
    };
    channel.addEventListener("open", opened);
    channel.addEventListener("message", (event) => {
      if (this.isCurrent(seat, peer)) this.receive(seat, peer, event.data);
    });
    const failed = () =>
      this.peerFailed(
        seat,
        peer,
        "A player disconnected. You can create a new match.",
      );
    channel.addEventListener("close", failed);
    channel.addEventListener("error", failed);
    if (channel.readyState === "open") opened();
  }

  private trackPeer(seat: number, peer: Peer) {
    this.peers.set(seat, peer);
    peer.connection.addEventListener("connectionstatechange", () => {
      if (!this.isCurrent(seat, peer)) return;
      clearTimeout(peer.disconnectTimer);
      const state = peer.connection.connectionState;
      const fail = () =>
        this.peerFailed(
          seat,
          peer,
          this.snapshot.status === "playing"
            ? "A player disconnected. You can create a new match."
            : "Connection failed. Check the network and try a new invitation.",
        );
      if (state === "failed" || state === "closed") fail();
      else if (state === "disconnected") {
        // ICE can recover after a brief network interruption without re-pairing.
        peer.disconnectTimer = setTimeout(fail, 10000);
      }
    });
  }

  invite = async (seat: number) => {
    const { status, role, playerCount } = this.snapshot;
    const { mode, game } = this.options;
    if (
      status !== "lobby" ||
      role !== "host" ||
      !this.room ||
      !isNetworkMode(mode) ||
      !Number.isInteger(seat) ||
      seat < 1 ||
      seat >= playerCount
    )
      return;
    const previous = this.peers.get(seat);
    if (previous?.status === "connected" || previous?.status === "preparing")
      return;
    if (previous) {
      this.peers.delete(seat);
      this.closePeer(previous);
    }
    let peer: Peer | undefined;
    try {
      const connection = createPeer(mode);
      peer = {
        connection,
        channel: null,
        offer: null,
        status: "preparing",
        invitation: null,
      };
      this.trackPeer(seat, peer);
      this.bindChannel(
        seat,
        peer,
        connection.createDataChannel(dataChannelLabel),
      );
      this.update({ error: null });
      this.updateLobby();
      const room = this.room;
      await connection.setLocalDescription(await connection.createOffer());
      const sdp = await gatherDescription(connection);
      if (!this.isCurrent(seat, peer) || this.snapshot.status !== "lobby")
        return;
      const offer: Offer = {
        version: 1,
        type: "offer",
        game,
        mode,
        room,
        invitation: createIdentifier(),
        playerCount,
        seat,
        sdp,
      };
      peer.offer = offer;
      peer.status = "invited";
      peer.invitation = encodeSignal(offer);
      this.updateLobby();
    } catch {
      if (peer)
        this.peerFailed(
          seat,
          peer,
          "Could not create an invitation. Check your network and try again.",
        );
      else this.update({ error: "WebRTC is unavailable in this browser." });
    }
  };

  acceptAnswer = async (seat: number, code: string) => {
    const peer = this.peers.get(seat);
    if (
      this.snapshot.status !== "lobby" ||
      this.snapshot.role !== "host" ||
      peer?.status !== "invited" ||
      !peer.offer
    )
      return;
    const answer = decodeSignal(code);
    if (!answer || !matchingAnswer(peer.offer, answer)) {
      this.update({
        error: "This response does not match the invitation for this player.",
      });
      return;
    }
    peer.status = "connecting";
    peer.connectTimer = setTimeout(() => {
      this.peerFailed(
        seat,
        peer,
        "Connection timed out. Check the network and create a new invitation.",
      );
    }, 25000);
    this.update({ error: null });
    this.updateLobby();
    try {
      await peer.connection.setRemoteDescription({
        type: "answer",
        sdp: answer.sdp,
      });
    } catch {
      this.peerFailed(
        seat,
        peer,
        "This response could not be used. Create a new invitation.",
      );
    }
  };

  join = async (code: string) => {
    if (this.snapshot.status !== "idle") return;
    const signal = decodeSignal(code);
    if (
      signal?.type !== "offer" ||
      signal.game !== this.options.game ||
      signal.mode !== this.options.mode ||
      !this.validCount(signal.playerCount)
    ) {
      this.update({
        error: "Enter a valid invitation for this game and connection mode.",
      });
      return;
    }
    this.room = signal.room;
    this.update({
      status: "lobby",
      role: "guest",
      seat: signal.seat,
      playerCount: signal.playerCount,
      joined: [0],
      error: null,
    });
    let peer: Peer | undefined;
    try {
      const connection = createPeer(signal.mode);
      peer = {
        connection,
        channel: null,
        offer: signal,
        status: "preparing",
        invitation: null,
      };
      const guestPeer = peer;
      this.trackPeer(signal.seat, peer);
      connection.addEventListener("datachannel", (event) =>
        this.bindChannel(signal.seat, guestPeer, event.channel),
      );
      await connection.setRemoteDescription({ type: "offer", sdp: signal.sdp });
      await connection.setLocalDescription(await connection.createAnswer());
      const sdp = await gatherDescription(connection);
      if (!this.isCurrent(signal.seat, peer)) return;
      peer.status = "connecting";
      this.update({ answer: encodeSignal({ ...signal, type: "answer", sdp }) });
    } catch {
      if (peer)
        this.peerFailed(
          signal.seat,
          peer,
          "Could not use this invitation. Ask the host for a new one.",
        );
      else this.disconnect("WebRTC is unavailable in this browser.");
    }
  };

  start = () => {
    const { role, status, playerCount, joined } = this.snapshot;
    if (
      role !== "host" ||
      status !== "lobby" ||
      joined.length !== playerCount ||
      Array.from(this.peers.values()).some(
        (peer) => peer.channel?.readyState !== "open",
      )
    )
      return;
    const state = this.options.createState(playerCount);
    if (!this.broadcast({ type: "start" })) {
      this.disconnect("A player disconnected before the match began.");
      return;
    }
    this.update({ status: "playing", state, revision: 0, error: null });
  };

  private commit(seat: number, request: unknown): boolean {
    const { state, revision, status } = this.snapshot;
    if (status !== "playing" || state === null || !this.room) return false;
    try {
      const action = this.options.prepareAction
        ? this.options.prepareAction(state, seat, request)
        : request;
      if (action === null || action === undefined) return false;

      const message = {
        type: "commit" as const,
        revision: revision + 1,
        seat,
        action,
      };
      // Apply the exact representation peers will receive, including any
      // optional fields omitted by JSON serialization.
      const wire = decodeMessage(
        encodeMessage(this.room, message),
        this.room,
        this.snapshot.playerCount,
      );
      if (wire?.type !== "commit") return false;
      const next = this.options.applyAction(state, seat, wire.action);
      if (next === null) return false;
      if (!this.broadcast(wire)) {
        this.disconnect("A player disconnected while synchronizing the match.");
        return false;
      }
      this.update({
        state: next,
        revision: message.revision,
        error: null,
      });
      return true;
    } catch {
      return false;
    }
  }

  sendAction = (action: unknown): boolean => {
    const { status, seat, role, revision, pending } = this.snapshot;
    if (status !== "playing" || seat === null || pending) return false;
    if (role === "host") return this.commit(seat, action);
    const peer = this.peers.get(seat);
    if (!peer || !this.send(peer, { type: "request", revision, action })) {
      this.disconnect(
        "Could not send a game action. The connection has closed.",
      );
      return false;
    }
    this.update({ pending: true });
    this.pendingTimer = setTimeout(
      () => this.disconnect("The host stopped responding."),
      20000,
    );
    return true;
  };

  private receive(seat: number, peer: Peer, input: unknown) {
    if (!this.room) return;
    const { role, status, playerCount, revision } = this.snapshot;
    const message = decodeMessage(input, this.room, playerCount);
    if (!message) {
      this.peerFailed(
        seat,
        peer,
        "A player sent an invalid multiplayer message.",
      );
      return;
    }
    if (role === "host") {
      if (message.type !== "request" || status !== "playing") {
        this.peerFailed(
          seat,
          peer,
          "A player sent an unexpected multiplayer message.",
        );
      } else if (
        message.revision !== revision ||
        !this.commit(seat, message.action)
      ) {
        if (!this.send(peer, { type: "reject", revision: message.revision }))
          this.peerFailed(seat, peer, "A player disconnected.");
      }
      return;
    }
    this.receiveFromHost(message, seat);
  }

  private receiveFromHost(message: RoomMessage, seat: number) {
    const { status, state, revision, playerCount } = this.snapshot;
    if (message.type === "closed") {
      this.disconnect("The host closed the room.");
      return;
    }
    if (
      message.type === "lobby" &&
      status === "lobby" &&
      message.joined.includes(seat)
    ) {
      this.update({ joined: message.joined, answer: null });
      return;
    }
    if (
      message.type === "start" &&
      status === "lobby" &&
      this.snapshot.joined.length === playerCount
    ) {
      this.update({
        status: "playing",
        state: this.options.createState(playerCount),
        revision: 0,
      });
      return;
    }
    if (status === "playing" && message.type === "reject") {
      if (message.revision === revision && this.snapshot.pending) {
        this.clearPending();
        this.update({
          pending: false,
          error: "That action was rejected. Please try again.",
        });
      }
      return;
    }
    if (
      status === "playing" &&
      state !== null &&
      message.type === "commit" &&
      message.revision === revision + 1
    ) {
      try {
        const next = this.options.applyAction(
          state,
          message.seat,
          message.action,
        );
        if (next !== null) {
          this.clearPending();
          this.update({
            state: next,
            revision: message.revision,
            pending: false,
            error: null,
          });
          return;
        }
      } catch {
        // Invalid host actions must not be applied to the local match.
      }
    }
    this.disconnect("The game could not synchronize with the host.");
  }
}
