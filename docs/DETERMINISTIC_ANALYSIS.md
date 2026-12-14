# Deterministic event-analysis fallback

This helper is a non-generative fallback for when an AI provider is unavailable. It copies only bounded, allow-listed fields from supplied event context, rejects malformed coordinates/categories/metrics, and does not synthesize sources, citations, future events, probabilities or new facts.

Source labels and event timestamps remain client-provided and unverified. The analysis quality helper keeps citations empty and confidence low unless a real separate verified source process is introduced. This is a rules pass-through, not AI inference or calibrated forecasting.
