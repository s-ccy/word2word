import { getWordsByLength } from './dictionaryService.js';

export const DEFAULT_MAX_NODES = 200000;
export const MAX_CANDIDATE_PATHS = 5;

export interface SearchOptions {
  maxNodes?: number;
}

export interface WordGraph {
  size: number;
  has: (word: string) => boolean;
  neighbours: (word: string) => string[];
  distancesFrom: (start: string, options?: SearchOptions) => { distances: Map<string, number>; truncated: boolean };
  shortestPathLength: (from: string, to: string, options?: SearchOptions) => number | null;
  findShortestPath: (from: string, to: string, options?: SearchOptions) => string[] | null;
}

/**
 * Builds a one-letter-neighbour graph over words of a single length.
 * Each word is indexed under every wildcard pattern (e.g. COLD -> "_old", "c_ld", "co_d", "col_"),
 * so two words share a bucket only when they differ at exactly that position.
 *
 * @param words Dictionary words, all of the same length.
 */
export function createWordGraph(words: string[]): WordGraph {
  const wordSet = new Set(words);
  const patternIndex = new Map<string, string[]>();

  for (const word of wordSet) {
    for (let position = 0; position < word.length; position += 1) {
      const key = patternKey(word, position);
      const bucket = patternIndex.get(key);
      if (bucket) {
        bucket.push(word);
      } else {
        patternIndex.set(key, [word]);
      }
    }
  }

  function neighbours(word: string): string[] {
    const result: string[] = [];
    for (let position = 0; position < word.length; position += 1) {
      const bucket = patternIndex.get(patternKey(word, position));
      if (!bucket) {
        continue;
      }
      for (const candidate of bucket) {
        if (candidate !== word) {
          result.push(candidate);
        }
      }
    }
    return result;
  }

  /**
   * Breadth-first search from `start`. Stops early when `target` is found (if given),
   * or when `maxNodes` words have been visited (reported as `truncated`).
   */
  function search(
    start: string,
    { target = null, maxNodes = DEFAULT_MAX_NODES }: SearchOptions & { target?: string | null } = {},
  ): { distances: Map<string, number>; parents: Map<string, string | null>; found: boolean; truncated: boolean } {
    const distances = new Map<string, number>([[start, 0]]);
    const parents = new Map<string, string | null>([[start, null]]);
    const queue = [start];
    let head = 0;
    let truncated = false;
    let found = start === target;

    while (head < queue.length && !found) {
      if (distances.size >= maxNodes) {
        truncated = true;
        break;
      }
      const current = queue[head];
      head += 1;
      const nextDistance = (distances.get(current) ?? 0) + 1;

      for (const candidate of neighbours(current)) {
        if (distances.has(candidate)) {
          continue;
        }
        distances.set(candidate, nextDistance);
        parents.set(candidate, current);
        queue.push(candidate);
        if (candidate === target) {
          found = true;
          break;
        }
      }
    }

    return { distances, parents, found, truncated };
  }

  /** Map of every word reachable from `start` (within the node limit) to its step distance. */
  function distancesFrom(start: string, options?: SearchOptions) {
    const { distances, truncated } = search(start, options);
    return { distances, truncated };
  }

  /** Shortest transformation count from `from` to `to`, or null when unreachable within the limit. */
  function shortestPathLength(from: string, to: string, options?: SearchOptions): number | null {
    const { distances } = search(from, { ...options, target: to });
    return distances.get(to) ?? null;
  }

  /** Returns a shortest word sequence from `from` to `to` (inclusive), or null if none is found. */
  function findShortestPath(from: string, to: string, options?: SearchOptions): string[] | null {
    const { parents, found } = search(from, { ...options, target: to });
    if (!found) {
      return null;
    }
    const path: string[] = [];
    for (let word: string | null = to; word !== null; word = parents.get(word) ?? null) {
      path.push(word);
    }
    return path.reverse();
  }

  return {
    size: wordSet.size,
    has: (word) => wordSet.has(word),
    neighbours,
    distancesFrom,
    shortestPathLength,
    findShortestPath,
  };
}

function patternKey(word: string, position: number): string {
  return `${word.slice(0, position)}_${word.slice(position + 1)}`;
}

const graphCache = new Map<number, WordGraph>();

/** Lazily builds (once per length) the neighbour graph for the loaded dictionary. */
export function getWordGraph(length: number): WordGraph {
  let graph = graphCache.get(length);
  if (!graph) {
    graph = createWordGraph(getWordsByLength(length));
    graphCache.set(length, graph);
  }
  return graph;
}

let distanceCache: { graph: WordGraph | null; target: string | null; distances: Map<string, number> } = {
  graph: null,
  target: null,
  distances: new Map(),
};

/**
 * Distances from every word to `target`. The graph is undirected, so this equals distances *from* target.
 * Caches only the most recent (graph, target) pair because a game uses a single target.
 */
export function getDistancesToTarget(graph: WordGraph, target: string, options?: SearchOptions): Map<string, number> {
  if (distanceCache.graph !== graph || distanceCache.target !== target) {
    const { distances } = graph.distancesFrom(target, options);
    distanceCache = { graph, target, distances };
  }
  return distanceCache.distances;
}

export function clearPathfindingCaches(): void {
  graphCache.clear();
  distanceCache = { graph: null, target: null, distances: new Map() };
}

/**
 * Builds up to `maxPaths` distinct shortest paths from `current` to the target, using a
 * precomputed distance map. Each path is a valid word sequence where every step changes one letter.
 * Path diversity comes from randomised first steps and random tie-breaking along each path.
 */
export function findCandidatePaths(
  graph: WordGraph,
  current: string,
  distancesToTarget: Map<string, number>,
  { maxPaths = MAX_CANDIDATE_PATHS, random = Math.random }: { maxPaths?: number; random?: () => number } = {},
): string[][] {
  const currentDistance = distancesToTarget.get(current);
  if (!currentDistance || maxPaths < 1) {
    return [];
  }

  const firstSteps = graph.neighbours(current)
    .filter((word) => distancesToTarget.get(word) === currentDistance - 1);
  shuffleInPlace(firstSteps, random);

  return firstSteps.slice(0, maxPaths).map((firstStep) => {
    const path = [current, firstStep];
    let word = firstStep;
    let distance = currentDistance - 1;
    while (distance > 0) {
      const options = graph.neighbours(word)
        .filter((candidate) => distancesToTarget.get(candidate) === distance - 1);
      word = options[Math.floor(random() * options.length)];
      path.push(word);
      distance -= 1;
    }
    return path;
  });
}

export function shuffleInPlace<T>(items: T[], random: () => number = Math.random): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
}
