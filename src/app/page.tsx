import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Gamepad2, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameCard } from "@/components/game-card";
import { games } from "@/lib/games";

export default function Home() {
  return (
    <div className="page-width home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-kicker"><Sparkles size={16} /> YOUR POCKET ARCADE</span>
          <h1>Good times.<br /><em>Great games.</em></h1>
          <p>Take a little break and find your next favorite game. Free, fun, and ready whenever you are.</p>
          <Button asChild size="lg" className="hero-button"><Link href="#games"><Gamepad2 /> Explore games <ArrowDown /></Link></Button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <Image src="/arcade-hero.webp" alt="" fill sizes="(max-width: 768px) 100vw, 50vw" priority unoptimized />
        </div>
      </section>
      <section id="games" className="catalog">
        <div className="section-heading">
          <div><span className="section-kicker"><span /> THE ARCADE</span><h2>Pick your play</h2></div>
          <span className="games-count">{games.length} games <span>·</span> <Zap size={15} /> Instant play</span>
        </div>
        <div className="game-grid">{games.map((game) => <GameCard key={game.slug} game={game} />)}</div>
      </section>
    </div>
  );
}
