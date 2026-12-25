/* =====================================================================
   DASHBOARD SETTINGS - this is the only file you normally need to edit.

   After editing, bump the version number in dashboard.appcache so that
   iPads with an offline copy download the new version.

   Plain ES5 only (no arrow functions, no let/const): the dashboard must
   keep working on Safari for iOS 9.
   ===================================================================== */
var CONFIG = {
  // Defaults for new devices. Each device can change these from the
  // Settings panel (gear button, bottom left); that choice is saved on
  // the device itself.
  language: "ms",            // "ms" = Bahasa Melayu, "en" = English
  theme: "toy",              // "toy", "pixel" or "cyber"
  autoLocation: true,        // true = follow the device location (GPS)

  // Fixed location, also used when the device location is unavailable.
  // Get coordinates from Google Maps: long-press the map; the first
  // number is latitude, the second longitude.
  fixedLocation: {
    name: "Lahad Datu, Sabah",
    lat: 5.0300,
    lon: 118.3300,
    // JAKIM e-Solat zone. SBH03 = Lahad Datu, Silabukan, Kunak, Sahabat,
    // Semporna, Tungku.
    prayerZone: "SBH03",
    prayerZoneName: "Lahad Datu"
  },

  clock24h: true,
  showSeconds: true,
  weekStartsMonday: false,     // false = weeks start on Sunday
  weekendDays: [0, 6],         // Sabah: Saturday & Sunday (0 = Sunday, 6 = Saturday)
  weatherRefreshMinutes: 30,

  // Rain line in the weather card: how far ahead to look, and the chance
  // (in %) from which an hour counts as rainy.
  rain: { hours: 12, minChance: 50 },

  // Official MetMalaysia warnings (via api.data.gov.my).
  alerts: {
    weather: true,             // weather warnings that mention your state
    earthquake: true,          // recent earthquakes near you
    earthquakeRadiusKm: 500,
    earthquakeDays: 3
  },

  eventsShown: 4,              // upcoming events listed under the clock
  returnToTodaySeconds: 60,    // calendar jumps back to today after a tap

  // Night mode between these hours (0-23).
  dimFrom: 22,
  dimUntil: 6,
  dimStrength: 0.55,           // how much the dashboard is darkened: 0 = off, 0.8 = very dark

  // Night clock: during night mode, a black screen with a small moving clock
  // after this many seconds without a touch. Protects against screen burn-in.
  // Each device can switch it off in Settings.
  nightClock: true,
  nightClockAfterSeconds: 60,

  keepScreenOn: true,          // Android/Chrome. iPad: Settings > General > Auto-Lock > Never

  // A public holiday on a Sunday moves to the next working day.
  substituteHolidays: true,

  /* -------------------------------------------------------------------
     HOLIDAYS AND EVENTS
     Every entry below is treated as a PUBLIC HOLIDAY (red in the calendar).
     For a personal event that is not a holiday add  holiday: false
       { date: "2027-04-02", ms: "Hari jadi Adik", en: "Sister's birthday", holiday: false },
     tentative: true  = date not yet confirmed by the Sabah state gazette.
     ------------------------------------------------------------------- */

  // Fixed-date holidays, repeated every year: "MM-DD"
  annualHolidays: [
    { date: "01-01", ms: "Tahun Baru", en: "New Year's Day" },
    { date: "05-01", ms: "Hari Pekerja", en: "Labour Day" },
    { date: "05-30", ms: "Pesta Kaamatan (Sabah)", en: "Kaamatan Festival (Sabah)" },
    { date: "05-31", ms: "Pesta Kaamatan (Sabah)", en: "Kaamatan Festival (Sabah)" },
    { date: "08-31", ms: "Hari Kebangsaan", en: "National Day" },
    { date: "09-16", ms: "Hari Malaysia", en: "Malaysia Day" },
    { date: "12-24", ms: "Malam Krismas (Sabah)", en: "Christmas Eve (Sabah)" },
    { date: "12-25", ms: "Hari Krismas", en: "Christmas Day" }
  ],

  // Holidays whose date changes every year: "YYYY-MM-DD".
  // Add next year's dates once they are announced.
  holidays: [
    { date: "2027-02-06", ms: "Tahun Baru Cina", en: "Chinese New Year" },
    { date: "2027-02-07", ms: "Tahun Baru Cina (Hari 2)", en: "Chinese New Year (Day 2)" },
    { date: "2027-03-10", ms: "Hari Raya Aidilfitri", en: "Hari Raya Aidilfitri" },
    { date: "2027-03-11", ms: "Hari Raya Aidilfitri (Hari 2)", en: "Hari Raya Aidilfitri (Day 2)" },
    { date: "2027-03-26", ms: "Good Friday (Sabah)", en: "Good Friday (Sabah)" },
    { date: "2027-03-30", ms: "Hari Jadi TYT Sabah", en: "Sabah Governor's Birthday", tentative: true },
    { date: "2027-05-17", ms: "Hari Raya Aidiladha", en: "Hari Raya Aidiladha", tentative: true },
    { date: "2027-05-20", ms: "Hari Wesak", en: "Wesak Day", tentative: true },
    { date: "2027-06-06", ms: "Awal Muharram", en: "Awal Muharram", tentative: true },
    { date: "2027-06-07", ms: "Hari Keputeraan YDP Agong", en: "King's Birthday" },   // first Monday of June
    { date: "2027-08-15", ms: "Maulidur Rasul", en: "Prophet Muhammad's Birthday", tentative: true },
    { date: "2027-10-28", ms: "Deepavali", en: "Deepavali", tentative: true }
  ],

  /* -------------------------------------------------------------------
     SCHOOL CALENDAR - Ministry of Education (KPM), Group B (includes Sabah).
     type "school" = school days, "holiday" = school holidays.
     Source: KPM academic calendars 2026 & 2027 as reported by Bernama,
     the Sabah state education office and calendar portals.
     Please confirm with your school.
     ------------------------------------------------------------------- */
  schoolCalendar: [
    // Officially 5-31 Dec; extended to 3 Jan because 1-3 Jan has no school
    // (Friday public holiday, then the weekend).
    { start: "2026-12-05", end: "2027-01-03", type: "holiday", ms: "Cuti Akhir Persekolahan 2026", en: "2026 Year-End Holidays" },
    { start: "2027-01-04", end: "2027-03-05", type: "school",  ms: "Penggal 1", en: "Term 1" },
    { start: "2027-03-06", end: "2027-03-14", type: "holiday", ms: "Cuti Penggal 1", en: "Term 1 Break" },
    { start: "2027-03-15", end: "2027-05-21", type: "school",  ms: "Penggal 1", en: "Term 1" },
    { start: "2027-05-22", end: "2027-06-06", type: "holiday", ms: "Cuti Pertengahan Tahun", en: "Mid-Year Holidays" },
    { start: "2027-06-07", end: "2027-08-27", type: "school",  ms: "Penggal 2", en: "Term 2" },
    { start: "2027-08-28", end: "2027-09-05", type: "holiday", ms: "Cuti Penggal 2", en: "Term 2 Break" },
    { start: "2027-09-06", end: "2027-12-03", type: "school",  ms: "Penggal 2", en: "Term 2" },
    { start: "2027-12-04", end: "2027-12-31", type: "holiday", ms: "Cuti Akhir Persekolahan 2027", en: "2027 Year-End Holidays" }
  ]
};
