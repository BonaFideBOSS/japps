export type GameMode = "computer" | "local" | "lan" | "online";
export type NetworkMode = Extract<GameMode, "lan" | "online">;

export function isNetworkMode(mode: unknown): mode is NetworkMode {
  return mode === "lan" || mode === "online";
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const invitationFragment = "#invite=";
export const maxSignalLength = 64 * 1024;
const maxMessageLength = 16 * 1024;
const identifierPattern = /^[a-f0-9]{32}$/;

interface SignalBase {
  version: 1;
  game: string;
  mode: NetworkMode;
  room: string;
  invitation: string;
  seat: number;
  playerCount: number;
}

export interface Offer extends SignalBase {
  type: "offer";
  sdp: string;
}

export interface Answer extends SignalBase {
  type: "answer";
  sdp: string;
}

export type Signal = Offer | Answer;

export function createIdentifier(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export function encodeSignal(signal: Signal): string {
  const bytes = new TextEncoder().encode(JSON.stringify(signal));
  const code = btoa(
    Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""),
  )
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  if (code.length > maxSignalLength)
    throw new Error("Invitation is too large.");
  return code;
}

export function decodeSignal(input: string): Signal | null {
  if (input.length > maxSignalLength + 2048) return null;
  const trimmed = input.trim();
  const marker = trimmed.indexOf(invitationFragment);
  const token =
    marker >= 0 ? trimmed.slice(marker + invitationFragment.length) : trimmed;
  if (token.length > maxSignalLength || !/^[A-Za-z0-9_-]+$/.test(token))
    return null;
  try {
    const bytes = Uint8Array.from(
      atob(token.replaceAll("-", "+").replaceAll("_", "/")),
      (character) => character.charCodeAt(0),
    );
    const data: unknown = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    if (
      !isRecord(data) ||
      data.version !== 1 ||
      typeof data.game !== "string" ||
      !/^[a-z][a-z0-9-]{0,31}$/.test(data.game) ||
      !isNetworkMode(data.mode) ||
      typeof data.room !== "string" ||
      !identifierPattern.test(data.room) ||
      typeof data.invitation !== "string" ||
      !identifierPattern.test(data.invitation) ||
      typeof data.playerCount !== "number" ||
      !Number.isInteger(data.playerCount) ||
      data.playerCount < 2 ||
      data.playerCount > 4 ||
      typeof data.seat !== "number" ||
      !Number.isInteger(data.seat) ||
      data.seat < 1 ||
      data.seat >= data.playerCount ||
      (data.type !== "offer" && data.type !== "answer") ||
      typeof data.sdp !== "string" ||
      !data.sdp.startsWith("v=0") ||
      data.sdp.length > maxSignalLength
    )
      return null;

    return {
      version: 1,
      game: data.game,
      mode: data.mode,
      room: data.room,
      invitation: data.invitation,
      seat: data.seat,
      playerCount: data.playerCount,
      type: data.type,
      sdp: data.sdp,
    };
  } catch {
    return null;
  }
}

export function matchingAnswer(offer: Offer, answer: Signal): answer is Answer {
  return (
    answer.type === "answer" &&
    answer.game === offer.game &&
    answer.room === offer.room &&
    answer.invitation === offer.invitation &&
    answer.mode === offer.mode &&
    answer.seat === offer.seat &&
    answer.playerCount === offer.playerCount
  );
}

type MessageBody =
  | { type: "lobby"; joined: number[] }
  | { type: "start" }
  | { type: "request"; revision: number; action: unknown }
  | { type: "commit"; revision: number; seat: number; action: unknown }
  | { type: "reject"; revision: number }
  | { type: "closed" };

export type RoomMessage = MessageBody & { version: 1; room: string };

export function encodeMessage(room: string, message: MessageBody): string {
  const encoded = JSON.stringify({ version: 1, room, ...message });
  if (encoded.length > maxMessageLength)
    throw new Error("Game message is too large.");
  return encoded;
}

function validRevision(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function validSeat(value: unknown, count: number): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < count
  );
}

export function decodeMessage(
  input: unknown,
  room: string,
  count: number,
): RoomMessage | null {
  if (typeof input !== "string" || input.length > maxMessageLength) return null;
  let data: unknown;
  try {
    data = JSON.parse(input);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== 1 || data.room !== room) return null;
  const base = { version: 1 as const, room };
  switch (data.type) {
    case "lobby":
      if (
        !Array.isArray(data.joined) ||
        data.joined.length > count ||
        !data.joined.every((seat) => validSeat(seat, count)) ||
        !data.joined.includes(0) ||
        new Set(data.joined).size !== data.joined.length
      )
        return null;
      return { ...base, type: data.type, joined: data.joined };
    case "start":
    case "closed":
      return { ...base, type: data.type };
    case "request":
      if (!validRevision(data.revision) || !Object.hasOwn(data, "action"))
        return null;
      return {
        ...base,
        type: data.type,
        revision: data.revision,
        action: data.action,
      };
    case "commit":
      if (
        !validRevision(data.revision) ||
        !validSeat(data.seat, count) ||
        !Object.hasOwn(data, "action")
      )
        return null;
      return {
        ...base,
        type: data.type,
        revision: data.revision,
        seat: data.seat,
        action: data.action,
      };
    case "reject":
      if (!validRevision(data.revision)) return null;
      return { ...base, type: data.type, revision: data.revision };
    default:
      return null;
  }
}

export type { MessageBody };
