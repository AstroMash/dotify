import { useState, useCallback } from 'react'
import { DEFAULT_CONFIG, clampValue } from './configSchema.js'

export function useConfig() {
  // Initialize with random seed
  const [config, setConfig] = useState(() => ({
    ...DEFAULT_CONFIG,
    seed: Math.random(),
  }))

  // Update a single config value with clamping (useCallback for stability)
  const updateConfig = useCallback((key, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: prepareValue(key, clampValue(key, value)),
    }))
  }, [])

  // Randomize seed
  const randomize = useCallback(() => {
    setConfig(prev => ({
      ...prev,
      seed: Math.random(),
    }))
  }, [])

  const resetConfig = useCallback((keys) => {
    if (!Array.isArray(keys) || keys.length === 0) return
    setConfig(prev => {
      const next = { ...prev }
      keys.forEach(key => {
        if (key in DEFAULT_CONFIG) {
          const baseValue = key === 'seed' ? Math.random() : DEFAULT_CONFIG[key]
          next[key] = prepareValue(key, baseValue)
        }
      })
      return next
    })
  }, [])

  return {
    config,
    setConfig,
    updateConfig,
    randomize,
    resetConfig,
  }
}

const precisionAdjusters = {
  clipScale: (value) => Math.round(value * 10) / 10,
  clipOffsetX: (value) => Math.round(value),
  clipOffsetY: (value) => Math.round(value),
}

function prepareValue(key, value) {
  const adjust = precisionAdjusters[key]
  if (!Number.isFinite(value)) return value
  return adjust ? adjust(value) : value
}
