# Here Is Your Bus

Voice-first pickup coordination for private overnight intercity buses in India (sample route: **Bengaluru → Kozhikode**).

Operators set up routes and trips by speaking. Passengers get a call ~30 minutes before the bus reaches their roadside stop, in their own language, and can confirm, ask where to stand, or say they're running late. The attendant hears late requests hands-free, says "wait" or "can't wait", and the passenger is called back with the decision.

**Live demo:** https://here-is-your-bus.vinukaliyar.workers.dev (open in Edge or Chrome, allow the microphone)

No telephony credentials are needed: this build ships a **browser call simulator** with real microphone input, spoken replies, and separate Operator / Passenger / Attendant views. No API keys or secrets required. No `.env` needed; optional variables are listed in `.env.example`.

## Run

```bash
docker compose up --build
# open http://localhost:3000 in Microsoft Edge or Chrome (Web Speech API needed), allow the microphone
```

Without Docker: `node server.js` (Node 18+, zero dependencies). Change port with `PORT=3311 node server.js`.

### On a phone (installable PWA)
Browsers only allow the microphone on HTTPS or `localhost`, so a phone on your Wi-Fi needs HTTPS:

```bash
./make-cert.sh            # self-signed cert in ./certs (git-ignored)
node server.js            # serves HTTPS on 3443 when ./certs exists
# phone: open https://<your-computer-LAN-IP>:3443, accept the certificate warning
```

Then **Add to Home screen** / **Install app** (or the ⬇ Install button). It runs full-screen, the app shell works offline (service worker), and live data is always fetched from the server. A public HTTPS deployment (any host) works the same way without the certificate step.

Voice: tap the big mic once at start (browsers need one tap before they will speak). During a call the mic opens automatically after each question; tap it again when you finish speaking, or tap while the agent talks to interrupt. Tested layouts down to 360 px wide. Supported: Chrome / Edge on Android and desktop, Safari on iPhone (iOS 14.5+). Firefox has no speech recognition — use the text box.

## What works

**Operator (voice)** — mic on the Operator tab (or type the same sentence):
- "Create a trip to Kozhikode tonight. Pickup at Madiwala at 10 pm." → asks for missing details one at a time, reads back, saves on "yes".
- Corrections during readback: "Change Madiwala to 10:15".
- "Create a route from Bengaluru to Mysuru", "Add pickup Kengeri at 9:30 pm near the metro station on the left side", "Landmark for Kengeri is the bus shelter, on the Mysore Road side", "Assign attendant Suresh", "Start trip", "Enable Telugu on this route".
- Answers aloud: "Who hasn't confirmed at Madiwala?", "What's our next pickup?", "Review bookings", "Move seat 23 to Madiwala".
- CSV import for bulk bookings (`public/sample-bookings.csv`: name, phone, seat, stop, language).

**Passenger (voice, simulated phone)**
1. **Confirm pickup** — call placed when the bus is ≤30 min from the stop's *current ETA* (or press "Call passengers due now"): "Your bus to Kozhikode is expected at Madiwala at 9:20 PM, 20 minutes early. Can you be there by then?" Records ready / on the way / late. "Simulate: don't pick up" → retried once, then flagged to the attendant.
2. **Directions** — "Where exactly should I stand?" → "Wait near the Indian Oil petrol pump, on the Hosur Road side." If landmark/side is missing (Kengeri in the demo), the attendant is asked to confirm it and the passenger gets a callback with directions.
3. **Late** — "I need ten more minutes" → "So you expect to reach Madiwala at 9:12 PM. Is that right?" → attendant hears "Seat 14 expects to reach Madiwala at 9:12 PM. The bus is due at 9:20 PM. Can you wait?" → "Yes, wait five minutes" → readback → passenger receives the decision by callback. Request stays pending until the attendant answers.
4. **Inbound** — "Call helpline": caller ID matched to active bookings; multiple matches (seats 7 & 8 share a phone) → asks for seat or destination. With GPS frozen (toggle "GPS: live") and fix ≥5 min old, it says the location is stale and asks the attendant for an update.

