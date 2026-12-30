# Instructions

How to build Kina. For Prince, and for any developer or coding agent working on it.

Items marked **[DEFAULT]** are starting choices that Prince has not confirmed. Build them so they are easy to change. Section 18 lists what is still open.

## 1. Rules for whoever builds this

1. Read `readme.md`, `design/index.html` and `design.md` before writing code.
2. Work through `todo.md` in order. Do not start a phase until the check at the end of the one before it passes.
3. Match the design. If a screen is not in `design/index.html`, ask before inventing one.
4. Never put a secret in the code or in Git. Local secrets go in `.dev.vars`; live ones go in with `cf workers secrets update`.
5. Never add a paid service without asking.
6. Kina is fully bilingual, Kinyarwanda and English. All text on screen comes from `src/i18n/rw.json` and `en.json`. No hard-coded copy. Section 17 has the rules.
7. Game rules are pure functions with tests. A rule without a test is not finished.
8. Check current Cloudflare docs before using an API. Do not rely on memory.

## 2. Architecture

```
Phone or computer (React)
  | HTTPS       pages, trivia, sign-in, rankings, profiles
  v
Worker (Hono) -----> D1   players, results, rankings, cards
  |           -----> R2   link preview images
  | WebSocket
  v
Room (Durable Object, one per room, own SQLite)
```

- **Worker:** checks the request, talks to D1, and passes room traffic to the right Room.
- **Room:** holds one group and the game they are playing. It is the only place that changes game state.
- **D1:** gets its writes when a match ends, never one per move.
- **Settings:** every limit, switch and timer in this file is read from the `settings` table, so the admin can change it without a new release. The Worker keeps a copy for 60 seconds. A Room reads the settings once, when a game starts, so a change never lands in the middle of a game.

## 3. Addresses

| Address | What opens |
|---|---|
| `/` | Home |
| `/r/<room id>` | A room, from a shared link or QR code |
| `/c/<challenge id>` | One exact challenge |
| `/<nickname>` | A signed-in player's page: their latest challenge first, then their profile if it is public |
| `/daily`, `/rankings`, `/deck`, `/me` | Main pages |
| `/admin` | The admin (section 14), behind Cloudflare Access |

- Guests have no nickname address, so their posters use `/c/<challenge id>`.
- Keep a list of reserved words (`r`, `c`, `me`, `admin`, `daily`, `api` and so on). A nickname can't be one of them.
- Nicknames: 3 to 15 letters or digits, at least one letter, unique whatever the capitals, checked against a blocked-word list in Kinyarwanda, English, French and Swahili.

## 4. Rooms

### Joining
- A room has a long random ID and a 4-digit code.
- The link and the QR code carry the long ID. The code is only for typing.
- **The code works only while the lobby is open.** Allow 5 wrong codes a minute per connection, then make them wait. With only 9,000 codes, open guessing would let strangers in.
- The host sees everyone who joins, and can remove anyone.
- Each new room gets a new Durable Object. Never reuse one by code: it would stay near the first group, even if the next group is on another continent.

### Staying alive
- Use the WebSocket Hibernation API.
- No `setTimeout` and no `setInterval` in a Room: either one stops it from sleeping. Use alarms.
- A Room has only one alarm. Keep a small list of upcoming deadlines and set the alarm to the nearest.
- Save state to the Room's SQLite after every accepted move. Memory is wiped when the Room sleeps.
- When a phone reconnects, send it one full view of the game. Phones drop connections often; coming back must feel like nothing happened.
- A player who is gone for 60 seconds is played by a bot, and can take over again on return. **[DEFAULT]**
- Delete a Room's data 24 hours after its last activity.

### Messages

Phone to Room:

```
{ t: "join",  token }
{ t: "pick",  game }            host only
{ t: "start" }                  host only
{ t: "move",  n, move }         n = the move number the phone thinks is next
{ t: "react", id }              one of a fixed set
{ t: "leave" }
```

Room to phone:

```
{ t: "view",  n, view }         everything this player may see
{ t: "event", n, event }        what just happened, for the animation
{ t: "error", code }
```

- A move with the wrong `n` is refused, and the phone gets a fresh view. This stops double taps from playing twice.
- Validate every message with Zod. Refuse anything over 2 KB.

