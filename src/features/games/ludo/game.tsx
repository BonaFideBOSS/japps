"use client";

import "./game.css";
import { Star, Trophy } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GameControls } from "@/components/game-controls";
import {
  GameModeSelect,
  MultiplayerLobby,
} from "@/components/multiplayer-lobby";
import { PlayPanel } from "@/components/play-panel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type GameMode,
  isNetworkMode,
  useInvitationMode,
  useMultiplayer,
} from "@/lib/multiplayer/use-multiplayer";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";
import { dieRollDuration } from "./die";
import { DieVisual } from "./die-visual";
import {
  applyMultiplayerAction,
  colors,
  computerMove,
  createMultiplayerGame,
  type GameState,
  homeLanes,
  labels,
  legalMoves,
  move,
  movementSteps,
  newGame,
  type Player,
  pass,
  players,
  prepareMultiplayerAction,
  roll,
  rollDie,
  safeSquares,
  tokenHome,
  tokenPosition,
  tokenYard,
  track,
} from "./engine";

const colorClasses = ["ludo-red", "ludo-green", "ludo-yellow", "ludo-blue"];
const yardCorners = [
  [1, 1],
  [1, 10],
  [10, 10],
  [10, 1],
];
const tokenNumbers = [0, 1, 2, 3];
function Dice({
  value,
  rolling,
  canRoll,
  onRoll,
}: {
  value: number;
  rolling: boolean;
  canRoll: boolean;
  onRoll: () => void;
}) {
  return (
    <Button
      variant="ghost"
      className={cn("ludo-dice-control", rolling && "ludo-dice-rolling")}
      aria-label={
        rolling
          ? "Dice rolling"
          : canRoll
            ? "Roll dice"
            : `Dice showing ${value}`
      }
      disabled={!canRoll}
      onClick={onRoll}
    >
      <span className="ludo-die-scene" aria-hidden="true">
        <span className="ludo-die-shadow" />
        <span className="ludo-die-hop">
          <DieVisual value={value} rolling={rolling} />
        </span>
      </span>
      <span className="ludo-die-label">
        {rolling ? "Rolling…" : canRoll ? "Roll dice" : value}
      </span>
    </Button>
  );
}

type Animation =
  | { type: "roll"; value: number; next: GameState }
  | {
      type: "move";
      player: Player;
      token: number;
      steps: readonly number[];
      stepIndex: number;
      next: GameState;
    };

interface RoundView {
  game: GameState;
  animation: Animation | null;
  revision: number | null;
}

interface MoveFeedback {
  token: number;
  message: string;
}

