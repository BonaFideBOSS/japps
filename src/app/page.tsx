import { ArrowRight, Gamepad2, Sparkles, Star, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { GameCard } from "@/components/game-card";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { games, newestGames } from "@/lib/games";
import { pageMetadata, siteDescription, siteTitle, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata({
  title: siteTitle,
  description: siteDescription,
  path: "/",
  image: "/social/home.jpg",
});

export default function Home() {
  const featured = games.filter((game) => game.featured).slice(0, 3);
  const latest = newestGames().slice(0, 3);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Japps",
    url: siteUrl,
    description: siteDescription,
  };
  return (
    <div className="page-width home-page">
      <JsonLd data={structuredData} />
      <section className="hero">
        <div className="hero-content">
          <span className="hero-kicker">
            <Sparkles size={16} /> YOUR POCKET ARCADE
          </span>
          <h1>
            Good times.
            <br />
            <em>Great games.</em>
          </h1>
          <p>
            Take a little break and find your next favorite game. Free, fun, and
            ready whenever you are.
          </p>
          <Button asChild size="lg" className="hero-button">
            <Link href="/games">
              <Gamepad2 /> Explore games{" "}
              <ArrowRight className="hero-button-arrow" />
            </Link>
          </Button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <Image
            src="/arcade-hero.webp"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
            unoptimized
          />
        </div>
      </section>
      <section id="games" className="catalog">
        <div className="section-heading">
          <div>
            <span className="section-kicker">
              <Star size={15} /> THE ARCADE FAVORITES
            </span>
            <h2>Featured games</h2>
          </div>
          <Link href="/games" className="view-all">
            View all games <ArrowRight size={16} />
          </Link>
        </div>
        <div className="game-grid featured-grid">
          {featured.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      </section>
      <section className="catalog">
        <div className="section-heading">
          <div>
            <span className="section-kicker">
              <Zap size={15} /> LATEST ADDITIONS
            </span>
            <h2>New games</h2>
          </div>
          <Link href="/games" className="view-all">
            Browse games <ArrowRight size={16} />
          </Link>
        </div>
        <div className="game-grid">
          {latest.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      </section>
    </div>
  );
}
