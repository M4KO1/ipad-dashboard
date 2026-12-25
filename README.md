# ipad-dashboard

A wall dashboard that turns an old iPad (tested target: iPad 2 on iOS 9.3.5) or any phone or tablet into a clock with the weather, Malaysian prayer times and a school and holiday calendar for Sabah.

**Live demo:** https://m4ko1.github.io/ipad-dashboard/

![Dashboard on an iPad, toy theme, Bahasa Melayu](docs/screenshots/ipad-toy-ms.png)

> Screenshots use sample data. The live dashboard loads real data.

## Features

- **Clock**: date, Hijri date and greeting.
- **Weather**: current conditions and today's high and low (Open-Meteo).
- **Sunrise and sunset**: calculated on the device for its location, so they also work offline. JAKIM's Syuruk and Maghrib cover a whole zone and can differ by a few minutes; use the prayer times for prayer and breaking fast.
- **Rain forecast**: when rain is likely in the next 12 hours, for example "Rain 3–5 pm · 80%".
- **Air quality and UV index**: US AQI and the current UV index. At night it shows today's peak UV instead (Open-Meteo Air Quality).
- **MetMalaysia warnings**: active weather warnings for your state and recent earthquakes nearby (api.data.gov.my). Tap the red strip for details.
- **Prayer times**: JAKIM e-Solat times for your zone, with a countdown to the next prayer. Imsak is shown during Ramadan.
- **Automatic location**: weather, prayer zone and place name follow the device's location. If location is unavailable, a fixed location is used. Coordinates are rounded to about 1 km before they are sent to the weather and prayer time services.
- **Calendar**: tap any date to see public holidays, replacement holidays and the Sabah school calendar (KPM, Group B).
- **Two languages**: Bahasa Melayu and English.
- **Three themes**: "Toy" (bright blocks), "Pixel" (pixel blocks) and "Cyber" (dark with neon cyan and yellow).
- **Night mode**: from 22:00 to 06:00 the dashboard is darkened. After a minute without a touch, it changes to a black screen with a small, dim clock that moves every minute. Tap to bring the dashboard back.
- **Burn-in protection**: besides the night clock, the layout shifts by a few pixels every 5 minutes.
- **Works offline**: after one visit with internet, the dashboard opens without it. The clock, calendar and saved prayer times keep working; weather and warnings need internet.
- **Phone layout**: on small screens the cards stack in a single scrolling column.

| Pixel theme, English | Date details |
|---|---|
| ![Pixel theme](docs/screenshots/ipad-pixel-en.png) | ![Date details](docs/screenshots/date-details-en.png) |

| MetMalaysia warnings | Settings |
|---|---|
| ![Warnings](docs/screenshots/alerts-en.png) | ![Settings panel](docs/screenshots/settings-en.png) |

| Cyber theme | Cyber theme on a phone |
|---|---|
| ![Cyber theme](docs/screenshots/ipad-cyber-en.png) | ![Cyber theme on a phone](docs/screenshots/phone-cyber-ms.png) |

| iPad portrait | Android phone |
|---|---|
| ![iPad portrait](docs/screenshots/ipad-toy-en-portrait.png) | ![Phone](docs/screenshots/phone-toy-en.png) |

## Install

### iPad (Safari)
1. Open https://m4ko1.github.io/ipad-dashboard/ in **Safari**.
2. Tap **Share → Add to Home Screen**, then open the dashboard from the new icon.
3. Allow location access, or choose **Fixed** location in Settings.
4. Keep the screen on with **Settings → General → Auto-Lock → Never**.
5. Optional: lock the iPad to the dashboard with **Guided Access**, under *Settings → General → Accessibility*. Triple-click Home to start it.

### Android (Chrome)
1. Open the link in **Chrome** and allow location access.
2. Tap **⋮ → Add to Home screen** (or **Install app**).
3. The screen stays on while the dashboard is open. For a 24/7 display, also turn on **Developer options → Stay awake**.

Open the dashboard once with internet and leave it open for a few seconds. After that it also opens without internet.

## Settings on each device

Tap **⚙ Settings** (bottom left) to change these on the current device only:

| Setting | Options |
|---|---|
| Language | Bahasa Melayu / English |
| Theme | Toy / Pixel / Cyber |
| Location | Automatic (GPS) / Fixed |
| Night clock | On / Off, with a preview |

