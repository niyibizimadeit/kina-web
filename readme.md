# Kina

"Kina" means "play" in Kinyarwanda. Kina is a website, kina.rw, where friends play the games Rwandans grew up with, each on their own phone.

## Vision

Kina brings the games Rwandans grew up with to every phone, so friends can play together wherever they are. It becomes the place Rwandans at home and abroad open every day to play, compete and stay close.

## Problem

The games we grew up with need everyone in one place with a deck or a board, so once friends move, work or live abroad, they stop playing together. What our phones offer instead is mostly made for scrolling alone, or made elsewhere with nothing of ours in it.

## Who it is for

Gen Z in Rwanda and the diaspora, girls and boys, in Kinyarwanda and English.

## The five games

In the order we build and release them:

| Order | Game | Players | How it works |
|---|---|---|---|
| 1 | Trivia | Alone or against a friend | 10 questions a day, the same for everyone |
| 2 | Truth or dare | Room | A bottle spins live on every screen |
| 3 | Amagande | Room | Card game with a 54-card Kina deck |
| 4 | Impostor | Room | A secret word; one player doesn't have it |
| 5 | Igisoro | 2 players | The full board: 4 rows, 8 holes, 64 seeds |

**We start with trivia and truth or dare.** Trivia works for one person and spreads by link. Truth or dare brings groups in and proves the live rooms, and neither needs rules to be agreed first. Amagande joins before Kina opens to everyone, because it is the game people will come for. Impostor and igisoro follow, each switched on from the admin.

## How it spreads

1. Someone finishes a game and gets a poster with their result.
2. They post it with a link such as `kina.rw/aline`.
3. A friend taps the link and is playing within seconds. No download, no sign-up.
4. The friend gets a poster too, and sends one back.

Trivia feeds this loop during the day. Rooms feed it in the evening.

## Principles

1. **Play first.** Nobody is asked to sign in before their first game.
2. **Everyone on their own phone or computer.** Friends join a room by link, QR code or 4-digit code, near or far.
3. **The server decides.** Phones show the game; they never decide it.
4. **Every solo game leaves something for a friend.**
5. **Two languages, equally.** Everything works in Kinyarwanda and English. Each player picks their own, even at the same table.
6. **Two designs, not one stretched.** Phones and computers each get screens made for them.
7. **Run it without code.** Games, questions, limits and messages are changed in the admin.
8. **No money, no betting, no chat with strangers.** Gender is never asked or shown.

## Stack

One TypeScript codebase, all on Cloudflare.

| Part | Tool |
|---|---|
| Screens | React + Vite, installable from the browser (PWA) |
| Styling | Tailwind with the Kina tokens |
| Movement | CSS and Motion; cards and boards in SVG or WebP |
| Server | Cloudflare Workers + Hono |
| Live rooms | Durable Objects with WebSocket hibernation |
| Database | D1 (SQL) with Drizzle |
| Analytics | Saved in D1 for good; fine detail in Workers Analytics Engine |
| Admin | `/admin`, in the same app, locked with Cloudflare Access |
| Images | R2 |
| Sign-in | Google, directly |
| Tests | Vitest and Playwright |

**Budget:** at most $20 a month for hosting. The first test should fit the free plan. After that, the Workers paid plan starts at $5 a month. There is no AI in the product for now.

## Folder layout

```
kina/
  readme.md            this file
  instructions.md      how to build it: rules, data, rooms, games
  design.md            colours, type, components, screens, motion
  todo.md              the work, in order
  design/
    index.html         every design in one page; open it in a browser
    assets/            cards, logo files
    i18n/              first drafts of rw.json and en.json, to copy into src/i18n
  index.html           the app's own entry file (created by Vite)
  src/
    mobile/            phone and tablet screens
    desktop/           computer screens
    admin/             the admin
    ui/                shared components: buttons, cards, avatars
    games/             one folder per game: rules and tests
    i18n/              rw.json, en.json
  worker/
    index.ts           routes
    room.ts            the Room Durable Object
    db/                schema
  migrations/          D1 migrations, applied with npm run db:migrate
  cloudflare.config.ts  the Worker, its assets and bindings (cf CLI)
```

The design page is named `index.html`, and so is Vite's app entry. Keep the design page in `design/` so the two never overwrite each other.

## Run it

These commands work once phase 1 in `todo.md` is done.

```
npm install
npm run dev        # app and server together, on your machine
npm test           # game rules and rooms
npm run deploy     # to Cloudflare
```

## Read in this order

1. `readme.md`: what and why
2. `design/index.html`: what it looks like
3. `design.md`: the exact values behind it
4. `instructions.md`: how to build it
5. `todo.md`: what to do next

## Owner

Prince, @princeuncoded on X, TikTok and Instagram.