### Secrets
`view` is made separately for each player. Other people's cards, the impostor's identity and upcoming trivia answers are never sent, not even hidden. Anything sent to a phone can be read in its browser.

## 5. The game interface

Every room game implements the same functions, so the Room never knows which game it is running.

```ts
interface Game<State, Move, View> {
  id: string
  players: { min: number; max: number }
  start(players: PlayerId[], options: Options, seed: number): State
  check(state: State, player: PlayerId, move: Move): string | null   // null = allowed
  apply(state: State, player: PlayerId, move: Move): { state: State; events: GameEvent[] }
  viewFor(state: State, player: PlayerId | null): View               // null = watching
  timeout(state: State): { player: PlayerId; move: Move } | null
  bot(view: View): Move | null
  result(state: State): Result | null                                // null = still playing
}
```

- These functions never read the clock and never call `Math.random()`. Randomness comes from the seed, so any match can be replayed and tested.
- A bot gets a `View`, never the `State`. That way it cannot cheat.

## 6. The games

### Trivia (The Daily)
- 10 questions a day, the same for everyone, with a rotating theme. The day changes at midnight in Kigali.
- 15 seconds a question. **[DEFAULT]** 1 point for each right answer; time breaks ties.
- The server sends one question at a time and records when it was sent. The right answer comes back only after the player locks in.
- One scored run a day per player. A guest who clears their browser can play again, so only signed-in runs count in overall rankings.
- **Ghost duel:** opening a challenge shows the friend's score question by question as you play.
- Questions live in D1 with theme, difficulty, source link and status. **Nothing goes live without a source and a second person's check.**
- No questions about the genocide, ethnicity or party politics.

### Amagande
- Rules come from Prince. Do not take them from the internet and do not guess.
- Build the table, the deck, drawing, playing and the "One card!" button first; then add each rule as its own tested function.
- House rules are switches in the lobby.

### Truth or dare
- The Room picks the result and sends the same seed to every phone, so the bottle spins the same way for everyone at the same moment.
- The chosen player taps Truth or Dare, and gets a prompt.
- Skipping: you "take the joker", which sits on your picture until someone else skips. **[DEFAULT]**
- Each player reads the prompt in their own language.
- Prompts are clean, checked by a person, in both languages. Nothing sexual, dangerous, drunken or humiliating, and nothing that asks for a private photo or message.
- Never ranked and never counted in the profile.

### Impostor
- Every word exists in both languages, and each player sees it in their own. Use only words that mean exactly the same thing in both.
- Everyone sees the same secret word, except one player, who is told they are the impostor. **[DEFAULT]** The other version gives the impostor a slightly different word.
- Each player gives a one-word clue, then everyone votes on their own phone at the same time.
- The impostor wins by surviving the vote, or by guessing the word when caught. **[DEFAULT]**
- The group talks out loud, or on their own call. Kina has no chat.

### Igisoro
- 4 rows of 8 holes and 64 seeds; 32 each.
- Write the exact sowing, capture and reverse rules down with an experienced player, and get Prince's approval, before coding.
- Tapping a hole selects it and previews where the seeds land. The button confirms.
- Others can watch.

## 7. Players and saving

### Guests
- On the first visit, create a player and a random session token in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie. Store only a hash of the token.
- A guest has a nickname to show but does not own it.

### Sign in with Google
- Offered after a second visit, the first poster or a rare card. Never before the first game, and always with "Not now".
- Use the authorization code flow with PKCE, `state` and `nonce`. Check the ID token's signature, issuer, audience and expiry.
- Request `openid email`. **Store only `sub`**, Google's fixed account ID. Drop the email as soon as the token is checked; never write it to D1 or the logs.
- On sign-in, the guest's results, streaks and cards move into the account in one transaction, and the nickname is reserved.
- If the Google account already has a Kina player, merge: keep the older player, add the guest's results, keep the better record.
- **Google blocks sign-in inside the browsers built into Instagram and TikTok.** Detect them and show "Open in Chrome" or "Open in Safari", with a one-time link, valid for 10 minutes, that carries the guest's progress across.
- Ask "Are you 16 or older?" before sign-in. Under 16: no account, and progress stays on the phone.

