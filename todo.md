# To do

Work from top to bottom. A phase is finished only when its check passes. **[YOU]** marks a step only Prince can do.

**Starting games: trivia, then truth or dare.** Amagande joins before Kina opens to everyone. Impostor and igisoro follow.

## Phase 0: Ready to build

- [x] Name, logo and colours
- [x] Card deck and card back
- [x] Phone screens in light and dark
- [x] Computer screens in light and dark
- [x] Admin screens in light and dark
- [x] Shareable posts
- [x] Every player screen and post in Kinyarwanda, as a draft
- [ ] **[YOU]** Correct the Kinyarwanda in `design/i18n/rw.json`, or name someone who will
- [ ] **[YOU]** Register kina.rw
- [ ] **[YOU]** Check with your registrar that princeuncoded.rw is paid for and active
- [ ] **[YOU]** Create a Cloudflare account with two-step login
- [ ] **[YOU]** Create a private GitHub repo called `kina` and add these files, with the design page inside `design/`
- [ ] **[YOU]** Send screen corrections
- [ ] **[YOU]** Name who writes the trivia questions and who checks them

**Check:** the repo opens, and `design/index.html` shows every design.

## Phase 1: Foundation

- [ ] React + Vite + TypeScript with the Cloudflare Vite plugin and Hono
- [ ] Tailwind with every token from `design.md`; light, dark and the switch
- [ ] Unbounded and Figtree hosted with the app
- [ ] Phone and computer layouts, switching at the widths in `instructions.md` section 16
- [ ] Logo, cards and icons as components
- [ ] Shared components from `design.md` section 6, on one test page
- [ ] `rw.json` and `en.json` from `design/i18n`, the language switch, and the first-visit rule (`instructions.md` section 17)
- [ ] A test that fails when the two files don't match, and screenshots of every screen in both languages
- [ ] D1 schema and first migration, including `settings` and `player_days`
- [ ] Vitest and Playwright set up; tests run on every push
- [ ] First deploy to a free `workers.dev` address

**Check:** the test page matches the design on a real phone and on a computer, in light and dark. A push deploys itself.

## Phase 2: Trivia

- [ ] Guest player and session
- [ ] Write 150 questions in both languages with sources, each checked by a second person
- [ ] Daily set, timer, answers checked on the server
- [ ] Question, result and home screens, phone and computer
- [ ] Keyboard control on a computer
- [ ] Nickname after the first game, with the banned-word list
- [ ] Challenge link and ghost duel
- [ ] "Beat my score" poster, made on the player's device
- [ ] Link preview images
- [ ] Detect the Instagram and TikTok browsers

**Check:** a phone and a computer finish the full loop: play, share, open the link, play against the ghost, share back. The answers can't be found in the browser before locking in.

## Phase 3: Rooms and truth or dare

- [ ] Room Durable Object: join, leave, reconnect, host powers, sleep
- [ ] Lobby with link, QR code and 4-digit code; limits on wrong codes
- [ ] Game interface from `instructions.md` section 5
- [ ] Fixed reactions
- [ ] Each player keeps their own language at the same table
- [ ] Bottle spin, the same on every screen
- [ ] 100 truths and 100 dares in both languages, each checked by a person
- [ ] Draw the missing screens: truth prompt, connection lost, first visit

**Check:** 6 people in one room, at least 2 on computers, 2 outside Rwanda and 2 playing in the other language. Turn one off halfway: it returns to the same game. After 10 minutes with nobody playing, the room is asleep and costs nothing.

## Phase 4: Admin and analytics

- [ ] Lock `/admin` with Cloudflare Access, and check roles on the server
- [ ] Settings table read by the whole app; history and undo
- [ ] Games: on for nobody, testers or everyone, with players, timers and points
- [ ] Content: write, translate, check, approve, upload a list, plan the next 7 days
- [ ] Players: search, reports, new name, hide, pause, roles, delete
- [ ] Settings: message on every page, quiet mode, pause the site, team
- [ ] Save `player_days` as people play, and count `daily_totals` every night
- [ ] Analytics: all filters, comparison, saved views, CSV
- [ ] Overview, on a computer and on a phone
- [ ] Hover values and a table view for every chart