You can also switch between automatic and fixed location by tapping the place name in the weather card. 📍 means automatic location is in use.

## Configuration (`config.js`)

`config.js` sets the defaults for every device and holds all calendar data. It is the only file you normally edit.

| Key | Purpose |
|---|---|
| `language`, `theme`, `autoLocation` | Defaults for new devices |
| `fixedLocation` | Fallback place name, coordinates and JAKIM prayer zone |
| `clock24h`, `showSeconds`, `weekStartsMonday`, `weekendDays` | Clock and calendar format |
| `rain` | How many hours ahead to look for rain, and the chance (%) from which an hour counts as rainy |
| `alerts` | MetMalaysia weather warnings and earthquake radius and age |
| `dimFrom`, `dimUntil`, `dimStrength` | Night mode |
| `nightClock`, `nightClockAfterSeconds` | Moving clock during night mode, against screen burn-in |
| `keepScreenOn` | Keep Android screens awake |
| `annualHolidays` | Fixed-date public holidays (`MM-DD`), repeated every year |
| `holidays` | Public holidays whose date changes each year (`YYYY-MM-DD`). Add `holiday: false` for a personal event that is not a holiday, or `tentative: true` for a date that is not yet confirmed |
| `substituteHolidays` | A public holiday on a Sunday moves to the next working day |
| `schoolCalendar` | School terms and school holidays |

### Editing on GitHub (works from a phone)
1. Open `config.js` in this repository, tap the pencil icon, make your change and **Commit changes**.
2. Open `dashboard.appcache`, increase the `# version` number and **Commit changes**. Without this step, iPads on iOS 9 keep showing the old version. Android phones detect changes by themselves.
3. Wait a few minutes for GitHub Pages to publish. Devices pick up the new version by themselves, or when the dashboard is reopened.

### Yearly maintenance
- The school calendar and movable holidays (Chinese New Year, Hari Raya, Wesak, Deepavali and others) are filled in **until 31 December 2027**. From 1 January 2028, the school status line asks for an update.
- Entries marked `tentative: true` are not yet confirmed by the Sabah state gazette.
- KPM's extra festive school holidays for 2027 were not announced when this was written.

## Data sources

| Data | Source | Notes |
|---|---|---|
| Weather | [Open-Meteo](https://open-meteo.com/) | Free, no API key. Licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Air quality and UV | [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api) | US AQI bands, which are close to Malaysia's API (IPU) bands. Not an official Department of Environment reading |
| Prayer times, zone lookup | [api.waktusolat.app](https://api.waktusolat.app/) | Community API that mirrors JAKIM e-Solat. Zone lookup by coordinates |
| Weather warnings, earthquakes | [api.data.gov.my](https://developer.data.gov.my/realtime-api/weather) (MetMalaysia) | If the data cannot be loaded, no warning is shown and the rest of the dashboard is unaffected |
| School calendar, holidays | KPM academic calendar and public holiday lists for Sabah | Entered by hand in `config.js` |

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `config.js` | Settings and calendar data |
| `app.js` | Logic: clock, weather, prayer times, calendar, warnings, settings, BM/EN text |
| `style.css` | Layout and the three themes. Phone layout is at the end |
| `assets.js` | Weather icons (generated original drawings) |
| `dashboard.appcache` | Offline copy for Safari on iOS 9 |
| `sw.js` | Offline copy for Android Chrome and other modern browsers. Add new files to the list in both |
| `manifest.webmanifest`, `icons/` | Home-screen icon and full-screen mode on Android |
| `fonts/` | VT323, Lilita One, Chakra Petch and Share Tech Mono (SIL Open Font License 1.1) |
| `serve.py` | Optional local server for testing on the home Wi-Fi |
| `docs/screenshots/` | Images used in this README |

## Browser support

All JavaScript except `sw.js` is plain ES5, and the CSS avoids grid and custom properties, so the dashboard runs on Safari for iOS 9. Keep to that style when editing.

## Local testing

```
python serve.py
```
Then open the printed address on a device on the same Wi-Fi network.

## Credits

- Fonts: [VT323](https://fonts.google.com/specimen/VT323), [Lilita One](https://fonts.google.com/specimen/Lilita+One), [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) and [Share Tech Mono](https://fonts.google.com/specimen/Share+Tech+Mono), SIL Open Font License 1.1 (see `fonts/`).
- Weather icons, textures and the app icon are original drawings made for this dashboard.
