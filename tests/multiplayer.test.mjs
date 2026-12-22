import assert from "node:assert/strict";
import { test } from "node:test";
import {
  decodeMessage,
  decodeSignal,
  encodeMessage,
  encodeSignal,
  matchingAnswer,
  maxSignalLength,
} from "../src/lib/multiplayer/protocol.ts";

const offer = {
  version: 1,
  type: "offer",
  game: "ludo",
  mode: "lan",
  room: "0123456789abcdef0123456789abcdef",
  invitation: "fedcba9876543210fedcba9876543210",
  seat: 2,
  playerCount: 4,
  sdp: "v=0\r\na=candidate:example\r\n",
};

test("multiplayer invitations round-trip as both codes and shareable links", () => {
  const code = encodeSignal(offer);
  assert.deepEqual(decodeSignal(code), offer);
  assert.deepEqual(
    decodeSignal(`https://japps.example/games/ludo#invite=${code}`),
    offer,
  );
  assert.deepEqual(decodeSignal(`  ${code}  `), offer);
});

test("signaling rejects malformed and unsupported invitations", () => {
  for (const patch of [
    { version: 2 },
    { mode: "local" },
    { game: "../chess" },
    { seat: 0 },
    { seat: 4 },
    { playerCount: 5 },
    { playerCount: 2.5 },
    { room: "invalid" },
    { invitation: "invalid" },
    { sdp: "invalid" },
  ]) {
    assert.equal(decodeSignal(encodeSignal({ ...offer, ...patch })), null);
  }
  assert.equal(decodeSignal("malformed code"), null);
  assert.equal(decodeSignal("A".repeat(maxSignalLength + 1)), null);
  assert.throws(() =>
    encodeSignal({ ...offer, sdp: "x".repeat(maxSignalLength) }),
  );
});

test("a response can be applied only to the exact invitation it answers", () => {
  const answer = { ...offer, type: "answer" };
  assert.equal(matchingAnswer(offer, answer), true);
  for (const patch of [
    { type: "offer" },
    { room: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" },
    { invitation: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" },
    { game: "chess" },
    { mode: "online" },
    { playerCount: 3 },
    { seat: 1 },
  ]) {
    assert.equal(matchingAnswer(offer, { ...answer, ...patch }), false);
  }
});

test("room messages round-trip and remain scoped to the room", () => {
  const action = { type: "roll", value: 6 };
  const commit = { type: "commit", revision: 2, seat: 3, action };
  const wire = encodeMessage(offer.room, commit);
  assert.deepEqual(decodeMessage(wire, offer.room, 4), {
    version: 1,
    room: offer.room,
    ...commit,
  });
  assert.equal(decodeMessage(wire, "other", 4), null);
  assert.equal(decodeMessage(wire, offer.room, 3), null);
});

test("wire validation rejects bad revisions, impossible seats and roster claims", () => {
  for (const message of [
    { type: "commit", revision: -1, seat: 1, action: {} },
    { type: "commit", revision: 1.5, seat: 1, action: {} },
    { type: "commit", revision: 1, seat: 5, action: {} },
    { type: "request", revision: Number.MAX_SAFE_INTEGER + 1, action: {} },
    { type: "request", revision: 0 },
    { type: "lobby", joined: [1, 2] },
    { type: "lobby", joined: [0, 1, 1] },
    { type: "lobby", joined: [0, 5] },
    { type: "unknown" },
  ]) {
    const wire = encodeMessage(offer.room, message);
    assert.equal(decodeMessage(wire, offer.room, 4), null);
  }
  assert.equal(decodeMessage("x".repeat(20_000), offer.room, 4), null);
  assert.throws(() =>
    encodeMessage(offer.room, {
      type: "request",
      revision: 0,
      action: "x".repeat(20_000),
    }),
  );
});