### Public profile
- Shows the character card, nickname, all-time standing, games, wins, wins per game and records.
- **Private until the player shares it**, and can be switched off again. **[DEFAULT]**
- Win rate is public only at 50% or higher; the player always sees their own. **[DEFAULT]**
- Never shows a Google name, photo or email.

### Deleting
"Delete my account" in settings removes the player, their sessions and their cards at once, and takes their name off old results.

## 8. Rankings

- **Periods:** week (Monday to Sunday), month, all time. Kigali time.
- **Kinds:** friends, overall, per game, records.
- **First view:** friends, this week.
- **Friends** are people you have finished a room or a challenge with.

Points **[DEFAULT]**:

| Event | Points |
|---|---|
| Finish a ranked room game | 2 |
| Win against 1, 2, 3 or 4+ people | 10, 14, 17, 20 |
| Each right answer in The Daily | 1 |

- Wins over the same person on the same day count 100%, 50%, 25%, then nothing.
- A player needs 10 ranked games to appear in overall rankings.
- Games against bots never count.
- Far from the top, show "Top 12%", not "4,381st".
- Keep running totals in `rank_totals` and update them in the same transaction as the result. Never add up all results to draw a ranking.

## 9. Data (D1)

| Table | Main columns |
|---|---|
| `players` | id, nickname, nickname_owned, google_sub, character, card_back, locale, theme, is_public, created_at, last_seen, banned |
| `sessions` | token_hash, player_id, expires_at |
| `matches` | id, game, room_id, players, ranked, started_at, ended_at |
| `results` | match_id, player_id, place, score, details |
| `questions` | id, theme, difficulty, text_rw, text_en, options_rw, options_en, answer, source_url, status |
| `daily_sets` | day, theme, question_ids |
| `daily_runs` | player_id, day, answers, score, ms |
| `challenges` | id, from_player, type, ref, locale, created_at |
| `friends` | player_a, player_b, last_played |
| `streaks` | player_a, player_b, days, rest_left, last_day |
| `cards` | player_id, card, earned_at |
| `rank_totals` | period, period_key, game, player_id, points, games, wins |
| `records` | player_id, kind, value, match_id |
| `prompts` | id, kind, text_rw, text_en, status |
| `secret_words` | id, word_rw, word_en, status |
| `reports` | id, by_player, about_player, reason, status |
| `settings` | key, value, updated_by, updated_at |
| `announcements` | id, text_rw, text_en, starts_at, ends_at, on |
| `player_days` | day, player_id, is_new, country, source, device, language, game counts, opened_link, started, finished, shared, brought_friend |
| `daily_totals` | day, game, and the same groups, already counted |
| `saved_views` | id, admin, name, filters |
| `admin_users` | email, name, role |
| `admin_log` | id, admin, action, before, after, at |

- Change the schema only through migrations.
- Unique: `player_days (day, player_id)`, `players.google_sub`, lower-case `players.nickname` where owned, and `daily_runs (player_id, day)`.

## 10. Coming back

- **Duo streak:** both people play on the same day. 2 rest days a week.
- **Kina deck:** 52 cards to collect plus 2 jokers. Finishing The Daily earns a card. **[DEFAULT]** No card is ever sold.
- **Waiting challenges** sit at the top of home.
- **Reminders:** ask only after a player has a streak to lose. At most one a day, never at night.

## 11. Sharing

- **Posters** (1080 x 1920) are drawn on the phone and shared with the phone's own share menu. If that isn't available, save the image and copy the link.
- Copy the link automatically, so it can be pasted into an Instagram link sticker.
- **Link previews** (1200 x 630) are made once per challenge, stored in R2 and served from there. Fall back to a standard image if one fails.
- Keep the top 250 px and bottom 340 px of a poster free of anything important. Instagram covers those areas.
- Every poster has the Kina logo, the link and @princeuncoded.
- Every page has X, TikTok and Instagram, all @princeuncoded. At a live table they sit in the menu.

## 12. Safety, privacy and law

- No chat with strangers. Only fixed reactions.
- Players can report a nickname. The admin can ask for a new name, hide or pause a player.
- Rate-limit joining, sign-in, nickname changes and reports.
- Set a strict Content Security Policy. No third-party trackers.
- **Before public launch**, a Google account ID and play history count as personal data. Register with Rwanda's National Cyber Security Authority and get its authorisation for storing data outside Rwanda. Confirm the exact steps with the NCSA; this file is not legal advice.
- Publish a short privacy page in both languages: what is kept, why, where, and how to delete it.
- Use quiet mode (section 14) during the Kwibuka commemoration every year.

