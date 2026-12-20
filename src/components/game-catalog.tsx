"use client";

import { Search, SearchX, X } from "lucide-react";
import { useState } from "react";
import { GameCard } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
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
          <NativeSelect
            id="category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <NativeSelectOption value="all">All categories</NativeSelectOption>
            {categories.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {value}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="filter-group">
          <label htmlFor="players-filter">Players</label>
          <NativeSelect
            id="players-filter"
            value={players}
            onChange={(event) => setPlayers(event.target.value)}
          >
            <NativeSelectOption value="all">
              Any player count
            </NativeSelectOption>
            {playerCounts.map((count) => (
              <NativeSelectOption key={count} value={count}>
                {count} {count === 1 ? "player" : "players"}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="filter-group">
          <label htmlFor="sort-filter">Sort by</label>
          <NativeSelect
            id="sort-filter"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <NativeSelectOption value="newest">Newest first</NativeSelectOption>
            <NativeSelectOption value="title">A–Z</NativeSelectOption>
          </NativeSelect>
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
