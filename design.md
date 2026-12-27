# Design

The look of Kina, in exact values. To see it all, open `design/index.html`.

## 1. Rules

1. **One main colour, one accent.** Blue is Kina. Gold means "act here" or "winning". Nothing else is coloured, apart from skin tones on the character cards.
2. **One gold button per screen.** It says exactly what happens: "Beat Kevin", never "Continue".
3. **White first, dark as an option.** Every screen exists in both.
4. **Nothing extra.** If a screen works without an element, remove it.
5. **Players and cards are the decoration.** No stock pictures, no random shapes.
6. No emojis in the interface.

## 2. Colours

### Brand

| Name | Value | Use |
|---|---|---|
| Blue | `#2A4BFF` | Main colour, hearts and diamonds |
| Blue light | `#5B78FF` | Start of blue gradients |
| Blue deep | `#1226A8` | End of blue gradients, table edge |
| Blue soft | `#7C93FF` | Small details on blue |
| Ink | `#0A1033` | Text on white and on gold, spades and clubs |
| Gold | `#E9B949` | Accent on blue and dark |
| Gold on white | `#E3A62F` | Logo arrow on white only |
| Gold pale | `#FFE09A` | Large numbers on blue |

### Themes

| Token | Light | Dark |
|---|---|---|
| `bg` | `#FFFFFF` | `#080C22` |
| `surface` | `#F5F6FB` | `#141A3A` |
| `tint` | `#EEF1FF` | `#1A2352` |
| `line` | `rgba(20,22,60,.09)` | `rgba(255,255,255,.11)` |
| `text` | `#0A1033` | `#FFFFFF` |
| `muted` | `#5B5E78` | `#B4B7D0` |
| `accent-text` | `#2A4BFF` | `#93A6FF` |

### Gradients

```css
--hero: linear-gradient(135deg, #5B78FF 0%, #2A4BFF 45%, #1226A8 100%);
--gold-button: linear-gradient(180deg, #FFE7A3 0%, #EDBE52 45%, #C98F2B 100%);
--win: radial-gradient(circle at 50% 38%, #5B78FF, #2A4BFF 42%, #1226A8);
```

- Gold text goes on blue, ink or dark only. On white it is too faint to read.
- Never show right and wrong by colour alone. Add a tick or a cross.

The theme follows the phone at first. A switch in the menu overrides it, and the choice is remembered.

## 3. Logo

- **The idea:** a play triangle and an arrow make the K. "Kina" means "play".
- **Word:** K mark plus INA, drawn by hand to match. The A has no crossbar. Never type it in a font.
- **Mark alone:** app icon, card back, profile picture. Everywhere else, use the word.

| Background | Triangle | Arrow | INA |
|---|---|---|---|
| Blue or dark | White | `#E9B949` | White |
| White | `#2A4BFF` | `#E3A62F` | `#2A4BFF` |

- Clear space on every side: a quarter of the logo's height.
- Smallest size: the word 16 px high, the mark 20 px wide.
- Don't recolour, outline, tilt, stretch or put it on a photo.

Files: `assets/logo-on-blue.svg`, `logo-on-white.svg`, `mark-on-blue.svg`, `mark-on-white.svg`.

## 4. Type

| Role | Font | Size and weight |
|---|---|---|
| Big moments ("You won!") | Unbounded | 46 px, 900 |
| Screen title | Unbounded | 24 to 30 px, 900 |
| Section title | Unbounded | 18 px, 800 |
| Button | Unbounded | 16 px, 800 |
| Body | Figtree | 16 to 17 px, 600 to 700 |
| Small | Figtree | 13 to 14 px, 600 to 700 |

- Unbounded letter spacing: `-0.04em`.
- Nothing under 13 px.
- Kinyarwanda is about 15% longer on average. Every button, badge and title must fit in both languages: one line for buttons and badges, two for titles, four for a trivia question. Shorten the words before shrinking the text.
- Host both fonts with the app, Latin letters only, 5 files at most.

## 5. Space and shape

