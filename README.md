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
