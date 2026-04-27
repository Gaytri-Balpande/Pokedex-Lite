import { Heart } from "lucide-react";
import { typeColors } from "@/lib/pokeapi";
import type { PokemonListItem } from "@/lib/pokeapi";
import { cn } from "@/lib/utils";

interface Props {
  pokemon: PokemonListItem;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onSelect: (id: number) => void;
}

export function PokemonCard({ pokemon, isFavorite, onToggleFavorite, onSelect }: Props) {
  return (
    <button
      onClick={() => onSelect(pokemon.id)}
      className="group relative flex flex-col items-center rounded-2xl bg-card p-4 text-left shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(pokemon.id);
        }}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className="absolute right-3 top-3 z-10 rounded-full bg-background/70 p-1.5 backdrop-blur transition-transform hover:scale-110"
      >
        <Heart
          className={cn("h-4 w-4 transition-colors", isFavorite ? "fill-primary text-primary" : "text-muted-foreground")}
        />
      </button>
      <span className="absolute left-3 top-3 text-xs font-mono text-muted-foreground">
        #{String(pokemon.id).padStart(3, "0")}
      </span>
      <div className="flex h-32 w-32 items-center justify-center">
        <img
          src={pokemon.image}
          alt={pokemon.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
        />
      </div>
      <h3 className="mt-2 text-base font-semibold capitalize">{pokemon.name}</h3>
      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
        {pokemon.types.map((t) => (
          <span
            key={t}
            className="rounded-full px-2.5 py-0.5 text-xs font-medium capitalize text-white"
            style={{ backgroundColor: typeColors[t] ?? "#888" }}
          >
            {t}
          </span>
        ))}
      </div>
    </button>
  );
}