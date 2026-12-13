# Midnight Rounds

A live party game night: the host screen runs on a TV or laptop, everyone plays on their phone with a 4-letter room code. No accounts.

- Static site, no build step. Open `index.html?host` for the host screen.
- Live updates use Supabase Realtime broadcast (no tables). Settings in `js/net.js`.
- Add `&local=1` to test with several browser tabs and no network.
- Rounds: Trivia Ladder, Higher or Lower, Ballpark, Pin Drop, Emoji Decode, Gibberish, Letter Lock, Four by Four, Letter Wheel, Who's That?, Buzz In.
- Built-in questions live in `js/content.js`. Hosts can add their own from the lobby (saved on that device).

Credits: map shapes from Natural Earth via world-atlas (ISC), word lists from SCOWL via wordlist-english (MIT), optional online questions from Open Trivia DB (CC BY-SA 4.0), Supabase JS (MIT), qrcode-generator (MIT).
