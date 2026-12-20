"use client";

import { Search, SearchX, X } from "lucide-react";
import { useState } from "react";
import { GameCard } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Game, newestGames } from "@/lib/games";

export function GameCatalog({ games }: { games: readonly Game[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [players, setPlayers] = useState("all");
  const [sort, setSort] = useState("newest");
  const categories = [...new Set(games.map((game) => game.category))].sort();
  const playerCounts = [...new Set(games.flatMap((game) => game.players))].sort(
    (a, b) => a - b,
  );
  const terms = query.trim().toLowerCase();
  const matches = games.filter(
    (game) =>
      (!terms ||
        `${game.title} ${game.category} ${game.description}`
          .toLowerCase()
          .includes(terms)) &&
      (category === "all" || category === game.category) &&
      (players === "all" || game.players.includes(Number(players))),
  );
  const results =
    sort === "title"
      ? [...matches].sort((a, b) => a.title.localeCompare(b.title))
      : newestGames(matches);
  const filtered =
    query !== "" ||
    category !== "all" ||
    players !== "all" ||
    sort !== "newest";

  function reset() {
    setQuery("");
    setCategory("all");
    setPlayers("all");
    setSort("newest");
  }

  return (
    <section aria-label="Game catalog">
      <h2 className="sr-only">All games</h2>
      <div className="catalog-filters">
        <div className="catalog-search">
          <label htmlFor="game-search">Search games</label>
          <div className="search-field">
            <Search size={20} aria-hidden="true" />
            <Input
              id="game-search"
              type="search"
              placeholder="Search by title or keyword..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>
        <div className="filter-group">
          <label htmlFor="category-filter">Category</label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="category-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="filter-group">
          <label htmlFor="players-filter">Players</label>
          <Select value={players} onValueChange={setPlayers}>
            <SelectTrigger id="players-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any player count</SelectItem>
              {playerCounts.map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count} {count === 1 ? "player" : "players"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="filter-group">
          <label htmlFor="sort-filter">Sort by</label>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger id="sort-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="title">A–Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="section-heading catalog-results">
        <p role="status">
          {results.length} {results.length === 1 ? "game" : "games"} found
        </p>
        {filtered && (
          <Button variant="ghost" onClick={reset}>
            <X size={16} /> Clear filters
          </Button>
        )}
      </div>
      {results.length > 0 ? (
        <div className="game-grid">
          {results.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      ) : (
        <div className="catalog-empty">
          <SearchX size={44} />
          <h2>No games found</h2>
          <p>Try a different search or clear your filters.</p>
          <Button onClick={reset}>Show all games</Button>
        </div>
      )}
    </section>
  );
}
