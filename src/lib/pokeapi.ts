const API = "https://pokeapi.co/api/v2";

export interface PokemonListItem {
  id: number;
  name: string;
  image: string;
  types: string[];
}

export interface PokemonDetail extends PokemonListItem {
  height: number;
  weight: number;
  abilities: string[];
  stats: { name: string; value: number }[];
}

export interface TypeOption {
  name: string;
}

const idFromUrl = (url: string) => {
  const m = url.match(/\/(\d+)\/?$/);
  return m ? Number(m[1]) : 0;
};

const spriteFor = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export async function fetchTypes(): Promise<TypeOption[]> {
  const res = await fetch(`${API}/type?limit=30`);
  if (!res.ok) throw new Error("Failed to load types");
  const data = (await res.json()) as { results: { name: string; url: string }[] };
  return data.results
    .filter((t) => !["unknown", "shadow", "stellar"].includes(t.name))
    .map((t) => ({ name: t.name }));
}

// Fetch a single page (using only basic name+url, then fetch types per item).
// To keep things fast, we paginate over the full list (~1300) and only fetch
// detail (for types) for the visible page.
let allListCache: { name: string; id: number }[] | null = null;

export async function fetchAllNames() {
  if (allListCache) return allListCache;
  const res = await fetch(`${API}/pokemon?limit=1500&offset=0`);
  if (!res.ok) throw new Error("Failed to load Pokémon list");
  const data = (await res.json()) as { results: { name: string; url: string }[] };
  allListCache = data.results.map((r) => ({ name: r.name, id: idFromUrl(r.url) }));
  return allListCache;
}

export async function fetchPokemonByType(type: string): Promise<Set<number>> {
  const res = await fetch(`${API}/type/${type}`);
  if (!res.ok) throw new Error("Failed to load type");
  const data = (await res.json()) as { pokemon: { pokemon: { url: string } }[] };
  return new Set(data.pokemon.map((p) => idFromUrl(p.pokemon.url)));
}

export async function fetchPokemonDetail(idOrName: string | number): Promise<PokemonDetail> {
  const res = await fetch(`${API}/pokemon/${idOrName}`);
  if (!res.ok) throw new Error("Pokémon not found");
  const d = await res.json();
  return {
    id: d.id,
    name: d.name,
    image: d.sprites?.other?.["official-artwork"]?.front_default || spriteFor(d.id),
    types: d.types.map((t: any) => t.type.name),
    height: d.height,
    weight: d.weight,
    abilities: d.abilities.map((a: any) => a.ability.name),
    stats: d.stats.map((s: any) => ({ name: s.stat.name, value: s.base_stat })),
  };
}

export async function fetchPageDetails(items: { name: string; id: number }[]): Promise<PokemonListItem[]> {
  const results = await Promise.all(
    items.map(async (it) => {
      try {
        const d = await fetchPokemonDetail(it.id);
        return { id: d.id, name: d.name, image: d.image, types: d.types };
      } catch {
        return { id: it.id, name: it.name, image: spriteFor(it.id), types: [] };
      }
    }),
  );
  return results;
}

export const typeColors: Record<string, string> = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD",
};