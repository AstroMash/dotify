import { useState, useCallback } from 'react'
import { randomSeed } from '../core/seededRandom.js'
import { DEFAULT_CONFIG, clampValue } from './configSchema.js'

/** Everything that defines a pattern, and the ways to change it. */
export function useConfig() {
  const [config, setConfig] = useState(() => ({ ...DEFAULT_CONFIG, seed: randomSeed() }))

  // Change one setting, kept within its range
  const updateConfig = useCallback((key, value) => {
    setConfig((prev) => ({ ...prev, [key]: clampValue(key, value) }))
  }, [])

  const randomize = useCallback(() => {
    setConfig((prev) => ({ ...prev, seed: randomSeed() }))
  }, [])

  // Put some settings back to their defaults. The seed gets a new random value.
  const resetConfig = useCallback((keys) => {
    setConfig((prev) => {
      const next = { ...prev }
      for (const key of keys) {
        next[key] = key === 'seed' ? randomSeed() : DEFAULT_CONFIG[key]
      }
      return next
    })
  }, [])

  return { config, setConfig, updateConfig, randomize, resetConfig }
}
