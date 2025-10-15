/**
 * Create a deterministic random number generator from a seed.
 * Returns a function that generates reproducible pseudo-random numbers [0, 1).
 * 
 * CRITICAL: Never use Math.random() anywhere in the codebase.
 * All randomness must be seeded for reproducible patterns.
 */
export function createSeededRNG(seed) {
  let state = seed * 10000
  
  return function next() {
    const x = Math.sin(state++) * 10000
    return x - Math.floor(x)
  }
}

/**
 * Legacy single-call seeded random (kept for compatibility).
 * For multiple random values, prefer createSeededRNG().
 */
export function seededRandom(seed) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}