**Check:** Prince turns a game off, changes a timer, approves a question and saves a filtered view, without help and without a developer. Numbers for one test day match a count done by hand.

## Phase 5: First test with friends

- [ ] Connect a test address (play.princeuncoded.rw, once that domain is active)
- [ ] **[YOU]** Invite 20 to 30 friends, in Rwanda and abroad, girls and boys, on phones and computers
- [ ] Watch 5 of them play without helping them
- [ ] Fix the top 5 problems

**Check:** at least 3 in 10 come back the next day, and every 10 players bring at least 5 new ones. If not, fix trivia and truth or dare before building more games. (Starting targets; adjust once there are real numbers.)

## Phase 6: Amagande

- [ ] **[YOU]** Agree on the rules
- [ ] Write the rules down, one line each, with an example
- [ ] Code and test each rule
- [ ] Table, hand, draw, play, "One card!", phone and computer
- [ ] House-rule switches in the lobby
- [ ] Bots, for missing players and for practice
- [ ] Win screen, loser poster, rematch

**Check:** 10 full games with friends who know the game, and no argument about a rule.

## Phase 7: Players and rankings

- [ ] **[YOU]** Create a Google Cloud project and the sign-in keys, then add them with `wrangler secret put`
- [ ] Sign in with Google, storing only the account ID
- [ ] Move guest progress into the account
- [ ] "Open in Chrome" or "Open in Safari" with the one-time link
- [ ] Age question, and account deletion
- [ ] Rankings: week, month, all time; friends, overall, per game, records
- [ ] Profile, public profile, profile poster
- [ ] Deck collection and duo streak
- [ ] Reminders

**Check:** a guest with a 3-day streak taps a link inside Instagram, signs in through Chrome, and keeps everything. The same account opens on a computer with the same progress.

## Phase 8: Impostor and igisoro

- [ ] Impostor: word lists in both languages, secret word, clues, vote, result
- [ ] **[YOU]** Approve the written igisoro rules
- [ ] Igisoro: rules, tests, board, preview, bot, tutorial, watching
- [ ] Both set to "Testers" in the admin until they are ready

**Check:** the impostor's identity never reaches another screen. An experienced igisoro player finds no wrong move.

## Phase 9: Before opening to everyone

- [ ] **[YOU]** Registration with the National Cyber Security Authority, and permission to store data outside Rwanda. Start this early: approval time is unknown
- [ ] Privacy page and terms in both languages
- [ ] Trademark check on the name and logo
- [ ] Load test: 2,000 rooms at once
- [ ] **[YOU]** Move to the Cloudflare paid plan, with a budget alert at $10
- [ ] Daily backup of D1, and one practice restore
- [ ] Connect kina.rw
- [ ] Try it on a cheap Android with slow data, and on an old laptop
- [ ] **[YOU]** Brief the friends who will act as hosts

**Check:** a stranger opens a link and is playing within 10 seconds, on a cheap phone and on a computer, with nobody explaining anything.

## Phase 10: Open to everyone

- [ ] Open with trivia, truth or dare and amagande
- [ ] Switch on impostor once the first three run smoothly
- [ ] Switch on igisoro after impostor
- [ ] First weekly winners' posters
- [ ] Read the numbers every day; fix the biggest drop-off first
- [ ] Set the quiet-mode dates for the commemoration period

**Check:** the target is 100,000 players a month. 10,000 to 30,000 is still a good result.

## Later

- [ ] Neighbourhood rankings
- [ ] Replays of the winning move
- [ ] Questions sent in by players
- [ ] Monthly card sets
- [ ] More card games, chess, pool
