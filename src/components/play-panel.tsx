import type { ReactNode } from "react";

export function PlayPanel({ toolbar, children, details }: {
  toolbar: ReactNode;
  children: ReactNode;
  details: ReactNode;
}) {
  return (
    <div className="play-panel">
      <div className="game-toolbar">{toolbar}</div>
      {children}
      <aside className="game-sidebar">{details}</aside>
    </div>
  );
}
