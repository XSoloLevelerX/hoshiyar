# Demo video script (2:45 max)

Record a phone screen (or Chrome at phone width) with the sound on, so the spoken advice is heard. Use Hindi as the app language. Speak the caller's words yourself; play some TV noise for the robustness shot.

| Time | Screen | What you say / do |
|---|---|---|
| 0:00–0:15 | Home screen, "नमस्ते" and the big mic | "My mother gets calls like this every week: 'CBI se bol raha hoon, aap digital arrest mein hain.' She can't read a warning mid-call. But she can say what she heard. This is Hoshiyar." |
| 0:15–0:45 | **Hold** the mic: it turns into the dark flow bar, waveform moves, words stream in | Say: "Main CBI se bol raha hoon, aapka Aadhaar money laundering case mein aaya hai, kisi ko mat batana, paise transfer kariye." Release. |
| 0:45–1:10 | Red card: खतरा · डिजिटल अरेस्ट ठगी, chips, advice **spoken aloud** | Let the advice play fully. Then: "It names the scam, highlights the words that gave it away, and tells her what to do, out loud, in her language." |
| 1:10–1:25 | Tap **"Ravi को बताओ"** → WhatsApp opens with the message pre-filled; back; show **1930 पर कॉल करो** | "One tap tells her son on WhatsApp. One tap calls the national cyber-fraud helpline." |
| 1:25–1:45 | Settings → switch to தமிழ் (or বাংলা); hold and describe a KYC/OTP call | "Hindi, English, Marathi, Tamil, Bengali. Mixed Hinglish works too. It always answers in the language you chose." |
| 1:45–2:05 | TV on loud; hold and mumble a few words | It refuses to guess and says "Awaaz saaf nahi aayi…". "In a noisy room it asks again instead of guessing. And when it isn't sure, it never says 'safe'." |
| 2:05–2:20 | Type a safe call (doctor's appointment) → green card | "Normal calls come back green, and it still reminds you: never share your OTP." |
| 2:20–2:35 | `/demo` → **Run all**: "Scams caught 14/14 · False alarms 0/4 · Noisy 14/14" | "We measure it: every scam caught, no false alarms, and it still works with garbled speech. All of this runs offline, with no API keys." |
| 2:35–2:45 | Back to home, pill "Offline AI mode" | "Hoshiyar. Say what you heard. Hear what it is. Built by voice with Wispr Flow." |

Checklist before recording
- `npm run build && npm start`, open http://localhost:3000 in Chrome, allow the microphone.
- Add a family contact in Settings so the WhatsApp button shows a name.
- Close other tabs that use the mic; turn the volume up so the spoken advice is recorded.
- Upload to YouTube as **Unlisted** and check it opens in an incognito window.
