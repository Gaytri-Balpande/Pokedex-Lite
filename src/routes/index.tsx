import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, Loader2, Search, Sparkles } from "lucide-react";
import {
  fetchAllNames,
  fetchPageDetails,
  fetchPokemonByType,
  fetchTypes,
  typeColors,
} from "@/lib/pokeapi";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/use-favorites";
import { PokemonCard } from "@/components/pokemon-card";
import { PokemonDetailDialog } from "@/components/pokemon-detail-dialog";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 24;

const searchSchema = z.object({
  q: fallback(z.string(), "").default(""),
  type: fallback(z.string(), "").default(""),
  page: fallback(z.number().int().min(1), 1).default(1),
  favs: fallback(z.boolean(), false).default(false),
});

export const Route = createFileRoute("/")({
  validateSearch: zodValidator(searchSchema),
  component: Index,
});

function Index() {
  const { q, type, page, favs } = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const { favorites, toggle, isFavorite } = useFavorites();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const allNames = useQuery({ queryKey: ["all-names"], queryFn: fetchAllNames });
  const types = useQuery({ queryKey: ["types"], queryFn: fetchTypes });
  const typeFilter = useQuery({
    queryKey: ["type-filter", type],
    queryFn: () => fetchPokemonByType(type),
    enabled: !!type,
  });

  const filtered = useMemo(() => {
    if (!allNames.data) return [];
    let list = allNames.data;
    if (favs) list = list.filter((p) => favorites.includes(p.id));
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter((p) => p.name.includes(needle));
    }
    if (type && typeFilter.data) {
      list = list.filter((p) => typeFilter.data!.has(p.id));
    }
    return list;
  }, [allNames.data, q, type, typeFilter.data, favs, favorites]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const pageDetails = useQuery({
    queryKey: ["page-details", pageItems.map((p) => p.id).join(",")],
    queryFn: () => fetchPageDetails(pageItems),
    enabled: pageItems.length > 0,
  });

  const setSearch = (patch: Partial<{ q: string; type: string; page: number; favs: boolean }>) => {
    navigate({ search: (prev: Record<string, unknown>) => ({ ...prev, ...patch }), replace: true });
  };

  const loading = allNames.isLoading || (!!type && typeFilter.isLoading);
  const errored = allNames.error || typeFilter.error;

  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden" style={{ backgroundImage: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="flex items-center gap-3 text-primary-foreground">
            <Sparkles className="h-7 w-7" />
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Pokedex Lite</h1>
          </div>
          <p className="mt-2 max-w-xl text-primary-foreground/90">
            Search, filter and favorite Pokémon. Powered by PokéAPI.
          </p>

          <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-card/95 p-3 shadow-[var(--shadow-card)] backdrop-blur sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setSearch({ q: e.target.value, page: 1 })}
                placeholder="Search Pokémon by name..."
                className="pl-9"
              />
            </div>
            <select
              value={type}
              onChange={(e) => setSearch({ type: e.target.value, page: 1 })}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm capitalize"
            >
              <option value="">All types</option>
              {types.data?.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
            <Button
              variant={favs ? "default" : "outline"}
              onClick={() => setSearch({ favs: !favs, page: 1 })}
              className="gap-2"
            >
              <Heart className={cn("h-4 w-4", favs && "fill-current")} />
              Favorites
              <span className="ml-1 rounded-full bg-background/20 px-2 py-0.5 text-xs">{favorites.length}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">Loading Pokémon...</p>
          </div>
        )}

        {errored && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">
            Failed to load Pokémon. Please try again.
          </div>
        )}

        {!loading && !errored && (
          <>
            <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {filtered.length} result{filtered.length === 1 ? "" : "s"}
              </span>
              {(q || type || favs) && (
                <button
                  onClick={() => navigate({ search: { q: "", type: "", page: 1, favs: false } })}
                  className="text-primary hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {pageItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed py-16 text-center">
                <p className="text-muted-foreground">No Pokémon found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {(pageDetails.data ?? pageItems.map((p) => ({ id: p.id, name: p.name, image: "", types: [] }))).map(
                  (p) => (
                    <PokemonCard
                      key={p.id}
                      pokemon={p as any}
                      isFavorite={isFavorite(p.id)}
                      onToggleFavorite={toggle}
                      onSelect={(id) => setSelectedId(id)}
                    />
                  ),
                )}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  disabled={safePage <= 1}
                  onClick={() => setSearch({ page: safePage - 1 })}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {safePage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={safePage >= totalPages}
                  onClick={() => setSearch({ page: safePage + 1 })}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      <PokemonDetailDialog
        pokemonId={selectedId}
        open={selectedId != null}
        onOpenChange={(o) => !o && setSelectedId(null)}
        isFavorite={selectedId != null && isFavorite(selectedId)}
        onToggleFavorite={toggle}
      />

      {/* Decorative type legend / unused vars hint */}
      <span hidden style={{ color: typeColors.fire }} />
    </div>
  );
}
