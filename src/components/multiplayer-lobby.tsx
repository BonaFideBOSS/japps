"use client";

import { Copy, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  invitationFragment,
  maxSignalLength,
} from "@/lib/multiplayer/protocol";
import type {
  GameMode,
  MultiplayerSession,
} from "@/lib/multiplayer/use-multiplayer";

export function GameModeSelect({
  id,
  value,
  onValueChange,
}: {
  id: string;
  value: GameMode;
  onValueChange: (mode: GameMode) => void;
}) {
  return (
    <div className="game-setting">
      <label htmlFor={id}>Play mode</label>
      <Select
        value={value}
        onValueChange={(mode) => onValueChange(mode as GameMode)}
      >
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="computer">Vs. computer</SelectItem>
          <SelectItem value="local">Same device</SelectItem>
          <SelectItem value="lan">Local network</SelectItem>
          <SelectItem value="online">Online</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback("Copied");
    } catch {
      setFeedback("Select the field and copy it.");
    }
  }
  return (
    <div className="grid gap-1.5">
      <div className="flex min-w-0 gap-2">
        <Input
          aria-label={label}
          readOnly
          value={value}
          onFocus={(event) => event.target.select()}
        />
        <Button
          variant="outline"
          onClick={copy}
          aria-label={`Copy ${label.toLowerCase()}`}
        >
          <Copy /> Copy
        </Button>
      </div>
      {feedback && (
        <span className="text-xs text-muted-foreground" role="status">
          {feedback}
        </span>
      )}
    </div>
  );
}

function InviteSlot({
  slot,
  session,
}: {
  slot: MultiplayerSession<unknown>["slots"][number];
  session: MultiplayerSession<unknown>;
}) {
  const [response, setResponse] = useState("");
  const { seat, status, invitation } = slot;
  const link = invitation
    ? `${window.location.origin}${window.location.pathname}${invitationFragment}${invitation}`
    : "";
  return (
    <section
      className="grid gap-3 rounded-xl border border-border bg-background/35 p-3"
      aria-label={`Player ${seat + 1}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>Player {seat + 1}</strong>
        {status === "connected" ? (
          <span className="text-sm text-emerald-300">Connected</span>
        ) : status === "preparing" ? (
          <span role="status" className="text-sm text-muted-foreground">
            Preparing invitation…
          </span>
        ) : status === "connecting" ? (
          <span role="status" className="text-sm text-muted-foreground">
            Connecting…
          </span>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setResponse("");
              void session.invite(seat);
            }}
          >
            {status === "empty" ? "Invite player" : "New invitation"}
          </Button>
        )}
      </div>
      {status === "invited" && invitation && (
        <>
          <p className="text-sm text-muted-foreground">
            Share this invitation with your opponent.
          </p>
          <CopyField
            key={invitation}
            label={`Invitation for player ${seat + 1}`}
            value={link}
          />
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void session.acceptAnswer(seat, response);
            }}
          >
            <Input
              aria-label={`Response from player ${seat + 1}`}
              placeholder="Paste response code"
              value={response}
              maxLength={maxSignalLength + 2048}
              onChange={(event) => setResponse(event.target.value)}
            />
            <Button type="submit" disabled={!response.trim()}>
              Connect player
            </Button>
          </form>
        </>
      )}
      {status === "connecting" && (
        <Button
          variant="outline"
          onClick={() => {
            setResponse("");
            void session.invite(seat);
          }}
        >
          Retry with new invitation
        </Button>
      )}
    </section>
  );
}

export function MultiplayerLobby({
  session,
}: {
  session: MultiplayerSession<unknown>;
}) {
  const [invitation, setInvitation] = useState("");
  useEffect(() => {
    if (session.status !== "idle") return;
    function loadInvitation() {
      if (window.location.hash.startsWith(invitationFragment))
        setInvitation(window.location.hash);
    }
    loadInvitation();
    window.addEventListener("hashchange", loadInvitation);
    return () => window.removeEventListener("hashchange", loadInvitation);
  }, [session.status]);

  return (
    <section className="play-area">
      <div className="grid w-full max-w-md gap-4 rounded-2xl border border-border bg-card/90 p-5 sm:p-6">
        <div className="grid justify-items-center gap-2 text-center">
          <Users size={30} className="text-primary" aria-hidden="true" />
          <h2 className="text-xl font-bold">
            {session.status === "disconnected"
              ? "Match disconnected"
              : "Multiplayer lobby"}
          </h2>
        </div>
        {session.error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 p-3 text-sm text-red-300"
          >
            {session.error}
          </p>
        )}
        {session.status === "idle" ? (
          <>
            <Button size="lg" onClick={session.createRoom}>
              Create room
            </Button>
            <form
              className="grid gap-2 border-t border-border pt-4"
              onSubmit={(event) => {
                event.preventDefault();
                void session.join(invitation);
                if (window.location.hash.startsWith(invitationFragment)) {
                  window.history.replaceState(
                    window.history.state,
                    "",
                    window.location.pathname + window.location.search,
                  );
                }
              }}
            >
              <label
                className="text-sm font-medium"
                htmlFor="multiplayer-invitation"
              >
                Join a room
              </label>
              <Input
                id="multiplayer-invitation"
                placeholder="Paste invitation link or code"
                value={invitation}
                maxLength={maxSignalLength + 2048}
                onChange={(event) => setInvitation(event.target.value)}
              />
              <Button
                variant="outline"
                type="submit"
                disabled={!invitation.trim()}
              >
                Join room
              </Button>
            </form>
            <p className="text-sm text-muted-foreground">
              Connections are direct and depend on the players’ networks.
            </p>
          </>
        ) : session.status === "disconnected" ? (
          <Button
            onClick={() => {
              setInvitation("");
              session.leave();
            }}
          >
            Back to lobby
          </Button>
        ) : (
          <>
            <p role="status" className="text-center text-sm font-medium">
              {session.joined.length} of {session.playerCount} players connected
            </p>
            {session.role === "host" ? (
              <>
                <section className="grid gap-2">
                  <div className="flex items-center justify-between rounded-xl border border-border bg-background/35 p-3">
                    <strong>Player 1 · You</strong>
                    <span className="text-sm text-emerald-300">Host</span>
                  </div>
                  {session.slots.map((slot) => (
                    <InviteSlot key={slot.seat} slot={slot} session={session} />
                  ))}
                </section>
                <Button
                  size="lg"
                  disabled={session.joined.length !== session.playerCount}
                  onClick={session.start}
                >
                  Start match
                </Button>
                {session.joined.length !== session.playerCount && (
                  <p className="text-center text-sm text-muted-foreground">
                    Waiting for all players to join.
                  </p>
                )}
              </>
            ) : session.answer ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Send this response code back to the host to finish connecting.
                </p>
                <CopyField label="Response code" value={session.answer} />
                <p className="text-sm text-muted-foreground">
                  Keep this page open while the host connects you.
                </p>
              </>
            ) : (
              <p
                className="text-center text-sm text-muted-foreground"
                role="status"
              >
                {session.joined.includes(session.seat ?? -1)
                  ? "Waiting for the host to start the match."
                  : "Preparing response code…"}
              </p>
            )}
            <Button
              variant="outline"
              onClick={() => {
                setInvitation("");
                session.leave();
              }}
            >
              Leave room
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