- Side margin: 20 px. Gaps: 4, 8, 12, 16, 20, 28 px.
- Phone design size: 390 x 844. Must also work from 360 px wide.
- Computer design size: 1440 x 900. Must also fit 1280 x 720. See section 9.

| Element | Corner |
|---|---|
| Large panels | 34 px |
| Tiles and lists | 22 to 26 px |
| Buttons | 20 px |
| Small square buttons | 16 px |
| Cards | 9.2% of the card's width |

## 6. Components

| Component | Details |
|---|---|
| **Main button** | Gold gradient, ink text, 58 px high, thin light line at the top, darker 4 px edge at the bottom. Pressed: moves down 3 px and the edge disappears |
| **Second button** | `tint` background, `accent-text` text, same height |
| **Text button** | Plain bold text, 44 px touch area |
| **Hero panel** | `--hero`, white text, one card or number breaking its edge |
| **Tile** | `surface`, 1 px `line`, blue picture area on top |
| **Selected** | 3 px gold outline plus a gold tick |
| **Avatar** | Circle with the first letter, or the character card. Gold ring = their turn |
| **Glass** | Only on blue. White at 10 to 34%, 16 px blur, light top line |
| **Tab bar** (phone) | Home, Rankings, Play, Deck, Profile. Play is raised and blue |
| **Side bar** (computer) | Home, Play, Rankings, Deck, Profile, with socials at the bottom. 248 px wide |
| **Game bar** (computer) | Back, logo, name of the game, menu. Replaces the side bar during a game |
| **Language button** (phone) | Globe and RW or EN; 40 px high. On home and public profiles |
| **Language switch** | Kinyarwanda and English side by side, the chosen one in blue. In the table menu, the side bar and public profiles on a computer |
| **Social line** | X, TikTok, Instagram, @princeuncoded; 13 px, `muted` |

Each component needs these states: normal, pressed, focused by keyboard, disabled, loading.

## 7. Cards

- Ratio 5:7. Two styles only: ink on white for spades and clubs, white on blue for hearts and diamonds.
- The rank and suit sit top left and must be readable when only that corner shows.

| Rank | Spades | Hearts | Clubs | Diamonds |
|---|---|---|---|---|
| Ace | Hills at night | Hills at night | Hills at night | Hills at night |
| Jack | Cap and blue hoodie | Basketball player | Moto rider | Cap and white hoodie |
| Queen | Afro | White headwrap | Blue headwrap | Braids with gold beads |
| King | Intore, blue headband | Intore, white mane | Intore, white band | Intore, white band |

- **Jokers:** a joker in a three-point cap with gold bells, with a wide grin, a small gold diamond on his cheek and a two-colour suit. One on blue, one on white. He is also the mascot, for stickers, reactions and loading.
- **Back:** white border, blue imigongo diamonds, a dark gold-edged panel, and the K mark upright and upside down. It must look identical when turned round, or players can mark cards.

Files: `assets/cards/<rank><suit>.webp`, for example `qs.webp`; also `joker.webp`, `joker2.webp`, `back.webp`.

## 8. Screens

In play order. Every screen has a phone design and a computer design, in light and dark. The two full-blue ones look the same in both modes.

| Screen | Main button | Goes to |
|---|---|---|
| Home | Beat Kevin | Trivia |
| Pick a game | Open a room | Lobby |
| Lobby | Start game | The game |
| Amagande table | Play the jack | Next turn |
| You won (blue) | Share Eric's poster | Share menu |
| Trivia question | Lock it in | Next question |
| Trivia result (blue) | Challenge a friend | Share menu |
| Truth or dare | Truth, or Dare | Prompt card |
| Dare | Done | Bottle |
| Impostor, your word | Hide my word | Clues, then the vote |
| Impostor, the vote | Vote for Eric | Result |
| Igisoro | Sow 4 seeds | Aline's turn |
| Rankings | Challenge Kevin | Challenge |
| Deck | Win today's card | Trivia |
| Profile | Share my profile | Share menu |
| Public profile | Challenge Prince | Challenge |
| Save progress | Continue with Google | Google |
| Table menu | Back to the game | Table |

