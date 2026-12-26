"use client";

import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Mouse,
  Search,
} from "lucide-react";
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { PlayPanel } from "@/components/play-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { BLOCK, type MapIndex, toLatLon, toWorld } from "./grid";
import { landmarks, type Pose, parseView, viewOf } from "./places";
import { type Choice, saveChoice, savedChoice, shareHere } from "./quality";
import {
  kindLabel,
  loadSearch,
  type Place,
  type SearchIndex,
  searchPlaces,
} from "./search";
import { SoundSlider, useCitySound } from "./sound/sound-control";
import { type Weather, weathers } from "./weathers";
import type { Status, TimeOfDay, World } from "./world";
import "./game.css";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DubaiDrive() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const [index, setIndex] = useState<MapIndex | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [place, setPlace] = useState("burj-khalifa");
  const [time, setTime] = useState<TimeOfDay>("day");
  const [weather, setWeather] = useState<Weather>("clear");
  const [labels, setLabels] = useState(true);
  /** Null until the saved setting has been read in the browser. */
  const [graphics, setGraphics] = useState<{
    choice: Choice;
    /** What suits this device. */
    auto: number;
  } | null>(null);
  /** Counts worlds: a very different quality needs one made anew. */
  const [round, setRound] = useState(0);
  const chosen = useRef<{ share: number; strict: boolean }>(null);
  const [report, setReport] = useState<string | null>(null);
  /** Moving the mouse looks around, without a cursor. */
  const [captured, setCaptured] = useState(false);
  const { note, listenTo, ...sound } = useCitySound(index);
  const lastPose = useRef<Pose | null>(null);
  const wanted = useRef<{
    time: TimeOfDay;
    weather: Weather;
    labels: boolean;
    pose?: Pose;
  }>({
    time: "day",
    weather: "clear",
    labels: true,
  });

  useEffect(() => {
    const [choice, auto] = [savedChoice(), shareHere()];
    chosen.current = {
      share: choice === "auto" ? auto : choice,
      strict: choice !== "auto",
    };
    setGraphics({ choice, auto });
    setRound(1);
  }, []);

  useEffect(() => {
    const change = () =>
      setCaptured(
        document.pointerLockElement !== null &&
          document.pointerLockElement === canvas.current,
      );
    document.addEventListener("pointerlockchange", change);
    return () => document.removeEventListener("pointerlockchange", change);
  }, []);

  function setQuality(choice: Choice) {
    if (!graphics) return;
    const next = {
      share: choice === "auto" ? graphics.auto : choice,
      strict: choice !== "auto",
    };
    chosen.current = next;
    saveChoice(choice);
    setGraphics({ ...graphics, choice });
    if (world.current?.setQuality(next.share, next.strict) === false) {
      setReady(false);
      setRound((n) => n + 1);
    }
  }

  useEffect(() => {
    if (!round || !chosen.current) return;
    let live = true;
    const stop = new AbortController();
    let saved = "";
    const racing = /^#bench(=short)?$/.test(location.hash);
    const short = location.hash.endsWith("short");
    async function start({
      share,
      strict,
    }: {
      share: number;
      strict: boolean;
    }) {
      const [{ World }, response] = await Promise.all([
        import("./world"),
        fetch("/dubai/map.json", { signal: stop.signal }),
      ]);
      if (!response.ok) throw new Error("map");
      const map = (await response.json()) as MapIndex;
      if (!live || !canvas.current || !overlay.current) return;
      setIndex(map);
      const shared = parseView(location.hash);
      const pose: Pose =
        lastPose.current ??
        (shared
          ? { ...shared, ...toWorld(shared.lat, shared.lon, map.origin) }
          : viewOf(landmarks[0]));
      const created = await World.create(
        canvas.current,
        overlay.current,
        map,
        pose,
        (next) => {
          if (!live) return;
          lastPose.current = next.pose;
          setStatus(next);
          setError(next.error);
          if (next.loaded > 0.97) setReady(true);
          // Keep the address shareable, once the camera has settled.
          const view = `#at=${next.lat.toFixed(5)},${next.lon.toFixed(5)},${next.pose.altitude.toFixed(0)},${next.pose.heading.toFixed(0)},${next.pose.pitch.toFixed(0)}`;
          if (
            !racing &&
            view === saved &&
            location.hash !== view &&
            created.controls.moved
          )
            history.replaceState(history.state, "", view);
          saved = view;
        },
        share,
        strict,
        racing,
      );
      if (!live) {
        created.dispose();
        return;
      }
      world.current = created;
      listenTo(created);
      // Choices made while the city was still being prepared.
      const { time, labels, pose: place } = wanted.current;
      if (time !== "day") created.setTime(time);
      if (wanted.current.weather !== "clear")
        created.setWeather(wanted.current.weather);
      created.setLabels(labels);
      if (place) created.controls.goTo(place, true);
      // The slider may have moved meanwhile, too.
      const now = chosen.current;
      if (
        now &&
        now.share !== share &&
        !created.setQuality(now.share, now.strict)
      )
        setRound((n) => n + 1);
      wanted.current.pose = undefined;
      if (racing) {
        canvas.current?.scrollIntoView({ block: "center" });
        const { runBench } = await import("./bench");
        const result = await runBench(created, map, short, (step) =>
          setReport(`Test drive ${step}…`),
        );
        if (live) setReport(result);
      }
    }
    start(chosen.current).catch((reason: unknown) => {
      if (!live) return;
      setError(
        reason instanceof Error && /webgl/i.test(reason.message)
          ? "This game needs WebGL, which is turned off in your browser."
          : "The map did not load. Check your connection and reload.",
      );
    });
    return () => {
      live = false;
      stop.abort();
      listenTo(null);
      world.current?.dispose();
      world.current = null;
    };
  }, [round, listenTo]);

  /** After a choice in a menu the keys steer again, instead of the menu. */
  function backToMap(event: Event) {
    event.preventDefault();
    canvas.current?.focus({ preventScroll: true });
  }

  function flyTo(pose: Pose) {
    wanted.current.pose = pose;
    world.current?.controls.goTo(pose, reducedMotion());
    canvas.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <PlayPanel
        collapsible
        toolbar={
          <>
            <PlaceSearch
              onPick={(p) => {
                setPlace("");
                const altitude = p.kind === 10 ? 900 : 170;
                flyTo({
                  x: p.x,
                  z: p.z + altitude * 1.3,
                  altitude,
                  heading: 0,
                  pitch: -36,
                });
              }}
            />
            <div className="game-setting">
              <label htmlFor="dubai-place">Landmark</label>
              <Select
                value={place}
                onValueChange={(id) => {
                  const target = landmarks.find((l) => l.id === id);
                  if (!target) return;
                  setPlace(id);
                  flyTo(viewOf(target));
                }}
              >
                <SelectTrigger id="dubai-place">
                  <SelectValue placeholder="Choose a landmark" />
                </SelectTrigger>
                <SelectContent onCloseAutoFocus={backToMap}>
                  {landmarks.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="game-setting">
              <label htmlFor="dubai-time">Time of day</label>
              <Select
                value={time}
                onValueChange={(value) => {
                  setTime(value as TimeOfDay);
                  wanted.current.time = value as TimeOfDay;
                  world.current?.setTime(value as TimeOfDay);
                }}
              >
                <SelectTrigger id="dubai-time">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent onCloseAutoFocus={backToMap}>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="day">Day</SelectItem>
                  <SelectItem value="afternoon">Afternoon</SelectItem>
                  <SelectItem value="sunset">Sunset</SelectItem>
                  <SelectItem value="dusk">Dusk</SelectItem>
                  <SelectItem value="night">Night</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="game-setting">
              <label htmlFor="dubai-weather">Weather</label>
              <Select
                value={weather}
                onValueChange={(value) => {
                  setWeather(value as Weather);
                  wanted.current.weather = value as Weather;
                  world.current?.setWeather(value as Weather);
                }}
              >
                <SelectTrigger id="dubai-weather">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent onCloseAutoFocus={backToMap}>
                  {weathers.map(({ id, name }) => (
                    <SelectItem key={id} value={id}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <QualitySlider
              choice={graphics?.choice ?? "auto"}
              auto={graphics?.auto ?? 0.5}
              onChange={setQuality}
            />
            <SoundSlider {...sound} />
            <div className="dubai-toggle">
              <label htmlFor="dubai-labels">Place names</label>
              <Switch
                id="dubai-labels"
                checked={labels}
                onCheckedChange={(on) => {
                  setLabels(on);
                  wanted.current.labels = on;
                  world.current?.setLabels(on);
                }}
              />
            </div>
          </>
        }
        details={
          <>
            {index && (
              <OverviewMap
                index={index}
                pose={status?.pose ?? null}
                onPick={(x, z) => {
                  setPlace("");
                  const current = world.current?.controls.pose;
                  flyTo({
                    x,
                    z,
                    altitude: Math.min(
                      Math.max(current?.altitude ?? 400, 150),
                      4000,
                    ),
                    heading: current?.heading ?? 0,
                    pitch: Math.min(current?.pitch ?? -20, -12),
                  });
                }}
              />
            )}
            {status && (
              <a
                className="dubai-compare"
                href={`https://www.google.com/maps/@${status.lat.toFixed(6)},${status.lon.toFixed(6)},${Math.max(Math.round(status.pose.altitude * 2), 200)}m/data=!3m1!1e3`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={15} /> Compare on Google Maps
              </a>
            )}
            <p className="sidebar-hint dubai-with-mouse">
              Click the map, then move the mouse to look. WASD or arrow keys to
              fly, E and Q for up and down, Shift to go faster, scroll to zoom,
              M to mute. Tab or Esc frees the mouse.
            </p>
            <p className="sidebar-hint dubai-with-touch">
              Left thumb to fly, swipe to look, arrows for up and down, pinch to
              zoom.
            </p>
          </>
        }
      >
        <div className="play-area dubai-play-area">
          <div className="dubai-surface">
            {/* A canvas keeps its first settings, so each world gets its own. */}
            <canvas
              key={`view-${round}`}
              ref={canvas}
              tabIndex={0}
              className="dubai-canvas"
              aria-label="3D map of Dubai. Use WASD or arrow keys to fly, and E and Q to change height. Click, then move the mouse to look around; Tab or Escape frees the mouse. On a touchscreen, swipe to look."
            />
            <canvas
              key={`names-${round}`}
              ref={overlay}
              className="dubai-labels"
            />
            <div className="dubai-hud" role="status">
              {error ? (
                <strong>{error}</strong>
              ) : ready && status ? (
                <>
                  <strong>{status.street || status.district}</strong>
                  <span>
                    {status.street && status.district
                      ? `${status.district} · `
                      : ""}
                    {altitudeText(status.pose.altitude)}
                  </span>
                </>
              ) : (
                <strong>Building Dubai…</strong>
              )}
            </div>
            {status && (
              <span
                className="dubai-compass"
                role="img"
                aria-label={`Facing ${Math.round(status.pose.heading)} degrees`}
                style={{ rotate: `${-status.pose.heading}deg` }}
              >
                N
              </span>
            )}
            {status && !report && !error && (
              <span
                key={captured ? "free" : "take"}
                className="dubai-capture dubai-with-mouse"
                data-brief={captured || undefined}
              >
                <Mouse size={16} aria-hidden="true" />
                {captured ? "Tab frees the mouse" : "Click to look around"}
              </span>
            )}
            {note > 0 && (
              <span key={`note-${note}`} className="dubai-note" role="status">
                {sound.muted ? "Sound off" : "Sound on"}
              </span>
            )}
            <TouchControls world={world} />
            {report && (
              <div className="dubai-report">
                <pre>{report}</pre>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void navigator.clipboard.writeText(report)}
                >
                  <Copy /> Copy
                </Button>
              </div>
            )}
          </div>
        </div>
      </PlayPanel>
      <p className="dubai-credit">
        ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap contributors
        </a>
        , Overture, Microsoft, modified Copernicus Sentinel data 2026,{" "}
        <a
          href="https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM"
          title="Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved"
          target="_blank"
          rel="noreferrer"
        >
          Copernicus DEM © DLR, Airbus
        </a>
        , NASA Blue Marble and Black Marble
      </p>
    </>
  );
}

/** From the smoothest to the most detailed picture, or as suits the device. */
function QualitySlider({
  choice,
  auto,
  onChange,
}: {
  choice: Choice;
  auto: number;
  onChange: (choice: Choice) => void;
}) {
  const set = Math.round((choice === "auto" ? auto : choice) * 100);
  /** Where the thumb is while it is being dragged. */
  const [held, setHeld] = useState<number | null>(null);
  const value = held ?? set;
  return (
    <div className="dubai-quality">
      <div>
        <span id="dubai-quality">Graphics</span>
        <Button
          size="xs"
          variant={choice === "auto" ? "default" : "outline"}
          aria-pressed={choice === "auto"}
          onClick={() => onChange("auto")}
        >
          Auto
        </Button>
      </div>
      <Slider
        aria-labelledby="dubai-quality"
        aria-valuetext={`${value} percent quality${choice === "auto" && held === null ? ", automatic" : ""}`}
        value={[value]}
        step={5}
        onValueChange={([next]) => setHeld(next)}
        onValueCommit={([next]) => {
          setHeld(null);
          onChange(next / 100);
        }}
      />
      <div aria-hidden="true">
        <small>Performance</small>
        <small>Quality</small>
      </div>
    </div>
  );
}

function altitudeText(metres: number) {
  return metres < 1000
    ? `${Math.round(metres)} m up`
    : `${(metres / 1000).toFixed(1)} km up`;
}

function PlaceSearch({ onPick }: { onPick: (place: Place) => void }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const results = index ? searchPlaces(index, query) : [];
  const open = query.trim().length > 1;

  function load() {
    setFailed(false);
    loadSearch().then(setIndex, () => setFailed(true));
  }

  function pick(place: Place) {
    setQuery("");
    onPick(place);
  }

  return (
    <div className="dubai-search">
      <Search size={16} aria-hidden="true" />
      <Input
        value={query}
        type="search"
        placeholder="Find any place or street"
        aria-label="Find any place or street in Dubai"
        role="combobox"
        aria-expanded={open}
        aria-controls="dubai-results"
        aria-activedescendant={
          open && results.length ? `dubai-result-${active}` : undefined
        }
        autoComplete="off"
        onFocus={load}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && results[active]) pick(results[active]);
          else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive(
              (active + step + results.length) % Math.max(results.length, 1),
            );
          } else if (event.key === "Escape" && query) {
            event.preventDefault();
            event.stopPropagation();
            setQuery("");
          }
        }}
      />
      {open && (
        <div id="dubai-results" role="listbox" aria-label="Places">
          {results.map((p, i) => (
            <button
              key={`${p.name}-${p.x}-${p.z}`}
              id={`dubai-result-${i}`}
              type="button"
              role="option"
              aria-selected={i === active}
              tabIndex={-1}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(p)}
            >
              <span>{p.name}</span>
              <small>{kindLabel(p.kind)}</small>
            </button>
          ))}
          {!results.length && (
            <p role="status">
              {failed
                ? "Search is unavailable right now."
                : index
                  ? "No match in Dubai."
                  : "Loading places…"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** Crop of the overview picture that frames the main part of the emirate. */
const CROP = { x: -42000, z: -21000, width: 101000, height: 86000 };

function OverviewMap({
  index,
  pose,
  onPick,
}: {
  index: MapIndex;
  pose: Pose | null;
  onPick: (x: number, z: number) => void;
}) {
  const width = (index.nx * BLOCK * 100) / CROP.width;
  const left = ((index.x0 - CROP.x) * 100) / CROP.width;
  const top = ((index.z0 - CROP.z) * 100) / CROP.height;
  const x = pose ? ((pose.x - CROP.x) * 100) / CROP.width : 50;
  const y = pose ? ((pose.z - CROP.z) * 100) / CROP.height : 50;
  const here = pose ? toLatLon(pose.x, pose.z, index.origin) : null;
  return (
    <button
      type="button"
      className="dubai-overview"
      aria-label={`Overview map. You are at ${here ? `${here.lat.toFixed(3)} north, ${here.lon.toFixed(3)} east` : "Downtown Dubai"}. Select a point to fly there.`}
      style={{ aspectRatio: CROP.width / CROP.height }}
      onClick={(event) => {
        if (!event.detail) return;
        const box = event.currentTarget.getBoundingClientRect();
        onPick(
          CROP.x + ((event.clientX - box.left) / box.width) * CROP.width,
          CROP.z + ((event.clientY - box.top) / box.height) * CROP.height,
        );
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: this is a cropped map texture, already optimised. */}
      <img
        src="/dubai/overview.webp"
        alt=""
        draggable={false}
        style={{ width: `${width}%`, left: `${left}%`, top: `${top}%` }}
      />
      {pose && (
        <span
          className="dubai-marker"
          style={{
            left: `${Math.min(Math.max(x, 3), 97)}%`,
            top: `${Math.min(Math.max(y, 3), 97)}%`,
            rotate: `${pose.heading}deg`,
          }}
        />
      )}
    </button>
  );
}

/** Radius of the joystick in pixels. */
const STICK = 56;

function TouchControls({ world }: { world: React.RefObject<World | null> }) {
  /** Where the thumb came down; the joystick appears around it. */
  const [base, setBase] = useState<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const down = useRef({ x: 0, y: 0 });

  function steer(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    let x = (event.clientX - down.current.x) / STICK;
    let y = (event.clientY - down.current.y) / STICK;
    const length = Math.max(Math.hypot(x, y), 1);
    x /= length;
    y /= length;
    setKnob({ x, y });
    const stick = world.current?.controls.stick;
    if (stick) {
      stick.x = x;
      stick.z = -y;
    }
  }
  function release() {
    setBase(null);
    setKnob({ x: 0, y: 0 });
    const stick = world.current?.controls.stick;
    if (stick) stick.x = stick.z = 0;
  }
  const lift = (y: number) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      const stick = world.current?.controls.stick;
      if (stick) stick.y = y;
    },
    onLostPointerCapture: () => {
      const stick = world.current?.controls.stick;
      if (stick) stick.y = 0;
    },
  });

  return (
    <div className="dubai-touch">
      <div
        className="dubai-thumb"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (base) return; // one thumb steers
          event.currentTarget.setPointerCapture(event.pointerId);
          const box = event.currentTarget.getBoundingClientRect();
          down.current = { x: event.clientX, y: event.clientY };
          setBase({ x: event.clientX - box.left, y: event.clientY - box.top });
        }}
        onPointerMove={steer}
        onLostPointerCapture={release}
      >
        <div
          className="dubai-stick"
          style={
            base
              ? { left: base.x - STICK, top: base.y - STICK, opacity: 1 }
              : undefined
          }
        >
          <span style={{ translate: `${knob.x * 34}px ${knob.y * 34}px` }} />
        </div>
      </div>
      <div className="dubai-lift">
        <Button variant="outline" size="icon" aria-label="Fly up" {...lift(1)}>
          <ArrowUp />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Fly down"
          {...lift(-1)}
        >
          <ArrowDown />
        </Button>
      </div>
    </div>
  );
}
