"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { decodeSignal, type NetworkMode } from "./protocol";
import {
  type MultiplayerOptions,
  type MultiplayerSession,
  RoomSession,
} from "./session";

export { type GameMode, isNetworkMode } from "./protocol";
export type { MultiplayerSession };

function invitationMode(game: string): NetworkMode | null {
  if (typeof window === "undefined") return null;
  const signal = decodeSignal(window.location.hash);
  return signal?.type === "offer" && signal.game === game ? signal.mode : null;
}

export function useInvitationMode(
  game: string,
  onInvitation: (mode: NetworkMode) => void,
) {
  useEffect(() => {
    const readInvitation = () => {
      const mode = invitationMode(game);
      if (mode) onInvitation(mode);
    };
    readInvitation();
    window.addEventListener("hashchange", readInvitation);
    return () => window.removeEventListener("hashchange", readInvitation);
  }, [game, onInvitation]);
}

export function useMultiplayer<State>(
  options: MultiplayerOptions<State>,
): MultiplayerSession<State> {
  const [room] = useState(() => new RoomSession(options));
  room.configure(options);
  const snapshot = useSyncExternalStore(
    room.subscribe,
    room.getSnapshot,
    room.getSnapshot,
  );
  // Every peer connection belongs to the mode in which it was created.
  // biome-ignore lint/correctness/useExhaustiveDependencies: Changing mode closes the previous room.
  useEffect(() => () => room.leave(), [room, options.mode]);

  return {
    ...snapshot,
    sendAction: room.sendAction,
    leave: room.leave,
    createRoom: room.createRoom,
    invite: room.invite,
    acceptAnswer: room.acceptAnswer,
    join: room.join,
    start: room.start,
  };
}
