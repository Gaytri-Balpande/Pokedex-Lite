import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { fetchPokemonDetail, typeColors } from "@/lib/pokeapi";
import { Heart, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface Props {
  pokemonId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
}

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

export function PokemonDetailDialog({ pokemonId, open, onOpenChange, isFavorite, onToggleFavorite }: Props) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["pokemon", pokemonId],
    queryFn: () => fetchPokemonDetail(pokemonId!),
    enabled: open && pokemonId != null,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        {isLoading && (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        {error && <p className="text-destructive">Failed to load Pokémon.</p>}
        {data && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between gap-3 capitalize">
                <span>
                  {data.name}{" "}
                  <span className="ml-1 font-mono text-sm text-muted-foreground">
                    #{String(data.id).padStart(3, "0")}
                  </span>
                </span>
                <button
                  onClick={() => onToggleFavorite(data.id)}
                  aria-label="Toggle favorite"
                  className="rounded-full p-2 transition hover:bg-muted"
                >
                  <Heart className={cn("h-5 w-5", isFavorite ? "fill-primary text-primary" : "text-muted-foreground")} />
                </button>
              </DialogTitle>
            </DialogHeader>

            <div className="flex flex-col items-center gap-4">
              <div className="flex h-48 w-48 items-center justify-center rounded-2xl bg-muted">
                <img src={data.image} alt={data.name} className="h-full w-full object-contain" />
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {data.types.map((t) => (
                  <span
                    key={t}
                    className="rounded-full px-3 py-1 text-xs font-semibold capitalize text-white"
                    style={{ backgroundColor: typeColors[t] ?? "#888" }}
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="grid w-full grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground">Height</p>
                  <p className="font-semibold">{(data.height / 10).toFixed(1)} m</p>
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground">Weight</p>
                  <p className="font-semibold">{(data.weight / 10).toFixed(1)} kg</p>
                </div>
              </div>

              <div className="w-full">
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Abilities</p>
                <div className="flex flex-wrap gap-2">
                  {data.abilities.map((a) => (
                    <span key={a} className="rounded-md bg-secondary px-2 py-1 text-xs capitalize">
                      {a.replace("-", " ")}
                    </span>
                  ))}
                </div>
              </div>

              <div className="w-full space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Base Stats</p>
                {data.stats.map((s) => (
                  <div key={s.name}>
                    <div className="flex justify-between text-xs">
                      <span>{STAT_LABELS[s.name] ?? s.name}</span>
                      <span className="font-mono">{s.value}</span>
                    </div>
                    <Progress value={Math.min(100, (s.value / 200) * 100)} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}