**Not drawn yet:** first visit and nickname, truth prompt, impostor's own screen, impostor clues, igisoro result, settings, connection lost, empty states, "Open in Chrome", privacy page. Each needs a phone and a computer version.

## 9. Computer screens

The computer version is designed for the space. It never shows the phone screen in the middle.

| Screen | What changes on a computer |
|---|---|
| Home | Challenge, this week's ranking and all five games are visible at once |
| Pick a game | Games on the left, the chosen game explained on the right |
| Lobby | QR code on the left, seats filling up on the right |
| Amagande table | A wide oval table, larger cards, your hand at the bottom, the gold button at the right |
| Trivia | Answers in two columns with number keys, and your progress against your friend at the side |
| Truth or dare | The circle on the left, the result and buttons on the right |
| Igisoro | A wide board with holes 116 px across |
| Rankings | Podium and full table side by side, with games and win rate |
| Deck | All 52 cards at once, one row for each suit |
| Profile, sign-in | Two halves: the card on blue, the details beside it |
| Table menu | A panel in the top right corner, not a sheet from the bottom |

- Content width: at most 1120 px beside the side bar, 1200 px in a game.
- Main buttons are 62 to 72 px high and at most 640 px wide. Never full window width, except inside a panel.
- Titles 28 to 92 px; body 16 to 22 px.
- Hover: tiles lift 3 px, cards in hand rise 12 px. Focus: 3 px gold outline.

## 10. Admin

Same colours and type, calmer: no rays, no characters, no gradients except the gold button.

- Side bar 232 px: Overview, Analytics, Games, Content, Players, Settings. A gold number shows what is waiting.
- One gold button per page, for the step that finishes the work: Save changes, Approve, Save this view.
- Filters sit in one row above the charts and apply to everything below.
- Settings are switches, steppers and choices. Avoid free typing.
- Status is a word with an icon: Live, To check, Draft. Never colour alone.
- Charts: one blue for the data, a grey dashed line for the period before, thin grid, the latest value written at the end. In dark mode use `#93A6FF`. Never two scales on one chart.
- Every chart shows exact values on hover and has a table view.
- Large numbers are in Figtree 800, so digits line up.

## 11. Movement

| Moment | What happens | Time |
|---|---|---|
| Logo | The triangle slides in, meets the arrow, the K is made | 600 ms |
| Deal | Cards fly from the deck in a slight curve, one by one | 80 ms apart |
| Play a card | Lifts, turns, lands with a small bounce | 280 ms |
| Turn change | The gold ring moves to the next player | 200 ms |
| "One card!" | Badge pops, phone vibrates once | 300 ms |
| Bottle | Fast, then slows down for a long time | 3 to 4 s |
| Igisoro | Seeds drop one hole at a time | 140 ms each |
| Win | Rays turn slowly, confetti once | 1.5 s |

- Animate only `transform` and `opacity`.
- Movement never delays the player's next move.
- With "reduce motion" on, show the end state straight away.

## 12. Posts

| Post | Size | Background |
|---|---|---|
| Beat my score | 1080 x 1920 | Blue |
| The loser | 1080 x 1920 | White |
| The win | 1080 x 1920 | Blue with confetti |
| No. 1 this week | 1080 x 1920 | Dark |
| My profile | 1080 x 1920 | Blue |
| Link previews | 1200 x 630 | Blue |

- One message and one number, readable in a second.
- Leave the top 250 px and bottom 340 px clear.
- The trivia post shows how many were right, never the answers.
- "The loser" shows the real number of cards left in hand.

## 13. Words

- Short, spoken, friendly. Tease; never insult.
- Use people's names: "Beat Kevin", "Aline's dare".
- Buttons start with a verb.
- Never guess someone's gender. "Done", not "She did it".
- Show one language at a time, never both on one line.
- Write Kinyarwanda as people say it, not word for word from English. A native speaker checks every line; no machine translation goes live.