## 13. Quality bar

| What | Target |
|---|---|
| Code for the first screen | Under 200 KB compressed |
| First game, everything included | Under 1 MB; never over 3 MB |
| Playable on a mid-range Android on 4G | Within 3 seconds |
| Move shown on the other phones | Under half a second |
| Smallest supported width | 360 px |
| Computer screens tested | 1280 x 720, 1440 x 900, 1920 x 1080 |
| Admin page with any filter | Within 2 seconds |
| Touch targets | At least 44 x 44 px |
| Text contrast | At least 4.5:1 |

A feature is done when:
1. it matches the phone design and the computer design, in light and dark;
2. it works in Kinyarwanda and English;
3. it survives losing the connection halfway;
4. its rules have tests;
5. it has been played on a real Android phone, a real iPhone and a computer.

**Commands to keep working:** `npm run dev`, `npm test`, `npm run build`, `npm run deploy`, `npm run db:migrate`.

**Costs:** set a Cloudflare budget alert at $10. Check the Rooms' running time often at the start: if it climbs with no one playing, something is stopping rooms from sleeping.

## 14. Admin

Prince runs Kina from here without touching code. Design it for a computer; the overview, switches and reports also work on a phone.

| Page | What it does |
|---|---|
| **Overview** | Players now, players today, games, shares, the last 30 days, a list of what needs attention, and quick switches |
| **Analytics** | Section 15 |
| **Games** | Turn each game on for nobody, testers or everyone. Change players, timers, points, ranked or not, and each game's own options |
| **Content** | Trivia questions, truths and dares, secret words, banned words. Write, translate, check, approve, send back, upload a list, fill the next 7 days |
| **Players** | Search and filter. Handle reports: ask for a new name, hide from rankings, change role, pause, delete all data |
| **Settings** | Sign-in, public profiles, win-rate rule, streak rest days, reminders, a message on every page, quiet mode, team, history |

Rules:
- **Locked twice:** Cloudflare Access on `/admin` and its API, and the Worker checks the Access token itself on every request.
- **Roles:** owner (everything), editor (content only), viewer (analytics only). Check the role on the server.
- **Every change is saved in `admin_log`** with who, when, before and after. "Undo last change" puts the old value back.
- **Ask to confirm** before pausing the whole site, pausing a player for good or deleting data. Deleting asks you to type the nickname.
- **Nobody approves their own question.** The person who wrote it can't be the one who checks it.
- A question can't be approved without a source and both languages. The same goes for truths, dares, secret words and messages. Content shows what is still waiting for a translation.
- **Quiet mode** pauses posters, reminders and messages. Set the dates ahead or switch it on by hand. Games stay open unless the site is paused.
- **Pause the whole site** shows a short message to players. The admin keeps working.
- Turning a game off lets games already running finish.
- Warn on the overview when any of the next 3 days has fewer than 10 approved questions.

## 15. Analytics

**The numbers belong to Kina and are kept for good.** Workers Analytics Engine deletes its data after three months, so it is used only for fine detail such as errors and loading times. Everything on the analytics page comes from D1.

How it is saved:
1. Each player has one row a day in `player_days`. It is updated when they open a link, finish a game or share.
2. A nightly job counts finished days into `daily_totals`, so long periods load fast.
3. Today's numbers are read live from `player_days`.

Filters, which all work together:

| Filter | Options |
|---|---|
| Dates | Today, 7, 30 or 90 days, all time, or any two dates; always compared with the period before |
| Game | One, several or all |
| Country | From the connection, country only. Never a city or exact place |
| Came from | WhatsApp, Instagram, TikTok, X, typed in, other |
| Device | Phone, tablet, computer |
| Players | New, returning, signed in, guest |
| Language | Kinyarwanda, English |

What it shows:

| Number | Meaning |
|---|---|
| Players per day | Different people who started a game |
| Come back | Share who play again the next day, after 7 days and after 30 days |
| From link to friend | Opened a link, started, finished, shared, a friend played |
| New players each player brings | New players who came through someone's link, divided by all players in the period |
| Where players come from | First source of each player |