function freshRound(count = 4, mode: GameMode = "computer"): RoundView {
  return {
    game: newGame(count, mode === "computer" ? labels : colors),
    animation: null,
    revision: null,
  };
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function invalidMoveMessage(
  game: GameState,
  player: Player,
  token: number,
  animation: Animation | null,
) {
  if (animation?.type === "roll") return "Wait for the die to land.";
  if (animation?.type === "move") return "Wait for the token to land.";
  if (game.phase === "finished") return "Start a new game for another match.";
  if (game.turn !== player)
    return `It’s ${game.playerNames[game.turn]}’s turn.`;
  if (game.phase === "roll") return "Roll the dice before choosing a token.";
  if (game.phase === "pass") return "No tokens can move on this roll.";
  const progress = game.tokens[player][token];
  if (progress === tokenHome) return `Token ${token + 1} is already home.`;
  if (progress === tokenYard) return "Roll a six to leave the yard.";
  if (game.die !== null && progress + game.die > tokenHome)
    return "This token needs an exact roll to reach home.";
  return "An opposing blockade is in this token’s path.";
}

interface BoardPiece {
  player: Player;
  token: number;
  row: number;
  column: number;
  moving: boolean;
}

function Board({
  game,
  controlledPlayer,
  legal,
  animation,
  feedback,
  onMove,
}: {
  game: GameState;
  controlledPlayer: Player | null;
  legal: number[];
  animation: Animation | null;
  feedback: MoveFeedback | null;
  onMove: (token: number) => void;
}) {
  const positions = new Map<string, BoardPiece[]>();
  for (const player of game.activePlayers) {
    for (const token of tokenNumbers) {
      const moving =
        animation?.type === "move" &&
        animation.player === player &&
        animation.token === token;
      const progress = moving
        ? animation.steps[animation.stepIndex]
        : game.tokens[player][token];
      const [row, column] = tokenPosition(player, token, progress);
      const key = `${row}-${column}`;
      const group = positions.get(key) ?? [];
      group.push({ player, token, row, column, moving });
      positions.set(key, group);
    }
  }

  const pieces = [...positions.values()].flatMap((group) =>
    group.map((piece, index) => {
      const columns = Math.ceil(Math.sqrt(group.length));
      const rows = Math.ceil(group.length / columns);
      const size = columns > 1 ? 5.8 / columns : 5.65;
      const columnOffset =
        columns > 1 ? ((index % columns) - (columns - 1) / 2) / columns : 0;
      const rowOffset =
        rows > 1 ? (Math.floor(index / columns) - (rows - 1) / 2) / rows : 0;
      // One expanded tap target covers a tight stack. Individual tokens remain
      // separate keyboard controls and are layered above the expanded target.
      const leadingLegal = group.find(
        (candidate) =>
          candidate.player === controlledPlayer &&
          legal.includes(candidate.token),
      );
      return {
        ...piece,
        expanded: piece === leadingLegal,
        stacked: group.length > 1,
        style: {
          top: `${((piece.row + 0.5 + rowOffset) * 100) / 15}%`,
          left: `${((piece.column + 0.5 + columnOffset) * 100) / 15}%`,
          width: `${size}%`,
          fontSize: `${Math.min(2.5, size * 0.6)}cqw`,
        },
      };
    }),
  );
  // Keep keys and DOM order stable while tokens change positions during moves.
  pieces.sort((a, b) => a.player * 4 + a.token - (b.player * 4 + b.token));

  return (
    <section className="ludo-board" aria-label="Ludo board">
      <div className="ludo-board-grid" aria-hidden="true">
        {players.map((player) => (
          <div
            key={player}
            className={cn(
              "ludo-yard",
              colorClasses[player],
              game.turn === player ? "ludo-yard-active" : "ludo-yard-idle",
              !game.activePlayers.includes(player) && "ludo-yard-unused",
            )}
            style={{
              gridRow: `${yardCorners[player][0]} / span 6`,
              gridColumn: `${yardCorners[player][1]} / span 6`,
            }}
          >
            {game.activePlayers.includes(player) && (
              <>
                <span>
                  {game.playerNames[player]}{" "}
                  {game.turn === player && <i className="ludo-active-dot" />}
                </span>
                <div className="ludo-yard-pads">
                  {tokenNumbers.map((token) => (
                    <i key={token} />
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
        {track.map(([row, column], index) => {
          const start = players.find((player) => player * 13 === index);
          return (
            <div
              key={`${row}-${column}`}
              className={cn(
                "ludo-square",
                start !== undefined && colorClasses[start],
                start !== undefined && "ludo-start",
                start === game.turn && "ludo-path-active",
                safeSquares.has(index) && "ludo-safe",
              )}
              style={{ gridRow: row + 1, gridColumn: column + 1 }}
            >
              {safeSquares.has(index) && (
                <Star fill="currentColor" strokeWidth={0} />
              )}
            </div>
          );
        })}
        {players.flatMap((player) =>
          homeLanes[player]
            .slice(0, -1)
            .map(([row, column]) => (
              <div
                key={`${row}-${column}`}
                className={cn(
                  "ludo-square",
                  "ludo-lane",
                  colorClasses[player],
                  game.turn === player && "ludo-path-active",
                )}
                style={{ gridRow: row + 1, gridColumn: column + 1 }}
              />
            )),
        )}
        <div className="ludo-center">
          <Trophy />
        </div>
      </div>
      {pieces.map(({ player, token, style, moving, expanded, stacked }) => {
        const canMove = player === controlledPlayer && legal.includes(token);
        const className = cn(
          "ludo-token",
          colorClasses[player],
          canMove && "ludo-token-legal",
          expanded && "ludo-token-expanded",
          stacked && "ludo-token-stacked",
          moving && "ludo-token-moving",
          player === controlledPlayer &&
            feedback?.token === token &&
            "ludo-token-invalid",
        );
        return player === controlledPlayer ? (
          <button
            key={`${player}-${token}`}
            className={className}
            style={style}
            type="button"
            aria-label={`Move ${colors[player].toLowerCase()} token ${token + 1}`}
            aria-disabled={!canMove}
            onClick={() => onMove(token)}
          >
            {token + 1}
          </button>
        ) : (
          <span
            key={`${player}-${token}`}
            className={className}
            style={style}
            aria-hidden="true"
          >
            {token + 1}
          </span>
        );
      })}
    </section>
  );
}

function countHome(tokens: readonly number[]) {
  return tokens.filter((progress) => progress === tokenHome).length;
}

function moveSound(
  previous: GameState,
  next: GameState,
  player: Player | null,
) {
  if (next.winner !== null)
    return player === null || next.winner === player ? "win" : "lose";
  if (
    countHome(next.tokens[previous.turn]) >
      countHome(previous.tokens[previous.turn]) ||
    next.tokens.some(
      (tokens, player) =>
        player !== previous.turn &&
        tokens.some(
          (progress, token) =>
            progress === tokenYard &&
            previous.tokens[player][token] !== tokenYard,
        ),
    )
  )
    return "merge";
  return "move";
}

function transitionAnimation(
  previous: GameState,
  next: GameState,
): Animation | null {
  if (next.rollCount > previous.rollCount)
    return { type: "roll", value: next.lastDie, next };
  const player = previous.turn;
  const token = next.tokens[player].findIndex(
    (progress, index) => progress > previous.tokens[player][index],
  );
  if (token < 0) return null;
  const destination = next.tokens[player][token];
  return {
    type: "move",
    player,
    token,
    steps: prefersReducedMotion()
      ? [destination]
      : movementSteps(previous.tokens[player][token], destination),
    stepIndex: 0,
    next,
  };
}

export function Ludo() {
  const [mode, setMode] = useState<GameMode>("computer");
  const [playerCount, setPlayerCount] = useState(4);
  const [view, setView] = useState(freshRound);
  const latestView = useRef(view);
  const [feedback, setFeedback] = useState<MoveFeedback | null>(null);
  const { game, animation } = view;
  const sound = useGameSound();
  const { play } = sound;
  const session = useMultiplayer({
    game: "ludo",
    mode,
    playerCount,
    createState: createMultiplayerGame,
    applyAction: applyMultiplayerAction,
    prepareAction: prepareMultiplayerAction,
  });
  const {
    status: connectionStatus,
    state: remoteGame,
    revision: remoteRevision,
    pending,
    sendAction,
  } = session;
  const network = isNetworkMode(mode);
  const playing = !network || connectionStatus === "playing";
  const synchronized = !network || view.revision === remoteRevision;
  const perspective =
    mode === "local"
      ? null
      : network
        ? (remoteGame?.activePlayers[session.seat ?? -1] ?? null)
        : 0;
  const controlledPlayer = mode === "local" ? game.turn : perspective;
  const canAct =
    playing &&
    synchronized &&
    (!network || !pending) &&
    !animation &&
    controlledPlayer === game.turn;
  const canRoll = canAct && game.phase === "roll";
  const legal = canAct ? legalMoves(game) : [];
  const activePlayer = game.winner ?? game.turn;
  const votedForRematch =
    perspective !== null && game.rematchVotes.includes(perspective);
  const canRequestRematch =
    playing &&
    synchronized &&
    !pending &&
    !animation &&
    remoteGame !== null &&
    game.phase === "finished" &&
    !votedForRematch;

  // Update the authoritative presentation view synchronously so fast clicks,
  // keyboard repeats and delayed bot callbacks cannot repeat a local action.
  const publish = useCallback((next: RoundView) => {
    latestView.current = next;
    setView(next);
    setFeedback(null);
  }, []);

  useInvitationMode("ludo", setMode);

  // Reconcile committed network actions with the presentation. If another
  // action arrives before an animation finishes, snap to the committed state.
  // This keeps slow/backgrounded browsers in sync without a timing protocol.
  useEffect(() => {
    if (!network) return;
    const current = latestView.current;
    if (connectionStatus !== "playing" || !remoteGame) {
      if (current.revision !== null) publish(freshRound(playerCount, mode));
      return;
    }
    if (current.revision === remoteRevision) return;
    const nextAnimation =
      !current.animation &&
      current.revision !== null &&
      current.revision + 1 === remoteRevision
        ? transitionAnimation(current.game, remoteGame)
        : null;
    publish({
      game: nextAnimation ? current.game : remoteGame,
      animation: nextAnimation,
      revision: remoteRevision,
    });
    if (nextAnimation) play(nextAnimation.type === "roll" ? "dice" : "step");
  }, [
    network,
    connectionStatus,
    remoteGame,
    remoteRevision,
    play,
    publish,
    mode,
    playerCount,
  ]);

  const startTransition = useCallback(
    (current: RoundView, next: GameState) => {
      if (current.animation || next === current.game) return;
      const nextAnimation = transitionAnimation(current.game, next);
      if (!nextAnimation) return;
      publish({ ...current, animation: nextAnimation });
      play(nextAnimation.type === "roll" ? "dice" : "step");
    },
    [play, publish],
  );

  function reset() {
    if (network) {
      if (canRequestRematch) sendAction({ type: "rematch" });
      return;
    }
    publish(freshRound(playerCount, mode));
    play("reset");
  }

  function changeMode(next: GameMode) {
    if (next === mode) return;
    session.leave();
    setMode(next);
    publish(freshRound(playerCount, next));
  }

  function changePlayerCount(value: string) {
    const count = Number(value);
    if (network && connectionStatus !== "idle") return;
    setPlayerCount(count);
    publish(freshRound(count, mode));
  }

  function rollForPlayer() {
    const current = latestView.current;
    if (!canRoll || current !== view || current.animation) return;
    if (network) sendAction({ type: "roll" });
    else startTransition(current, roll(current.game, rollDie()));
  }

  function moveForPlayer(token: number) {
    const current = latestView.current;
    if (
      controlledPlayer === null ||
      current !== view ||
      (network && (!synchronized || pending))
    )
      return;
    if (!canAct || !legalMoves(current.game).includes(token)) {
      setFeedback({
        token,
        message: invalidMoveMessage(
          current.game,
          controlledPlayer,
          token,
          current.animation,
        ),
      });
      return;
    }
    if (network) sendAction({ type: "move", token });
    else startTransition(current, move(current.game, token));
  }

  useEffect(() => {
    if (!playing || !synchronized || (network && pending)) return;
    if (game.phase === "finished") return;

    const shouldPass =
      game.phase === "pass" && (!network || controlledPlayer === game.turn);
    const botTurn = mode === "computer" && game.turn !== 0;
    if (!animation && !shouldPass && !botTurn) return;

    const delay =
      animation?.type === "roll"
        ? dieRollDuration
        : animation?.type === "move"
          ? 132
          : shouldPass
            ? 540
            : 360;
    const timer = window.setTimeout(() => {
      if (latestView.current !== view) return;
      if (animation?.type === "roll") {
        publish({ ...view, game: animation.next, animation: null });
      } else if (animation?.type === "move") {
        if (animation.stepIndex + 1 < animation.steps.length) {
          publish({
            ...view,
            animation: { ...animation, stepIndex: animation.stepIndex + 1 },
          });
          play("step");
        } else {
          publish({ ...view, game: animation.next, animation: null });
          const outcome = moveSound(game, animation.next, perspective);
          if (outcome !== "move") play(outcome);
        }
      } else if (shouldPass) {
        if (network) sendAction({ type: "pass" });
        else publish({ ...view, game: pass(game), animation: null });
      } else if (game.phase === "roll") {
        startTransition(view, roll(game, rollDie()));
      } else {
        const token = computerMove(game);
        if (token !== null) startTransition(view, move(game, token));
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [
    game,
    animation,
    play,
    publish,
    startTransition,
    view,
    mode,
    network,
    playing,
    synchronized,
    pending,
    controlledPlayer,
    perspective,
    sendAction,
  ]);

  const yourTurn = mode !== "local" && game.turn === perspective;
  let status = yourTurn ? "Your turn" : `${game.playerNames[game.turn]}’s turn`;
  let instruction = "";
  if (game.phase === "finished") {
    status =
      mode !== "local" && game.winner === perspective
        ? "You win!"
        : `${game.playerNames[activePlayer]} wins!`;
    instruction = network
      ? game.rematchVotes.length
        ? `Rematch votes: ${game.rematchVotes.length}/${game.activePlayers.length}.`
        : "Request a rematch to play again."
      : "Start a new game for another match.";
  } else if (animation?.type === "roll") {
    instruction = "Rolling the dice…";
  } else if (animation?.type === "move") {
    instruction = `Moving token ${animation.token + 1}…`;
  } else if (network && pending) {
    instruction = "Waiting for the move to be confirmed…";
  } else if (game.phase === "roll") {
    instruction = canRoll ? "Roll the dice." : "Waiting for a roll…";
  } else if (game.phase === "move") {
    instruction = canAct
      ? `Choose a glowing ${colors[game.turn].toLowerCase()} token.`
      : "Choosing a token…";
  } else {
    instruction = "No legal moves. Passing…";
  }

  const count =
    network && connectionStatus !== "idle" ? session.playerCount : playerCount;
  const showLobby = network && !playing;

  return (
    <PlayPanel
      toolbar={
        <>
          <GameModeSelect
            id="ludo-mode"
            value={mode}
            onValueChange={changeMode}
          />
          <div className="game-setting">
            <label htmlFor="ludo-player-count">Players</label>
            <Select
              value={String(count)}
              onValueChange={changePlayerCount}
              disabled={network && connectionStatus !== "idle"}
            >
              <SelectTrigger id="ludo-player-count">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 players</SelectItem>
                <SelectItem value="3">3 players</SelectItem>
                <SelectItem value="4">4 players</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {!showLobby && (
            <GameControls
              sound={sound}
              onReset={reset}
              resetLabel={
                network
                  ? votedForRematch
                    ? "Rematch requested"
                    : game.rematchVotes.length
                      ? "Accept rematch"
                      : "Rematch"
                  : "New game"
              }
              resetDisabled={network && !canRequestRematch}
            />
          )}
          {network && playing && (
            <Button variant="outline" onClick={session.leave}>
              Leave match
            </Button>
          )}
        </>
      }
      details={
        <>
          {!showLobby && (
            <>
              <h2>Players</h2>
              <div className="ludo-players">
                {game.activePlayers.map((player) => {
                  const home = countHome(game.tokens[player]);
                  const racing = game.tokens[player].filter(
                    (progress) => progress >= 0 && progress < tokenHome,
                  ).length;
                  return (
                    <div
                      key={player}
                      className={cn(
                        "ludo-player",
                        colorClasses[player],
                        game.turn === player &&
                          game.phase !== "finished" &&
                          "ludo-player-active",
                      )}
                    >
                      <div className="ludo-player-info">
                        <span className="ludo-player-dot" />
                        <div>
                          <strong>
                            {game.playerNames[player]}
                            {network && player === perspective && " (You)"}
                            <span className="sr-only">, {colors[player]}</span>
                          </strong>
                          <span className="ludo-player-progress">
                            {racing} racing · {4 - racing - home} in yard
                          </span>
                        </div>
                      </div>
                      <div className="ludo-player-home">
                        <strong aria-hidden="true">{home}/4</strong>
                        <span aria-hidden="true">Home</span>
                        <span className="sr-only">{home} of 4 tokens home</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <p className="sidebar-hint">
            Star squares are safe. Two or more matching tokens on an unprotected
            square form a blockade that opponents can’t pass or capture.
          </p>
        </>
      }
    >
      {showLobby ? (
        <MultiplayerLobby session={session} />
      ) : (
        <div className="play-area ludo-area">
          <Board
            game={game}
            controlledPlayer={controlledPlayer}
            legal={legal}
            animation={animation}
            feedback={feedback}
            onMove={moveForPlayer}
          />
          <div className="ludo-action-bar">
            <Dice
              value={
                animation?.type === "roll" ? animation.value : game.lastDie
              }
              rolling={animation?.type === "roll"}
              canRoll={canRoll}
              onRoll={rollForPlayer}
            />
            <div
              className={cn("ludo-status", colorClasses[activePlayer])}
              role="status"
            >
              <strong>{status}</strong>
              <span>{feedback?.message ?? instruction}</span>
              {!animation && !feedback && <small>{game.message}</small>}
            </div>
          </div>
          {network && session.error && (
            <p role="alert" className="text-sm text-red-300">
              {session.error}
            </p>
          )}
        </div>
      )}
    </PlayPanel>
  );
}
