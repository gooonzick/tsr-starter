import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom intermittently fails to expose `localStorage` on `window` when
// running across multiple vitest projects (client + server) — the property
// is lazily initialised and can be missing on the first test file in a
// worker. Provide an in-memory shim so theme-toggle tests (and any future
// localStorage consumer) never see `undefined`.
{
  const w = window as unknown as { localStorage?: Storage }
  if (!w.localStorage) {
    const store = new Map<string, string>()
    const shim: Storage = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => {
        store.set(k, String(v))
      },
      removeItem: (k) => {
        store.delete(k)
      },
      clear: () => store.clear(),
      key: (i) => Array.from(store.keys())[i] ?? null,
      get length() {
        return store.size
      },
    }
    Object.defineProperty(w, 'localStorage', {
      value: shim,
      configurable: true,
      writable: true,
    })
  }
}

// NOTE: this shim always reports `matches: false`, so a component branching on
// `prefers-color-scheme: dark` is only ever exercised on the light branch.
// Override per-test (vi.spyOn(window, 'matchMedia')) when testing the dark path.
{
  const w = window as unknown as { matchMedia?: typeof window.matchMedia }
  if (!w.matchMedia) {
    w.matchMedia = (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })
  }
}

// jsdom does not implement pointer capture or scrollIntoView; Radix/Base UI
// select + dropdown interactions call them during keyboard/pointer tests.
{
  const proto = Element.prototype as {
    hasPointerCapture?: unknown
    setPointerCapture?: unknown
    releasePointerCapture?: unknown
    scrollIntoView?: unknown
  }
  if (!proto.hasPointerCapture) {
    proto.hasPointerCapture = () => false
    proto.setPointerCapture = () => {}
    proto.releasePointerCapture = () => {}
  }
  if (!proto.scrollIntoView) {
    proto.scrollIntoView = () => {}
  }
}

afterEach(() => {
  cleanup()
})