- **Save this view** stores the filters under a name. Saved views belong to the whole team.
- The filters are also in the page address, so a view can be sent as a link.
- **Download CSV** gives exactly what the filters show, as totals, never as a list of people.
- Links carry a short source tag. When there is none, use the referring site; otherwise count it as "Typed in".
- Never add up "players per day" to get players in a month: the same person would count many times. Count different player IDs over the period.
- Hide any group with fewer than 5 people, so nobody can be picked out.
- Bots, testers and the team are left out by default.
- Never save gender, exact location, IP address or anything typed. When a player deletes their account, remove their ID from `player_days`.

## 16. Phone and computer

These are two designs that share the same rules, data and small components.

| Width | Design |
|---|---|
| Under 700 px | Phone |
| 700 to 1099 px | Tablet: the phone design, centred, at most 560 px wide |
| 1100 px and up | Computer |

- Choose by width, not by device name. If someone resizes the window or turns a tablet, keep the game exactly where it was.
- Load only the design that is needed, so a phone never downloads the computer screens.
- A computer screen fits in one window at 1280 x 720 without scrolling, except lists. Centre the content above 1440 px wide and let the table and boards grow up to 1.25 times.
- Everything works with a mouse, a finger and a keyboard. Keyboard: 1 to 4 to pick an answer, arrows to move between cards or holes, Enter for the gold button, Esc to close.
- Show something on hover, but never hide an action behind it.
- People on phones and computers play at the same table.
- On a computer, "Share" copies the link and offers the poster as a download.

## 17. Two languages

The whole of Kina works in Kinyarwanda and English: every page, game, question, dare, secret word, poster, link preview, message and error.

**Choosing**
- First visit: Kinyarwanda if the device is set to it or the player is in Rwanda; English everywhere else. **[DEFAULT]**
- The switch is always one tap away: the RW/EN button on home and public profiles, the side bar on a computer, and the menu at a table.
- Save the choice in a cookie and in `players.locale`. Never change it again by itself.
- Set the page's `lang` to `rw` or `en`. The address stays the same in both languages, so one link works for everyone.

**In a room**
- **Each player has their own language.** Friends using different ones sit at the same table.
- The Room sends IDs and numbers, never sentences. Each phone writes its own text.
- Switching in the middle of a game changes only the words. The timer, the cards and the turn stay as they are.
- Trivia answers are in the same order in both languages, so a duel between two languages is fair.

**Sharing**
- A poster is in the language of the person who shares it.
- A link preview is in the sender's language, saved in `challenges.locale`. The page behind it opens in the reader's.

**Writing**
- Keep one entry per whole sentence, with named gaps: `"beat_player": "Tsinda {name}"`. Never glue pieces together, because word order and agreement differ between the two.
- Give counts their own singular and plural in both files. Kinyarwanda nouns change at the front: *ikarita*, *amakarita*.
- Use `Intl` for dates and numbers, and check the Kinyarwanda output on real phones. Supply our own day and month names if a browser has none.
- Names of people, places and games are never translated by the code.
- **Nothing goes live untranslated or machine-translated.** The Kinyarwanda in `design/i18n/rw.json` is a first draft. A native speaker checks every line before it is used.

**Tests**
- Both files have the same keys and the same gaps. If not, the build fails.
- Every screen is tested in both languages at 360 px and at 1280 x 720. Kinyarwanda is about 15% longer on average, and some lines are twice as long.

## 18. Open decisions

| # | Question | Default until answered |
|---|---|---|
| 1 | Amagande rules | Nothing: wait for Prince |
| 2 | Igisoro rules, written and approved | Nothing: wait |
| 3 | Player limits | Amagande 2 to 6, truth or dare 3 to 12, impostor 4 to 12 |
| 4 | Impostor gets no word, or a different one | No word |
| 5 | Penalty for skipping a dare | Take the joker |
| 6 | Win rate on public profiles | Shown at 50% or higher |
| 7 | Points for rankings | The table in section 8 |
| 8 | Who writes and checks the trivia questions | Nobody named yet; needed before the first test |
| 9 | First language for a new player | Kinyarwanda in Rwanda or on a phone set to it; English elsewhere |
| 10 | Who checks the Kinyarwanda | Nobody named yet; needed before the first test |
| 11 | Kinyarwanda names for truth or dare and impostor | Keep the English names |
