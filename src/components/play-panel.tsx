"use client";

import {
  Maximize,
  Minimize,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SelectPortalContainer } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function PlayPanel({
  toolbar,
  children,
  details,
  collapsible = false,
}: {
  toolbar: ReactNode;
  children: ReactNode;
  details: ReactNode;
  /** Let players hide the controls so the game fills the whole panel. */
  collapsible?: boolean;
}) {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const fullscreen = nativeFullscreen || focusMode;

  useEffect(() => {
    function onFullscreenChange() {
      setNativeFullscreen(
        panel !== null && document.fullscreenElement === panel,
      );
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [panel]);

  // Browsers without element fullscreen (including mobile Safari) still get
  // an immersive, scrollable viewport with keyboard navigation contained inside.
  useEffect(() => {
    if (!focusMode || !panel) return;
    const focusPanel = panel;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fullscreenButton.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        (event.target instanceof HTMLElement &&
          event.target.closest("[data-slot=select-content]"))
      )
        return;
      if (event.key === "Escape") {
        setFocusMode(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        focusPanel.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex='0']",
        ),
      ).filter((element) => element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKeyDown);
      fullscreenButton.current?.focus();
    };
  }, [focusMode, panel]);

  async function toggleFullscreen() {
    if (focusMode) {
      setFocusMode(false);
    } else if (panel && document.fullscreenElement === panel) {
      await document.exitFullscreen().catch(() => undefined);
    } else if (panel?.requestFullscreen && document.fullscreenEnabled) {
      try {
        await panel.requestFullscreen();
      } catch {
        setFocusMode(true);
      }
    } else {
      setFocusMode(true);
    }
  }

  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-modal is only present when the role is dialog.
    <div
      ref={setPanel}
      className={cn(
        "play-panel",
        fullscreen && "play-panel-fullscreen",
        focusMode && "play-panel-focus",
        collapsed && "play-panel-collapsed",
      )}
      role={focusMode ? "dialog" : undefined}
      aria-modal={focusMode || undefined}
      aria-label={focusMode ? "Fullscreen game" : undefined}
    >
      <SelectPortalContainer.Provider value={fullscreen ? panel : null}>
        <div className="fullscreen-bar">
          <Button
            ref={fullscreenButton}
            variant="outline"
            className="fullscreen-toggle"
            onClick={toggleFullscreen}
            aria-pressed={fullscreen}
          >
            {fullscreen ? <Minimize /> : <Maximize />}{" "}
            <span className={cn(collapsed && "sr-only")}>
              {fullscreen ? "Exit fullscreen" : "Fullscreen"}
            </span>
          </Button>
          {collapsible && (
            <Button
              variant="outline"
              size="icon"
              className="panel-toggle"
              onClick={(event) => {
                setCollapsed(!collapsed);
                // After a mouse or touch press the keys steer the game again.
                if (event.detail > 0)
                  panel
                    ?.querySelector<HTMLElement>("canvas[tabindex]")
                    ?.focus({ preventScroll: true });
              }}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Show controls" : "Hide controls"}
              title={collapsed ? "Show controls" : "Hide controls"}
            >
              {collapsed ? <PanelRightOpen /> : <PanelRightClose />}
            </Button>
          )}
        </div>
        <div className="game-toolbar">{toolbar}</div>
        {children}
        <aside className="game-sidebar">{details}</aside>
      </SelectPortalContainer.Provider>
    </div>
  );
}
