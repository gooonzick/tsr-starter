import { QueryClient } from '@tanstack/react-query'

// App-layer Query provider (FSD `app/`). This PRESERVES the SSR router-context
// integration: `getContext()` is consumed by `src/router.tsx`, which wires the
// QueryClient into the TanStack Router context and dehydrates/hydrates it via
// `setupRouterSsrQueryIntegration`. Do NOT replace this with a plain in-memory
// `QueryClientProvider` — that would drop SSR query hydration.
export function getContext() {
  const queryClient = new QueryClient()

  return {
    queryClient,
  }
}

export default function TanstackQueryProvider() {}
