# Midnight Rounds

A live party game night: the host screen runs on a TV or laptop, everyone plays on their phone with a 4-letter room code. No accounts.

- Static site, no build step. Open `index.html?host` for the host screen.
- Live updates use Supabase Realtime broadcast (no tables). Settings in `js/net.js`. The free plan allows 100 delivered messages a second for the whole room, so phones talk to the TV on private lanes and the TV spaces out its updates; raise `CAP` there after upgrading the plan.
- Add `&local=1` to test with several browser tabs and no network.
- Rounds: Trivia Ladder, Higher or Lower, Ballpark, Pin Drop, Emoji Decode, Gibberish, Letter Lock, Four by Four, Letter Wheel, Who's That?, Buzz In, Guess the Song, Clue Climb, Street Scout, Culture Trail.
- Street Scout uses Google Street View when there is a Google Maps JavaScript API key: save it as `GOOGLE_MAPS_KEY` in Vercel's environment variables, and as a GitHub Actions secret with the same name for the GitHub Pages backup. Never commit it. Restrict the key to this site's address. Without a key it uses open Panoramax street photos.
- The host screen has a **Host** button during the game: skip or reveal a question, add more questions, end the round, add a round, adjust points, or end the game.
- Other game modes (pick in the lobby): Mafia, and Midnight Conquest, a territory-conquest strategy game on an original hex map (`js/conquest-*.js`). Solo or teams, 2 to 6 sides, turn timer and round limit so it fits a party.
- Khalto Says (`js/feud-host.js`, `js/feud-phone.js`, questions in `js/content-feud.js`): guess the most popular answers, in teams. Hosted by Abu Shanab (players type, the game judges) or by a person (answers on their phone, players say theirs out loud).
- Showdown (`js/showdown-host.js`, `js/showdown-phone.js`): captain vote, tap-to-survive pit battle, team draft, twists between rounds (cut, floors, freeze run, share or snatch, briefcase, last nerve, vaults, secret pacts) and the All In bet before the last round. Options are in the lobby. Add `&bots=24` to the host link to fill the room with test players.
- Built-in questions live in `js/content.js`. Hosts can add their own from the lobby (saved on that device).

Credits: map shapes from Natural Earth via world-atlas (ISC), word lists from SCOWL via wordlist-english (MIT), optional online questions from Open Trivia DB (CC BY-SA 4.0), Supabase JS (MIT), qrcode-generator (MIT), kokoro-js and Kokoro-82M narrator voice (Apache-2.0).
