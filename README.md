# VibeSpot ✨ (prototype)

Evening-only (19:00–00:00), location-based virtual-venue dating app. Mobile-first, Hebrew/English with RTL.

## Run

```bash
npm install     # first time only
npm run dev     # opens http://localhost:5173
```

Tip: in Chrome DevTools, toggle the device toolbar (Ctrl+Shift+M) for a phone-sized view.

## Demo controls

- **Demo: Auto / Live / Off** (status bar) cycles between the real clock, forced-active and forced-off-hours.
- **עברית / English** switches language and RTL/LTR direction.

## Structure

```
src/
  components/      shared UI (Logo, StatusBar, BottomNav, BottomSheet, Avatar, Chip)
  data/            mock spots, profiles, venues, chat seeds
  features/
    discover/      map, spot detail + virtual check-in, filters, profile cards/sheet, off-hours lock
    chat/          conversation list, thread, perk suggestions in chat
    perks/         partner venues, mock Bit payment flow, Perk Pass + QR mock
  hooks/           useEveningStatus (evening window + demo override)
  i18n/            strings (en/he) + provider (t(), l(), dir)
  state/           AppContext (tab, chats, mock replies, passes, check-in)
  utils/           filtering, formatting, ids
```

## Assets

Video-date backgrounds in `public/scenes/` are photos from [Unsplash](https://unsplash.com) (Unsplash License — free to use).
Each scene has two shots: `*-a.jpg` (remote participant) and `*-b.jpg` (self view).

Change the evening start hour in `src/hooks/useEveningStatus.ts` (`ACTIVE_START_HOUR`).

- `public/hero.jpg` (Tel Aviv skyline at night, welcome screen): Unsplash photo-1544971587-b842c27f8e14, Unsplash License.
- `public/images/hotspots/*.jpg` (Date Perks cards): Unsplash photo-1770021601385-af0bf0136762, photo-1528605248644-14dd04022da1, photo-1662950267280-0cdf5f7139b4, photo-1517457373958-b7bdd4587205, Unsplash License.
- `public/profiles/{tamar,omer,ori,yael,yonatan,shira,alon,lia,ron}.jpg` (profile portraits): Unsplash photo-1544005313-94ddf0286df2, photo-1506794778202-cad84cf45f1d, photo-1539571696357-5a69c17a67c6, photo-1438761681033-6461ffad8d80, photo-1492562080023-ab3db95bfbce, photo-1529626455594-4ff0802cfb7e, photo-1500648767791-00dcc994a43e, photo-1494790108377-be9c29b29330, photo-1507003211169-0a1dd7228f2d, Unsplash License.
- `public/video/*.jpg` and `public/profiles/{noa,maya,shir,talia,danielle,roy}.jpg` (live video date portraits + matching avatars): Unsplash photo-1520813792240-56fc4a3765a7, photo-1488426862026-3ee34a7d66df, photo-1509967419530-da38b4704bc6, photo-1531746020798-e6953c6e8e04, photo-1524504388940-b1c1722653e1, photo-1522556189639-b150ed9c4330 (plus the portraits listed above), Unsplash License.
