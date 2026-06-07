import { useState, useEffect, useCallback } from 'react'
import { defaultData, TPLS } from './constants'

const STORE_KEY = 'dsa_template_state_v2'

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return { ...defaultData(), ...JSON.parse(raw) }
  } catch {
    /* ignore malformed storage */
  }
  return defaultData()
}

/**
 * Central worksheet state + localStorage persistence.
 * Returns the data object and a set of typed update helpers.
 */
export function useWorksheet() {
  const [data, setData] = useState(loadInitial)

  // Persist on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data))
    } catch {
      /* storage full / unavailable — non-fatal */
    }
  }, [data])

  const set = useCallback((field, value) => {
    setData((d) => ({ ...d, [field]: value }))
  }, [])

  const toggleInArray = useCallback((field, value) => {
    setData((d) => {
      const arr = d[field]
      return {
        ...d,
        [field]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      }
    })
  }, [])

  // Difficulty / complexity behave as single-select toggles.
  const pickSingle = useCallback((field, value) => {
    setData((d) => ({ ...d, [field]: d[field] === value ? '' : value }))
  }, [])

  const setStep = useCallback((i, value) => {
    setData((d) => {
      const steps = d.steps.slice()
      steps[i] = value
      return { ...d, steps }
    })
  }, [])

  const addStep = useCallback(() => {
    setData((d) => ({ ...d, steps: [...d.steps, ''] }))
  }, [])

  const removeStep = useCallback((i) => {
    setData((d) => ({ ...d, steps: d.steps.filter((_, idx) => idx !== i) }))
  }, [])

  // Switching language swaps the code only if it's still an untouched template.
  const setLang = useCallback((lang) => {
    setData((d) => {
      const cur = d.code.trim()
      const isTpl = cur === '' || Object.values(TPLS).some((t) => t.trim() === cur)
      return { ...d, lang, code: isTpl ? TPLS[lang] : d.code }
    })
  }, [])

  const toggleCollapsed = useCallback((key) => {
    setData((d) => ({ ...d, collapsed: { ...d.collapsed, [key]: !d.collapsed[key] } }))
  }, [])

  const toggleTheme = useCallback(() => {
    setData((d) => ({ ...d, dark: !d.dark }))
  }, [])

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORE_KEY)
    } catch {
      /* ignore */
    }
    setData(defaultData())
  }, [])

  const loadSample = useCallback((sample) => {
    setData((d) => ({ ...defaultData(), dark: d.dark, ...sample }))
  }, [])

  return {
    data,
    set,
    toggleInArray,
    pickSingle,
    setStep,
    addStep,
    removeStep,
    setLang,
    toggleCollapsed,
    toggleTheme,
    reset,
    loadSample,
  }
}
