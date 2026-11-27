# Architecture

```
browser (hold-to-talk) ──► Web Speech API / Sarvam STT ──► transcript
                                         │
              ┌──────────────────────────┴───────────────┐
              ▼                                          ▼
   core: keyword spotter + rules              LLM classifier (optional)
              └──────────────► core: merge (unsure is never green) ◄──┘
                                         │
                       advice templates / LLM advice ──► speechSynthesis / Sarvam TTS
```

Decisions
- **Ports and adapters.** `src/core` is pure (no fetch, no env, no DOM). Providers sit behind interfaces in `src/server/providers`; a missing key yields `null`, never an error.
- **Offline first.** The browser runs the same core engine, so the no-key mode works end to end, even with no network.
- **Unsure is never green.** Short, noisy, low-confidence input or any provider failure floors the risk at amber; the LLM can never downgrade a keyword hit.
- **No server storage.** History lives in localStorage; audio is processed in memory; logs never contain transcripts, names or numbers.
- **One error shape** `{ error: { code, message, requestId } }` across all routes.
- **Deviation:** the shared sample table lives in `src/core/samples.ts` (not `tests/fixtures`) so the Docker image, which excludes `tests/`, can serve `/demo`.
