/**
 * Random numbers between 0 and 1 that come out the same every time for the same seed.
 * Dot removal uses this instead of Math.random(), so a pattern can be recreated exactly.
 */
export function createSeededRNG(seed) {
  let state = seed * 10000

  return function next() {
    const x = Math.sin(state++) * 10000
    return x - Math.floor(x)
  }
}

/** Pick a new seed: a whole number from 0 to 9999, the same number the seed box shows. */
export function randomSeed() {
  return Math.floor(Math.random() * 10000)
}
