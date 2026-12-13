# Midnight Rounds

A live party game night: the host screen runs on a TV or laptop, everyone plays on their phone with a 4-letter room code. No accounts.

- Static site, no build step. Open `index.html?host` for the host screen.
- Live updates use Supabase Realtime broadcast (no tables). Settings in `js/net.js`.
- Add `&local=1` to test with several browser tabs and no network.
- Rounds: Trivia Ladder, Higher or Lower, Ballpark, Pin Drop, Street Scout, Culture Trail, Clue Climb, Song Snippet, Emoji Decode, Gibberish, Letter Lock, Four by Four, Letter Wheel, Who's That?, Buzz In.
- Host remote: open the lobby's Host remote QR on your own phone to see answers privately and control the show.
- Street Scout photos load from Wikimedia Commons at game time; each shows its photographer and licence.
- Built-in questions live in `js/content.js`. Hosts can add their own from the lobby (saved on that device).

Credits: map shapes from Natural Earth via world-atlas (ISC), word lists from SCOWL via wordlist-english (MIT), optional online questions from Open Trivia DB (CC BY-SA 4.0), Supabase JS (MIT), qrcode-generator (MIT).
- Test: open `?host&bots=3` to add 3 simulated phones that connect through the live service.