**Languages, accents, noise**
- Spoken templates for English, Hindi, Malayalam, Kannada, Tamil; languages configurable per route.
- A language is used on calls only after both checks pass on the **Languages** tab: spoken reply (TTS voice exists and plays) and speech input (you speak, it is recognised).
- Unsupported/unverified preferred language (seat 20 prefers Telugu) → offers English, Hindi or an attendant callback.
- Mixed-language understanding through a multilingual keyword + number lexicon (romanised and native script): "Chetta, Madiwala ethan ten minutes venam" → late, 10 minutes.
- Stop names + aliases (Madivala / മടിവാള / ಮಡಿವಾಳ / மடிவாலா) used for matching.
- Mic opened with browser noise suppression, echo cancellation, AGC; listening ends after ~1.8 s of silence so people can pause; pressing the mic interrupts the agent (barge-in).
- Different numbers across recognition alternatives → "Did you say 10 minutes or 15?". After two failed clarifications the pickup stays **unconfirmed** and an attendant callback is requested.

**Simulation** — "Run bus" advances a sim clock (1 min per 1.5 s); ETA drifts; calls fire automatically at T-30. "Reset demo" restores sample data.

## Demo script (tests from the brief)
1. Languages tab → Test voice + Test mic for English, Hindi, Malayalam, Kannada, Tamil.
2. Operator: "Create a route from Bengaluru to Mysuru" → "yes". "Create a trip to Mysuru tonight. Pickup at Kengeri at 9:30 pm" → "yes". "Start trip". "Add booking for Ravi seat 5 at Kengeri language English" → "yes".
3. "Call passengers" → Passenger tab → Ravi → Answer → "Yes, I'll be there" (pickup confirmed on the second route).
4. Switch trip to Kozhikode → "Call passengers due now" → Seat 14 Anoop (Malayalam) → Answer → "Chetta, Madiwala ethan ten minutes venam" (noisy, mixed language) → "yes" → Attendant tab speaks the request → "Yes, we'll wait" → Passenger tab: Anoop gets the callback with the decision.
5. Seat 20 Srinivas (Telugu) → unsupported-language fallback.

## Languages verified
Checked on Microsoft Edge (macOS), 30 Nov 2026. Speech input was tested by playing each sample sentence through the speaker into the live microphone; the recogniser returned the right sentence in the right script:

| Language | Spoken reply (voice) | Speech input |
|---|---|---|
| Malayalam ml-IN | ✅ Microsoft Sobhana / Midhun | ✅ |
| Kannada kn-IN | ✅ Soumya, Microsoft Sapna / Gagan | ✅ |
| Tamil ta-IN | ✅ Vani, Microsoft Pallavi / Valluvar | ✅ |
| Hindi hi-IN | ✅ Lekha, Microsoft Swara / Madhur | ✅ |
| English en-IN | ✅ Rishi, Microsoft Neerja / Prabhat | ✅ |

Telugu, Marathi and Bengali voices exist in Edge too and can be verified on the Languages tab; their replies currently use English templates, so they are not enabled by default. Each device still runs its own check on the Languages tab before a language is used on calls.

## Architecture
- `server.js` — zero-dependency Node HTTP server; serves the app, persists state to `data/state.json`.
- `public/app.js` — dialogue manager, multilingual intent/number parser, operator slot-filling, call state machine, attendant decision loop, bus simulator.
- Speech: browser Web Speech API. Production path: telephony (Exotel / Twilio) + Indic ASR/TTS (Sarvam / Bhashini / Google) behind the same dialogue manager.

## Static hosting (Cloudflare Pages)
The `public/` folder also runs as a static site. Without the Node server, demo data is kept in the browser (localStorage); everything else, including voice, works the same. Deploy: `npx wrangler pages deploy public --project-name here-is-your-bus`.
