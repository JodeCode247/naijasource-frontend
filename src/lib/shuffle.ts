/** Small seeded random generator: the same seed always gives the same numbers. */
function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  const random = mulberry32(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Mixes several lists into one. Every round takes one item from each list, in a
 * shuffled order, so neighbouring items almost never come from the same list.
 * The same seed always gives the same order, so a refresh does not reshuffle.
 */
export function mixColumns<T>(columns: T[][], seed: number): T[] {
  const mixed: T[] = [];
  let previous: T[] | null = null; // the list the last item came from
  const rounds = Math.max(0, ...columns.map((c) => c.length));

  for (let round = 0; round < rounds; round++) {
    const available = columns.filter((column) => round < column.length);
    const order = seededShuffle(available, seed * 1009 + round);

    // do not start a round with the list the previous round ended on
    if (order.length > 1 && order[0] === previous) [order[0], order[1]] = [order[1], order[0]];

    for (const column of order) mixed.push(column[round]);
    previous = order[order.length - 1];
  }
  return mixed;
}