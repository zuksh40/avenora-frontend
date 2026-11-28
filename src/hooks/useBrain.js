import { createContext, useContext, useSyncExternalStore } from 'react'

export const BrainContext = createContext(null)

export const useBrain = () => useContext(BrainContext)

/* The selector must return a value that is stable between unrelated updates. */
export function useBrainState(selector) {
  const { store } = useBrain()
  return useSyncExternalStore(store.subscribe, () => selector(store.get()))
}
