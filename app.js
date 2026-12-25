/* =====================================================================
   Dashboard logic. Settings and holiday data live in config.js.
   Plain ES5 only: this must run on Safari for iOS 9 (iPad 2).
   ===================================================================== */

/* =====================================================================
   OFFLINE COPY (AppCache, used by Safari on iOS 9)
   ===================================================================== */
if (window.applicationCache) {
  window.applicationCache.addEventListener("updateready", function () {
    try { window.applicationCache.swapCache(); } catch (e) {}
    window.location.reload();
  }, false);
  setInterval(function () {
    try { window.applicationCache.update(); } catch (e) {}
  }, 6 * 60 * 60 * 1000);
}

/* Offline copy for Android Chrome and other modern browsers (sw.js).
   This runs before anything else, so that a phone holding a broken copy can
   still receive the corrected one. */
var lastUpdateCheck = 0;
function checkForUpdate() {
  if (!navigator.serviceWorker) return;
  lastUpdateCheck = new Date().getTime();
  navigator.serviceWorker.ready.then(function (reg) {
    if (reg.active) reg.active.postMessage("check-for-update");
  });
}
function reloadForUpdate() {
  var panel = document.getElementById("settings"), now = new Date().getTime(), last = 0;
  try { last = +sessionStorage.getItem("updateReload") || 0; } catch (e) {}
  // Not while Settings is open, and never more than once a minute
  if ((panel && panel.style.display === "block") || now - last < 60 * 1000) {
    setTimeout(reloadForUpdate, 20 * 1000);
    return;
  }
  try { sessionStorage.setItem("updateReload", String(now)); } catch (e) {}
  window.location.reload();
}
if (navigator.serviceWorker) {
  navigator.serviceWorker.addEventListener("message", function (e) {
    if (e.data === "updated") reloadForUpdate();
  });
  navigator.serviceWorker.register("sw.js").then(checkForUpdate, function () {});
  setInterval(checkForUpdate, 6 * 60 * 60 * 1000);
}

// A typo in config.js would otherwise leave a blank page. Say what is wrong
// and reload every 5 minutes, so wall displays recover once it is fixed.
if (typeof CONFIG === "undefined") {
  document.body.innerHTML = "<div style='padding:40px;font-size:24px;line-height:1.5'><b>config.js</b><br>" +
    "Ada ralat dalam config.js (contohnya koma tertinggal). Semak suntingan terakhir di GitHub.<br>" +
    "There is an error in config.js (for example a missing comma). Check the last edit on GitHub.</div>";
  setTimeout(function () { window.location.reload(); }, 5 * 60 * 1000);
  throw new Error("config.js did not load");
}

/* ---------- Small helpers ---------- */
function $(id) { return document.getElementById(id); }
function pad(n) { return n < 10 ? "0" + n : "" + n; }
function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function parseYmd(s) {
  var p = s.split("-");
  return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
}
function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function daysBetween(a, b) {   // b - a, in whole days
  var a0 = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  var b0 = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((b0.getTime() - a0.getTime()) / 86400000);
}
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function isWeekend(dow) {
  for (var i = 0; i < CONFIG.weekendDays.length; i++) if (CONFIG.weekendDays[i] === dow) return true;
  return false;
}
function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function unstore(key) { try { localStorage.removeItem(key); } catch (e) {} }

function getJson(url, ok, fail) {
  var x = new XMLHttpRequest(), finished = false;
  // A timeout fires both readystatechange and ontimeout: report only once
  function failOnce(err) { if (!finished) { finished = true; fail(err); } }
  x.open("GET", url, true);
  x.timeout = 20000;
  x.onreadystatechange = function () {
    if (x.readyState !== 4) return;
    if (x.status === 200) {
      var data;
      try { data = JSON.parse(x.responseText); } catch (e) { failOnce("bad JSON"); return; }
      finished = true;
      ok(data);
    } else {
      failOnce("HTTP " + x.status);
    }
  };
  x.ontimeout = function () { failOnce("timeout"); };
  x.send();
}

/* =====================================================================
   LANGUAGE (Bahasa Melayu / English)
   ===================================================================== */
var STR = {
  ms: {
    days: ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"],
    daysShort: ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"],
    months: ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos",
             "September", "Oktober", "November", "Disember"],
    monthsShort: ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"],
    hijriMonths: ["Muharram", "Safar", "Rabiulawal", "Rabiulakhir", "Jamadilawal", "Jamadilakhir",
                  "Rejab", "Syaaban", "Ramadan", "Syawal", "Zulkaedah", "Zulhijjah"],
    hijriSuffix: "H",
    greet: ["Selamat pagi", "Selamat tengah hari", "Selamat petang", "Selamat malam"],
    am: " PG", pm: " PTG",
    wx: { clear: "Cerah", mostlyClear: "Kebanyakannya cerah", partly: "Berawan separa",
          cloudy: "Mendung", fog: "Berkabus", drizzle: "Gerimis", rain: "Hujan", snow: "Salji",
          showers: "Hujan lebat sekejap", storm: "Ribut petir", unknown: "-" },
    sunrise: "Terbit", sunset: "Terbenam",
    today: "Hari ini", feels: "Terasa", humidity: "Lembap",
    loadingWeather: "Memuat cuaca...", weatherFailed: "Cuaca gagal dimuat",
    offline: "Tiada internet. Waktu solat dan kalendar guna data tersimpan.",
    weatherUpdated: "Cuaca dikemas kini", weatherError: "Ralat cuaca",
    air: "Udara", uv: "UV", uvMax: "UV maks",
    aqi: ["Baik", "Sederhana", "Kurang sihat", "Tidak sihat", "Sangat tidak sihat", "Berbahaya"],
    uvLv: ["Rendah", "Sederhana", "Tinggi", "Sangat tinggi", "Ekstrem"],
    dayParts: ["pagi", "tengah hari", "petang", "malam"], midnight: "tengah malam",
    rainAt: "Hujan", rainFrom: "Hujan dari", rainUntil: "Hujan hingga", rainOn: "Hujan berterusan",
    rainEasing: "Hujan dijangka reda", rainNone: "Hujan tak dijangka", hoursUnit: " jam",
    prayerTitle: "Waktu Solat",
    prayers: { imsak: "Imsak", fajr: "Subuh", syuruk: "Syuruk", dhuhr: "Zohor", asr: "Asar",
               maghrib: "Maghrib", isha: "Isyak" },
    fajrTomorrow: "Subuh esok", inTime: "dalam", hours: " jam ", mins: " min",
    prayerLoading: "Memuat waktu solat...",
    prayerFailed: "Waktu solat belum dapat dimuat. Semak Wi-Fi; dashboard akan cuba lagi.",
    prayerFailedStatus: "Waktu solat gagal dimuat",
    upcoming: "Acara akan datang", tomorrow: "Esok", yesterday: "Semalam",
    nDays: " hari", inDays: " hari lagi", daysAgo: " hari lalu",
    noEvents: "Tiada acara.",
    tagHoliday: "Cuti", tagSchool: "Sekolah", schoolReopens: "Sekolah dibuka",
    until: "hingga", reopens: "buka", weekendNote: " (hujung minggu)",
    publicHoliday: "Cuti umum", noSchool: "tiada sekolah", substitute: "Cuti ganti",
    tentative: " (tentatif)",
    noCalendar: "Takwim sekolah tiada untuk tarikh ini. Kemas kini config.js",
    legendSchool: "Cuti sekolah", legendPublic: "Cuti umum", legendEvent: "Acara",
    legendHint: "Tekan tarikh untuk butiran",
    details: "Butiran tarikh", weekend: "Hujung minggu", schoolDay: "Hari persekolahan",
    noSchoolDay: "Tiada sekolah", noCalendarInfo: "Tiada maklumat takwim sekolah",
    noEventsDate: "Tiada acara pada tarikh ini", backToday: "Kembali ke hari ini",
    currentLocation: "Lokasi semasa",
    locDenied: "Akses lokasi tidak dibenarkan. Guna lokasi tetap",
    locFailed: "Lokasi peranti tidak dapat dikesan. Guna lokasi terakhir.",
    locAuto: "Lokasi: automatik (GPS). Mencari lokasi...",
    locFixed: "Lokasi: tetap",
    alertWeather: "Amaran MetMalaysia", alertQuake: "Gempa bumi", alertValid: "Sah hingga",
    alertKmFrom: "km dari lokasi anda", alertAgo: "lalu", alertMore: "lagi",
    alertsTitle: "Amaran", hoursShort: " jam", minsShort: " min",
    settings: "Tetapan", language: "Bahasa", theme: "Tema", location: "Lokasi",
    themeToy: "Mainan", themePixel: "Piksel", themeCyber: "Siber", locAutoOpt: "Automatik (GPS)", locFixedOpt: "Tetap",
    nightClock: "Jam malam", on: "Hidup", off: "Mati", preview: "Cuba",
    close: "Tutup", dataSources: "Sumber data"
  },
  en: {
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August",
             "September", "October", "November", "December"],
    monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    hijriMonths: ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula",
                  "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal",
                  "Dhu al-Qa'dah", "Dhu al-Hijjah"],
    hijriSuffix: " AH",
    greet: ["Good morning", "Good afternoon", "Good afternoon", "Good evening"],
    am: " AM", pm: " PM",
    wx: { clear: "Clear", mostlyClear: "Mostly clear", partly: "Partly cloudy",
          cloudy: "Overcast", fog: "Fog", drizzle: "Drizzle", rain: "Rain", snow: "Snow",
          showers: "Heavy showers", storm: "Thunderstorm", unknown: "-" },
    sunrise: "Sunrise", sunset: "Sunset",
    today: "Today", feels: "Feels", humidity: "Humidity",
    loadingWeather: "Loading weather...", weatherFailed: "Weather unavailable",
    offline: "No internet. Prayer times and calendar use saved data.",
    weatherUpdated: "Weather updated", weatherError: "Weather error",
    air: "Air", uv: "UV", uvMax: "UV max",
    aqi: ["Good", "Moderate", "Sensitive", "Unhealthy", "Very unhealthy", "Hazardous"],
    uvLv: ["Low", "Moderate", "High", "Very high", "Extreme"],
    dayParts: ["am", "pm", "pm", "pm"], midnight: "midnight",
    rainAt: "Rain", rainFrom: "Rain from", rainUntil: "Rain until", rainOn: "Rain continuing",
    rainEasing: "Rain should ease soon", rainNone: "No rain expected", hoursUnit: " h",
    prayerTitle: "Prayer Times",
    prayers: { imsak: "Imsak", fajr: "Fajr", syuruk: "Sunrise", dhuhr: "Dhuhr", asr: "Asr",
               maghrib: "Maghrib", isha: "Isha" },
    fajrTomorrow: "Fajr tomorrow", inTime: "in", hours: "h ", mins: " min",
    prayerLoading: "Loading prayer times...",
    prayerFailed: "Prayer times could not be loaded yet. Check Wi-Fi; the dashboard will retry.",
    prayerFailedStatus: "Prayer times failed to load",
    upcoming: "Upcoming", tomorrow: "Tomorrow", yesterday: "Yesterday",
    nDays: " days", inDays: " days", daysAgo: " days ago",
    noEvents: "No events.",
    tagHoliday: "Holiday", tagSchool: "School", schoolReopens: "School reopens",
    until: "until", reopens: "reopens", weekendNote: " (weekend)",
    publicHoliday: "Public holiday", noSchool: "no school", substitute: "Replacement holiday",
    tentative: " (tentative)",
    noCalendar: "No school calendar for this date. Update config.js",
    legendSchool: "School holiday", legendPublic: "Public holiday", legendEvent: "Event",
    legendHint: "Tap a date for details",
    details: "Date details", weekend: "Weekend", schoolDay: "School day",
    noSchoolDay: "No school", noCalendarInfo: "No school calendar data",
    noEventsDate: "No events on this date", backToday: "Back to today",
    currentLocation: "Current location",
    locDenied: "Location access denied. Using fixed location",
    locFailed: "Device location unavailable. Using last known location.",
    locAuto: "Location: automatic (GPS). Searching...",
    locFixed: "Location: fixed",
    alertWeather: "MetMalaysia warning", alertQuake: "Earthquake", alertValid: "Valid until",
    alertKmFrom: "km from you", alertAgo: "ago", alertMore: "more",
    alertsTitle: "Warnings", hoursShort: "h", minsShort: " min",
    settings: "Settings", language: "Language", theme: "Theme", location: "Location",
    themeToy: "Toy", themePixel: "Pixel", themeCyber: "Cyber", locAutoOpt: "Automatic (GPS)", locFixedOpt: "Fixed",
    nightClock: "Night clock", on: "On", off: "Off", preview: "Preview",
    close: "Close", dataSources: "Data sources"
  }
};

/* Themes: icon set and raindrop used by each one (see assets.js) */
var THEMES = {
  toy: { icons: "svg", drop: "svgDrop" },
  pixel: { icons: "pixel64", drop: "pixelDrop" },
  cyber: { icons: "neon", drop: "neonDrop" }
};
function theme() { var t = setting("theme"); return THEMES[t] ? t : "toy"; }

/* Per-device settings (saved on the device), defaults from config.js */
function setting(name) {
  var v = load("settings." + name);
  if (v) return v;
  if (name === "language") return CONFIG.language === "en" ? "en" : "ms";
  if (name === "theme") return THEMES[CONFIG.theme] ? CONFIG.theme : "toy";
  if (name === "location") return CONFIG.autoLocation ? "auto" : "fixed";
  if (name === "night") return CONFIG.nightClock ? "on" : "off";
  return null;
}
function L() { return STR[setting("language")] || STR.ms; }
function lang() { return setting("language"); }

/* Localised name of a config entry ({ms, en, tentative}) */
function title(entry) {
  var s = entry[lang()] || entry.ms || entry.en || "";
  if (entry.tentative) s += L().tentative;
  return s;
}
function shortDate(d) { return d.getDate() + " " + L().monthsShort[d.getMonth()]; }
function inDays(n) {
  if (n === 0) return L().today.toLowerCase();
  if (n === 1) return L().tomorrow.toLowerCase();
  return lang() === "en" ? "in " + n + L().inDays : n + L().inDays;
}

/* =====================================================================
   HOLIDAYS & SCHOOL CALENDAR
   ===================================================================== */
function baseItems(d) {      // [{entry, holiday}] from config.js
  var out = [], key = ymd(d), mmdd = key.substr(5), i, a;
  for (i = 0; i < CONFIG.annualHolidays.length; i++) {
    a = CONFIG.annualHolidays[i];
    if (a.date === mmdd) out.push({ entry: a, holiday: a.holiday !== false });
  }
  for (i = 0; i < CONFIG.holidays.length; i++) {
    a = CONFIG.holidays[i];
    if (a.date === key) out.push({ entry: a, holiday: a.holiday !== false });
  }
  return out;
}
function baseHoliday(d) {
  var it = baseItems(d);
  for (var i = 0; i < it.length; i++) if (it[i].holiday) return true;
  return false;
}

// Substitute holidays: a public holiday on a Sunday moves to the next
// working day that is not already a holiday.
var substituteCache = {};
function substituteMap(y) {
  if (substituteCache[y]) return substituteCache[y];
  var map = {}, d = new Date(y - 1, 11, 20), end = new Date(y, 11, 31);
  while (d <= end) {
    if (d.getDay() === 0) {
      var it = baseItems(d);
      for (var i = 0; i < it.length; i++) {
        if (!it[i].holiday) continue;
        var r = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
        while (baseHoliday(r) || isWeekend(r.getDay()) || map[ymd(r)]) r.setDate(r.getDate() + 1);
        map[ymd(r)] = it[i].entry;
      }
    }
    d.setDate(d.getDate() + 1);
  }
  substituteCache[y] = map;
  return map;
}

function dayInfo(d) {        // {holidays: [text], events: [text]}
  var info = { holidays: [], events: [] }, it = baseItems(d), i;
  for (i = 0; i < it.length; i++) (it[i].holiday ? info.holidays : info.events).push(title(it[i].entry));
  if (CONFIG.substituteHolidays) {
    var s = substituteMap(d.getFullYear())[ymd(d)];
    if (s) info.holidays.push(L().substitute + ": " + title(s));
  }
  return info;
}
function eventsForDate(d) { var i = dayInfo(d); return i.holidays.concat(i.events); }

function termFor(d) {
  var key = ymd(d);
  for (var i = 0; i < CONFIG.schoolCalendar.length; i++) {
    var t = CONFIG.schoolCalendar[i];
    if (key >= t.start && key <= t.end) return t;
  }
  return null;
}
function nextTerm(now, type) {
  var key = ymd(now);
  for (var i = 0; i < CONFIG.schoolCalendar.length; i++) {
    var t = CONFIG.schoolCalendar[i];
    if (t.type === type && t.start > key) return t;
  }
  return null;
}

function drawSchool(now) {
  var el = $("schoolBadge"), t = termFor(now), html = "", cls = "";
  var hol = dayInfo(now).holidays;
  if (t && t.type === "holiday") {
    var reopen = nextTerm(now, "school");
    cls = "off";
    html = escapeHtml(title(t));
    if (reopen) html += " &middot; " + L().reopens + " " + shortDate(parseYmd(reopen.start)) +
                        " (" + inDays(daysBetween(now, parseYmd(reopen.start))) + ")";
  } else if (t && t.type === "school" && !isWeekend(now.getDay()) && hol.length) {
    cls = "off";
    html = (hol[0].indexOf(L().substitute) === 0 ? "" : L().publicHoliday + ": ") +
           escapeHtml(hol[0]) + " &middot; " + L().noSchool;
  } else if (t && t.type === "school") {
    var brk = nextTerm(now, "holiday");
    cls = "school";
    html = escapeHtml(title(t)) + (isWeekend(now.getDay()) ? L().weekendNote : "");
    if (brk) html += " &middot; " + escapeHtml(title(brk)) + ": " + inDays(daysBetween(now, parseYmd(brk.start)));
  } else {
    html = L().noCalendar;
  }
  el.className = cls;
  el.innerHTML = html;
}

function drawEvents(now) {
  var list = [], d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (var k = 0; k < 400 && list.length < CONFIG.eventsShown * 2; k++) {
    var key = ymd(d), evs = eventsForDate(d);
    for (var t = 0; t < CONFIG.schoolCalendar.length; t++) {
      var tm = CONFIG.schoolCalendar[t];
      if (tm.start !== key) continue;
      var prev = t > 0 ? CONFIG.schoolCalendar[t - 1] : null;
      if (tm.type === "holiday") {
        list.push({ date: new Date(d.getTime()), days: k, tag: L().tagHoliday,
                    text: escapeHtml(title(tm)) + " <span class='muted'>" + L().until + " " +
                          shortDate(parseYmd(tm.end)) + "</span>" });
      } else if (!prev || prev.type === "holiday") {
        list.push({ date: new Date(d.getTime()), days: k, tag: L().tagSchool, school: true,
                    text: L().schoolReopens + " (" + escapeHtml(title(tm)) + ")" });
      }
    }
    for (var j = 0; j < evs.length; j++) list.push({ date: new Date(d.getTime()), text: escapeHtml(evs[j]), days: k });
    d.setDate(d.getDate() + 1);
  }
  list = list.slice(0, CONFIG.eventsShown);
  var html = "";
  for (var i = 0; i < list.length; i++) {
    var e = list[i], when;
    if (e.days === 0) when = L().today;
    else if (e.days === 1) when = L().tomorrow;
    else when = shortDate(e.date) + " <span class='muted'>(" + e.days + L().nDays + ")</span>";
    var tag = e.tag ? "<span class='tag" + (e.school ? " sek" : "") + "'>" + e.tag + "</span>" : "";
    html += "<div class='ev" + (e.days === 0 ? " today" : "") + "'><span class='when'>" +
            when + "</span> " + tag + e.text + "</div>";
  }
  $("evList").innerHTML = html || "<div class='muted'>" + L().noEvents + "</div>";
}

/* =====================================================================
   CALENDAR (tap a date for details)
   ===================================================================== */
var calView = null, calSel = null, calTimer = null;

function drawCalendar(now) {
  var base = calView || now;
  var y = base.getFullYear(), mo = base.getMonth();
  $("calTitle").innerHTML = L().months[mo] + " " + y;
  var start = CONFIG.weekStartsMonday ? 1 : 0;
  var html = "<tr>";
  for (var i = 0; i < 7; i++) html += "<th>" + L().daysShort[(start + i) % 7] + "</th>";
  html += "</tr>";
  var first = new Date(y, mo, 1);
  var offset = (first.getDay() - start + 7) % 7;
  var d = new Date(y, mo, 1 - offset);
  for (var w = 0; w < 6; w++) {
    html += "<tr>";
    for (var c = 0; c < 7; c++) {
      var cls = [], inMonth = d.getMonth() === mo;
      if (!inMonth) cls.push("other");
      else if (isWeekend(d.getDay())) cls.push("wkend");
      if (sameDay(d, now)) cls.push("today");
      if (calSel && sameDay(d, calSel)) cls.push("sel");
      var tm = termFor(d);
      if (tm && tm.type === "holiday" && inMonth) cls.push("hol");
      var info = dayInfo(d);
      if (info.holidays.length && inMonth) cls.push("ph");
      var dot = (inMonth && info.events.length) ? "<i class='dot'></i>" : "";
      html += "<td data-d='" + ymd(d) + "' class='" + cls.join(" ") + "'><span>" + d.getDate() + "</span>" + dot + "</td>";
      d.setDate(d.getDate() + 1);
    }
    html += "</tr>";
    if (d.getMonth() !== mo && w >= 3) break;
  }
  $("cal").innerHTML = html;
}

function armReturn() {
  if (calTimer) clearTimeout(calTimer);
  calTimer = setTimeout(backToToday, CONFIG.returnToTodaySeconds * 1000);
}
function showPanel(which) {        // "events" or "detail"
  $("detail").style.display = which === "detail" ? "block" : "none";
  $("evList").style.display = which === "detail" ? "none" : "";
}
function backToToday() {
  if (calTimer) { clearTimeout(calTimer); calTimer = null; }
  calView = null; calSel = null;
  drawCalendar(new Date());
  showPanel("events");
  $("evHead").innerHTML = L().upcoming;
}
function calMove(step) {
  var now = new Date(), b = calView || now;
  calView = new Date(b.getFullYear(), b.getMonth() + step, 1);
  drawCalendar(now);
  armReturn();
}
function calTap(e) {
  var el = e.target || e.srcElement;
  while (el && el.tagName !== "TD") {
    if (el.id === "cal") return;
    el = el.parentNode;
  }
  if (!el || !el.getAttribute("data-d")) return;
  var d = parseYmd(el.getAttribute("data-d"));
  calSel = d;
  calView = new Date(d.getFullYear(), d.getMonth(), 1);
  drawCalendar(new Date());
  showDetail(d);
  armReturn();
}

function showDetail(d) {
  var now = new Date(), n = daysBetween(now, d), rel;
  if (n === 0) rel = L().today;
  else if (n === 1) rel = L().tomorrow;
  else if (n === -1) rel = L().yesterday;
  else if (n > 0) rel = inDays(n);
  else rel = (-n) + L().daysAgo;

  var t = termFor(d), info = dayInfo(d), term;
  if (t && t.type === "holiday") {
    term = "<span class='dTerm off'>" + escapeHtml(title(t)) + "</span> <span class='muted'>" +
           shortDate(parseYmd(t.start)) + " &ndash; " + shortDate(parseYmd(t.end)) + "</span>";
  } else if (t) {
    var label = isWeekend(d.getDay()) ? L().weekend : (info.holidays.length ? L().noSchoolDay : L().schoolDay);
    term = "<span class='dTerm school'>" + label + "</span> <span class='muted'>" + escapeHtml(title(t)) + "</span>";
  } else {
    term = isWeekend(d.getDay()) ? "<span class='dTerm'>" + L().weekend + "</span>"
                                 : "<span class='muted'>" + L().noCalendarInfo + "</span>";
  }
  if (info.holidays.length) term = "<span class='dTerm public'>" + L().publicHoliday + "</span> " + term;

  var evs = eventsForDate(d), list = "";
  for (var i = 0; i < evs.length; i++) list += "<div class='ev'>&bull; " + escapeHtml(evs[i]) + "</div>";
  if (!evs.length) list = "<div class='ev muted'>" + L().noEventsDate + "</div>";

  $("evHead").innerHTML = L().details;
  $("detail").innerHTML =
    "<div class='dDate'>" + L().days[d.getDay()] + ", " + d.getDate() + " " + L().months[d.getMonth()] + " " +
    d.getFullYear() + "</div><div class='dRel'>" + rel + "</div>" +
    "<div class='dRow'>" + term + "</div><div class='dRow'>" + list + "</div>" +
    "<div class='dRow'><span class='btn' id='dBack'>" + L().backToday + "</span></div>";
  showPanel("detail");
  $("dBack").onclick = backToToday;
}

/* =====================================================================
   LOCATION (automatic via the device, or fixed)
   ===================================================================== */
// LOC = location currently used by weather, air quality, alerts and prayer times.
var LOC = null;
var ZONE_STATES = { JHR: "Johor", KDH: "Kedah", KTN: "Kelantan", MLK: "Melaka", NGS: "Negeri Sembilan",
  PHG: "Pahang", PLS: "Perlis", PNG: "Pulau Pinang", PRK: "Perak", SBH: "Sabah", SGR: "Selangor",
  SWK: "Sarawak", TRG: "Terengganu", WLY: "Kuala Lumpur" };

function fixedLocation() {
  var f = CONFIG.fixedLocation;
  return { lat: f.lat, lon: f.lon, name: f.name, zone: f.prayerZone, zoneName: f.prayerZoneName, gps: false };
}
function stateOf(loc) {
  if (loc.zone === "WLY02") return "Labuan";
  return ZONE_STATES[String(loc.zone).substr(0, 3)] || "";
}
// About 1 km: enough for weather and prayer zone, without sending out the
// visitor's exact position.
function roundCoord(v) { return Math.round(v * 100) / 100; }
function saveLoc() { store("location.gps", JSON.stringify(LOC)); }
function initLocation() {
  LOC = fixedLocation();
  if (setting("location") === "auto") {
    try {
      var c = JSON.parse(load("location.gps"));
      if (c && c.gps && typeof c.lat === "number" && c.zone) {          // last GPS location
        c.lat = roundCoord(c.lat); c.lon = roundCoord(c.lon);
        LOC = c;
      }
    } catch (e) {}
  }
}
function distanceKm(lat1, lon1, lat2, lon2) {
  var r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 12742 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function niceName(s) {         // "LAHAD DATU" -> "Lahad Datu"
  return String(s).toLowerCase().replace(/(^|[\s\-\/(])([a-z])/g, function (m, a, b) {
    return a + b.toUpperCase();
  });
}

var locating = false, zoneRetried = false;
function findLocation(force) {
  if (setting("location") !== "auto" || !navigator.geolocation || locating) return;
  if (!force && load("location.denied")) return;
  locating = true;
  navigator.geolocation.getCurrentPosition(function (pos) {
    locating = false;
    unstore("location.denied");
    if (setting("location") !== "auto") return;   // switched to fixed meanwhile
    var lat = roundCoord(pos.coords.latitude), lon = roundCoord(pos.coords.longitude);
    // Ignore small movements (< 2 km), unless the zone lookup failed last time (no name)
    if (!force && LOC.gps && LOC.name && distanceKm(LOC.lat, LOC.lon, lat, lon) < 2) return;
    moveTo(lat, lon);
  }, function (err) {
    locating = false;
    if (err && err.code === 1) {          // user refused
      store("location.denied", "1");
      setStatus(L().locDenied + ": " + CONFIG.fixedLocation.name);
    } else {
      setStatus(L().locFailed);
    }
  }, { enableHighAccuracy: false, timeout: 20000, maximumAge: 15 * 60 * 1000 });
}
function moveTo(lat, lon) {
  var next = { lat: lat, lon: lon, name: "", zone: LOC.zone, zoneName: LOC.zoneName, gps: true };
  // JAKIM zone and district name from the coordinates
  getJson("https://api.waktusolat.app/zones/" + lat + "/" + lon, function (z) {
    if (setting("location") !== "auto") return;
    if (z && /^[A-Z]{3}[0-9]{2}$/.test(z.zone)) {
      var district = z.district ? niceName(z.district) : "";
      next.zone = z.zone;
      next.zoneName = district || z.zone;
      next.name = district ? district + (stateOf(next) ? ", " + stateOf(next) : "") : "";
    }
    useLocation(next);
  }, function () {
    // Outside Malaysia or API failure: weather follows GPS, prayer zone unchanged.
    // Retry once after a minute, then at every regular location check.
    if (setting("location") !== "auto") return;
    useLocation(next);
    if (!zoneRetried) { zoneRetried = true; setTimeout(function () { findLocation(false); }, 60 * 1000); }
  });
}
function useLocation(next) {
  var zoneChanged = next.zone !== LOC.zone;
  var moved = distanceKm(LOC.lat, LOC.lon, next.lat, next.lon) >= 2;
  LOC = next;
  if (moved) {          // never show the old place's data under the new name
    lastWeather = null; lastAir = null; activeAlerts = [];
    unstore("weather"); unstore("air");
    weatherError = false;
    renderWeather(); drawAlerts();
  }
  if (LOC.gps) saveLoc();
  loadWeather();
  loadAlerts();
  if (zoneChanged) { prayerMem = {}; prayerFailed = false; }
  ensurePrayer(new Date());
  drawPrayer(new Date());
  drawSun(new Date());
  drawLocName();
}
function locName() { return LOC.name || L().currentLocation; }
function drawLocName() {
  var el = $("locName");
  if (el) el.innerHTML = (LOC.gps ? "&#128205; " : "") + escapeHtml(locName());
}
function bindLocName() {
  drawLocName();
  $("locName").onclick = function () { setLocationMode(setting("location") === "auto" ? "fixed" : "auto"); };
}
function setLocationMode(mode) {
  store("settings.location", mode);
  unstore("location.denied");
  if (mode === "auto") {
    setStatus(L().locAuto);
    findLocation(true);
  } else {
    setStatus(L().locFixed + " (" + CONFIG.fixedLocation.name + ")");
    useLocation(fixedLocation());
  }
}

/* =====================================================================
   PRAYER TIMES (JAKIM e-Solat via api.waktusolat.app)
   ===================================================================== */
var PRAYER_KEYS = ["imsak", "fajr", "syuruk", "dhuhr", "asr", "maghrib", "isha"];
var prayerMem = {}, prayerLoading = {}, prayerFailed = false, hijriText = "", hijriRaw = "", nextPrayer = null;

function prayerKey(y, m) { return "prayer-" + LOC.zone + "-" + y + "-" + m; }
function prayerUrl(scheme, y, m) {
  return scheme + "://api.waktusolat.app/v2/solat/" + LOC.zone + "?year=" + y + "&month=" + m;
}
function prayerMonth(y, m) {         // m = 1..12; returns the list or null
  var k = LOC.zone + "-" + y + "-" + m;
  if (prayerMem[k]) return prayerMem[k];
  try {
    var c = JSON.parse(load(prayerKey(y, m)));
    if (c && c.length) { prayerMem[k] = c; return c; }
  } catch (e) {}
  return null;
}
function loadPrayerMonth(y, m) {
  var k = LOC.zone + "-" + y + "-" + m;
  if (prayerMonth(y, m) || prayerLoading[k]) return;
  prayerLoading[k] = true;
  function ok(data) {
    prayerLoading[k] = false;
    if (!data || !data.prayers || !data.prayers.length) { failed("empty"); return; }
    if (data.zone && data.zone !== LOC.zone) return;   // answer for an old zone
    prayerMem[k] = data.prayers;
    prayerFailed = false;
    store(prayerKey(y, m), JSON.stringify(data.prayers));
    cleanupPrayer(y, m);
    drawPrayer(new Date());
  }
  function failed(err) {
    prayerLoading[k] = false;
    if (!prayerDay(new Date())) {        // a missing next month is not a problem yet
      prayerFailed = true;
      setStatus(L().prayerFailedStatus + " (" + err + ")");
      drawPrayer(new Date());
    }
  }
  getJson(prayerUrl("https", y, m), ok, function (e1) {
    getJson(prayerUrl("http", y, m), ok, function (e2) { failed(e1 + " / " + e2); });
  });
}
function cleanupPrayer(y, m) {      // drop old months from storage
  try {
    var prev = new Date(y, m - 2, 1), next = new Date(y, m, 1);
    var keep = [prayerKey(y, m), prayerKey(prev.getFullYear(), prev.getMonth() + 1),
                prayerKey(next.getFullYear(), next.getMonth() + 1)];
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var key = localStorage.key(i);
      if (key && key.indexOf("prayer-") === 0 && keep.indexOf(key) < 0) localStorage.removeItem(key);
    }
  } catch (e) {}
}
function ensurePrayer(now) {
  loadPrayerMonth(now.getFullYear(), now.getMonth() + 1);
  if (now.getDate() >= 15) {        // fetch next month early, so it also works offline
    var nx = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    loadPrayerMonth(nx.getFullYear(), nx.getMonth() + 1);
  }
}
function prayerDay(d) {
  var list = prayerMonth(d.getFullYear(), d.getMonth() + 1);
  if (!list) return null;
  for (var i = 0; i < list.length; i++) if (list[i].day === d.getDate()) return list[i];
  return null;
}
function fmtTs(ts) {
  var d = new Date(ts * 1000), h = d.getHours(), m = d.getMinutes();
  if (CONFIG.clock24h) return pad(h) + ":" + pad(m);
  var h12 = h % 12; if (h12 === 0) h12 = 12;
  return h12 + ":" + pad(m) + (h < 12 ? "am" : "pm");
}
function fmtHijri(h) {
  if (!h) return "";
  var p = h.split("-");
  return parseInt(p[2], 10) + " " + (L().hijriMonths[parseInt(p[1], 10) - 1] || p[1]) + " " + p[0] + L().hijriSuffix;
}
function duration(sec) {
  var m = Math.ceil(sec / 60), h = Math.floor(m / 60);
  m = m % 60;
  return h > 0 ? h + L().hours + m + L().mins : m + L().mins;
}
function drawPrayer(now) {
  var today = prayerDay(now);
  $("prayerTitle").innerHTML = L().prayerTitle + " <span>" + escapeHtml(LOC.zoneName) + " (" + LOC.zone + ")</span>";
  hijriRaw = today ? today.hijri : "";
  hijriText = fmtHijri(hijriRaw);
  nextPrayer = null;
  if (!today) {
    $("prayerNext").innerHTML = "";
    $("prayerRow").innerHTML = "<div class='muted'>" + (prayerFailed ? L().prayerFailed : L().prayerLoading) + "</div>";
    return;
  }
  var nowTs = now.getTime() / 1000;
  var ramadan = today.hijri && today.hijri.split("-")[1] === "09";
  var shown = [], i;
  for (i = 0; i < PRAYER_KEYS.length; i++) {
    var key = PRAYER_KEYS[i];
    if (key === "imsak" && !ramadan) continue;    // Imsak only during Ramadan
    if (today[key]) shown.push({ key: key, name: L().prayers[key], ts: today[key] });
  }
  var next = null, cur = null;
  for (i = 0; i < shown.length; i++) {
    if (shown[i].ts > nowTs) { next = shown[i]; break; }
    if (shown[i].key !== "syuruk" && shown[i].key !== "imsak") cur = shown[i];
    else if (shown[i].key === "syuruk") cur = null;   // after sunrise Fajr has ended
  }
  if (!next) {
    var td = prayerDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
    if (td && td.fajr) next = { key: "fajr", name: L().fajrTomorrow, ts: td.fajr };
  }
  var html = "";
  for (i = 0; i < shown.length; i++) {
    var cls = "sw grow";
    if (next && shown[i].key === next.key && shown[i].ts === next.ts) cls += " next";
    else if (cur && shown[i].key === cur.key) cls += " now";
    html += "<div class='" + cls + "'><div class='n'>" + shown[i].name + "</div><div class='t'>" +
            fmtTs(shown[i].ts) + "</div></div>";
  }
  $("prayerRow").innerHTML = html;
  nextPrayer = next;
  $("prayerNext").innerHTML = next ? "<b>" + next.name + "</b> " + L().inTime + " " + duration(next.ts - nowTs) : "";
}

/* =====================================================================
   SUNRISE & SUNSET, calculated on the device (NOAA formula), so the box
   works offline. These are astronomical times for the exact location; the
   JAKIM Syuruk and Maghrib times cover a whole zone and can differ by a few
   minutes. Always use the prayer times for prayer and breaking fast.
   ===================================================================== */
function sunEvent(date, lat, lon, rising) {     // ms, or NaN when the sun does not rise/set
  var rad = Math.PI / 180, day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  var minutes = 720 - 4 * lon;                  // first guess: solar noon, in minutes UTC
  for (var pass = 0; pass < 3; pass++) {
    var t = ((day + minutes * 60000) / 86400000 + 2440587.5 - 2451545) / 36525;   // Julian centuries
    var L0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360;
    var M = 357.52911 + t * (35999.05029 - 0.0001537 * t);
    var e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    var C = Math.sin(M * rad) * (1.914602 - t * (0.004817 + 0.000014 * t)) +
            Math.sin(2 * M * rad) * (0.019993 - 0.000101 * t) + Math.sin(3 * M * rad) * 0.000289;
    var omega = (125.04 - 1934.136 * t) * rad;
    var lambda = (L0 + C - 0.00569 - 0.00478 * Math.sin(omega)) * rad;
    var eps = (23.439291 - 0.0130042 * t + 0.00256 * Math.cos(omega)) * rad;
    var decl = Math.asin(Math.sin(eps) * Math.sin(lambda));
    var y = Math.pow(Math.tan(eps / 2), 2);
    var eqTime = 4 / rad * (y * Math.sin(2 * L0 * rad) - 2 * e * Math.sin(M * rad) +
      4 * e * y * Math.sin(M * rad) * Math.cos(2 * L0 * rad) - 0.5 * y * y * Math.sin(4 * L0 * rad) -
      1.25 * e * e * Math.sin(2 * M * rad));
    // 90.833 degrees: the sun's upper edge on the horizon, including refraction
    var hour = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) -
                         Math.tan(lat * rad) * Math.tan(decl)) / rad;
    minutes = 720 - 4 * (lon + (rising ? hour : -hour)) - eqTime;
  }
  return day + minutes * 60000;
}
function drawSun(now) {
  var up = sunEvent(now, LOC.lat, LOC.lon, true), down = sunEvent(now, LOC.lat, LOC.lon, false);
  if (isNaN(up) || isNaN(down)) { $("sunBox").innerHTML = ""; return; }
  var f = (now.getTime() - up) / (down - up), arc = "";
  if (f > 0 && f < 1) {
    var x = (50 - 42 * Math.cos(Math.PI * f)).toFixed(1), y = (50 - 42 * Math.sin(Math.PI * f)).toFixed(1);
    arc = "<path class='done' d='M8 50A42 42 0 0 1 " + x + " " + y + "'/><circle cx='" + x + "' cy='" + y + "' r='6'/>";
  }
  function cell(name, ms) {
    return "<div class='sunCell grow'><span class='n'>" + name + "</span> <span class='t'>" + fmtTs(ms / 1000) + "</span></div>";
  }
  $("sunBox").innerHTML = "<svg viewBox='0 0 100 56'><path class='way' d='M8 50A42 42 0 0 1 92 50'/>" + arc +
    "<path class='ground' d='M1 50H99'/></svg><div class='row'>" +
    cell(L().sunrise, up) + cell(L().sunset, down) + "</div>";
}

/* =====================================================================
   WEATHER + AIR QUALITY / UV (Open-Meteo, no API key)
   ===================================================================== */
var lastWeather = null, lastWeatherTime = null, lastAir = null, lastAirTime = null;
var weatherError = false, shownStale = false;
var STALE_MS = 3 * 60 * 60 * 1000;      // older readings are not shown as current
function isStale(t) { return !t || new Date().getTime() - t.getTime() > STALE_MS; }

function wmo(code) {           // WMO weather code -> icon key + description key
  if (code === 0) return ["clear", "clear"];
  if (code === 1) return ["partly", "mostlyClear"];
  if (code === 2) return ["partly", "partly"];
  if (code === 3) return ["cloudy", "cloudy"];
  if (code === 45 || code === 48) return ["fog", "fog"];
  if (code >= 51 && code <= 57) return ["drizzle", "drizzle"];
  if (code >= 61 && code <= 67) return ["rain", "rain"];
  if (code >= 71 && code <= 77) return ["snow", "snow"];
  if (code >= 80 && code <= 82) return ["showers", "showers"];
  if (code >= 95) return ["storm", "storm"];
  return ["cloudy", "unknown"];
}
function iconImg(key) {
  var set = ASSETS[THEMES[theme()].icons];
  return "<img src='" + (set[key] || set.cloudy) + "' alt=''>";
}
function dropImg() { return "<img src='" + ASSETS[THEMES[theme()].drop] + "' alt=''>"; }

function weatherUrl(scheme) {
  return scheme + "://api.open-meteo.com/v1/forecast?latitude=" + LOC.lat + "&longitude=" + LOC.lon +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
    "&daily=temperature_2m_max,temperature_2m_min,uv_index_max" +
    "&hourly=precipitation_probability,precipitation&timezone=auto&forecast_days=2";
}
function airUrl() {
  return "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + LOC.lat + "&longitude=" + LOC.lon +
    "&current=us_aqi,pm2_5,uv_index&timezone=auto";
}
function loadWeather() {
  // Try HTTPS first; very old iOS versions sometimes fail TLS, so try HTTP too.
  // Answers for a location that is no longer in use are ignored.
  var at = LOC;
  function show(data) { if (at === LOC) showWeather(data); }
  getJson(weatherUrl("https"), show, function (err1) {
    getJson(weatherUrl("http"), show, function (err2) {
      if (at !== LOC) return;
      weatherError = true;
      renderWeather();
      setStatus(navigator.onLine === false ? L().offline : L().weatherError + ": " + err1 + " / " + err2);
    });
  });
  getJson(airUrl(), function (data) {
    if (at !== LOC || !data || !data.current) return;
    lastAir = data.current; lastAirTime = new Date();
    store("air", JSON.stringify({ t: lastAirTime.getTime(), d: lastAir }));
    drawAir();
  }, function () {});
}
function showWeather(data) {
  store("weather", JSON.stringify({ t: new Date().getTime(), d: data }));
  lastWeather = data; lastWeatherTime = new Date(); weatherError = false;
  renderWeather();
}
function renderWeather() {
  var data = lastWeather;
  shownStale = isStale(lastWeatherTime);
  if (!data || !data.current || shownStale) {
    $("nowIcon").innerHTML = "";
    $("nowTemp").innerHTML = "--&deg;";
    $("nowDesc").innerHTML = weatherError ? L().weatherFailed : L().loadingWeather;
    $("nowMeta").innerHTML = "<span id='locName'></span>";
    bindLocName();
    return;
  }
  var cur = data.current, w = wmo(cur.weather_code);
  $("nowIcon").innerHTML = iconImg(w[0]);
  $("nowTemp").innerHTML = Math.round(cur.temperature_2m) + "&deg;";
  $("nowDesc").innerHTML = L().wx[w[1]];
  var dl = data.daily, today = "";
  if (dl && dl.temperature_2m_max) {
    today = L().today + " " + Math.round(dl.temperature_2m_max[0]) + "&deg; / " +
            Math.round(dl.temperature_2m_min[0]) + "&deg;";
    today += "<br>";
  }
  $("nowMeta").innerHTML = "<span id='locName'></span><br>" + today + L().feels + " " +
    Math.round(cur.apparent_temperature) + "&deg; &middot; " + L().humidity + " " + cur.relative_humidity_2m + "%" +
    "<div id='rainRow'></div><div id='airRow'></div>";
  bindLocName();
  drawRain();
  drawAir();
  var t = lastWeatherTime || new Date();
  setStatus(L().weatherUpdated + " " + pad(t.getHours()) + ":" + pad(t.getMinutes()));
}
/* ---------- Rain in the next hours ---------- */
// Finds the next rainy spell: {start, end, chance, open} in ms, null when dry,
// or undefined when there is no hourly data. "open" = still raining at the
// end of the period we look at.
function rainSpell(now) {
  var h = lastWeather && lastWeather.hourly;
  if (!h || !h.time || !h.precipitation_probability || !h.precipitation) return undefined;
  var HOUR = 3600000, limit = now + CONFIG.rain.hours * HOUR;
  var offset = (lastWeather.utc_offset_seconds || 0) * 1000, spell = null, known = false;
  for (var i = 0; i < h.time.length; i++) {
    var m = String(h.time[i]).match(/^(\d+)-(\d+)-(\d+)T(\d+)/);
    if (!m) continue;
    // Each value describes the hour BEFORE its time stamp
    var end = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4]) - offset, start = end - HOUR;
    if (end <= now) continue;
    if (start >= limit) break;
    var chance = h.precipitation_probability[i];
    if (typeof chance !== "number") continue;
    known = true;
    if (chance < CONFIG.rain.minChance || !(h.precipitation[i] >= 0.1)) continue;
    if (!spell) spell = { start: start, end: end, chance: chance };
    else if (start - spell.end <= HOUR) {        // one dry hour does not end a spell
      spell.end = end;
      spell.chance = Math.max(spell.chance, chance);
    } else break;
  }
  if (!known) return undefined;
  if (spell) spell.open = spell.end >= limit;
  return spell;
}
function hourPart(ms) {
  var h = new Date(ms).getHours();
  return h === 0 ? L().midnight : L().dayParts[h < 12 ? 0 : (h < 14 ? 1 : (h < 19 ? 2 : 3))];
}
function hourText(ms) { return (new Date(ms).getHours() % 12 || 12) + " " + hourPart(ms); }
function rainText(now) {          // {text, wet} or null
  var s = rainSpell(now), code = lastWeather.current.weather_code;
  var raining = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
  if (s === undefined) return null;
  if (!s) return raining ? { text: L().rainEasing, wet: true }
                         : { text: L().rainNone + " (" + CONFIG.rain.hours + L().hoursUnit + ")", wet: false };
  var pct = " &middot; " + s.chance + "%";
  if (s.start <= now) return { text: s.open ? L().rainOn : L().rainUntil + " " + hourText(s.end) + pct, wet: true };
  if (s.open) return { text: L().rainFrom + " " + hourText(s.start) + pct, wet: true };
  var from = hourPart(s.start) === hourPart(s.end) ? new Date(s.start).getHours() % 12 || 12 : hourText(s.start);
  return { text: L().rainAt + " " + from + "&ndash;" + hourText(s.end) + pct, wet: true };
}
function drawRain() {
  var el = $("rainRow");
  if (!el) return;
  var r = rainText(new Date().getTime());
  el.innerHTML = r ? "<span class='" + (r.wet ? "chip rain" : "dry") + "'>" + (r.wet ? dropImg() : "") + r.text + "</span>" : "";
}
function aqiLevel(v) {          // US AQI bands (similar to Malaysia's API/IPU bands)
  if (v <= 50) return 0; if (v <= 100) return 1; if (v <= 150) return 2;
  if (v <= 200) return 3; if (v <= 300) return 4; return 5;
}
function uvLevel(v) {
  if (v < 3) return 0; if (v < 6) return 1; if (v < 8) return 2; if (v < 11) return 3; return 4;
}
function drawAir() {
  var el = $("airRow");
  if (!el) return;
  var html = "";
  if (isStale(lastAirTime)) lastAir = null;
  if (lastAir && typeof lastAir.us_aqi === "number") {
    var a = Math.round(lastAir.us_aqi), al = aqiLevel(a);
    html += "<span class='chip lv" + al + "'>" + L().air + " " + a + " &middot; " + L().aqi[al] + "</span>";
  }
  var uv = lastAir && typeof lastAir.uv_index === "number" ? lastAir.uv_index : null, label = L().uv;
  var max = lastWeather && lastWeather.daily && lastWeather.daily.uv_index_max ? lastWeather.daily.uv_index_max[0] : null;
  if ((uv === null || uv < 1) && typeof max === "number") { uv = max; label = L().uvMax; }   // at night show today's peak
  if (typeof uv === "number") {
    var u = Math.round(uv), ul = uvLevel(u);
    html += "<span class='chip lv" + ul + "'>" + label + " " + u + " &middot; " + L().uvLv[ul] + "</span>";
  }
  el.innerHTML = html;
}
function loadCachedWeather() {
  try {
    var c = JSON.parse(load("weather"));
    if (c && c.d) { lastWeather = c.d; lastWeatherTime = new Date(c.t); }
    var a = JSON.parse(load("air"));
    if (a && a.d) { lastAir = a.d; lastAirTime = new Date(a.t); }
  } catch (e) {}
  renderWeather();
}

/* =====================================================================
   METMALAYSIA WARNINGS (api.data.gov.my). Fails silently: if the data
   cannot be loaded or read, no banner is shown.
   ===================================================================== */
var activeAlerts = [], alertsTime = null;

function parseTime(s) {        // "2026-12-20T08:00:00" (Malaysia time) -> Date
  if (!s) return null;
  var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (!m) return null;
  if (/Z$|[+-]\d{2}:?\d{2}$/.test(s)) { var d = new Date(s); return isNaN(d.getTime()) ? null : d; }
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
}
function pick(o, path) {       // reads "a.b" or "a__b"
  var parts = path.split(/\.|__/), v = o;
  for (var i = 0; i < parts.length && v; i++) v = v[parts[i]];
  if (v === undefined && o) v = o[path.replace(".", "__")];
  return v;
}
function asList(data) { return data && data.data && data.data.length !== undefined ? data.data : data; }

function getJsonWithFallback(urls, ok, fail) {
  var i = 0;
  function tryNext() {
    if (i >= urls.length) { fail(); return; }
    getJson(urls[i++], ok, tryNext);
  }
  tryNext();
}

function loadAlerts() {
  var found = { weather: [], quake: [] }, at = LOC;
  function ofType(type) { return activeAlerts.filter(function (a) { return a.type === type; }); }
  // Each feed replaces only its own warnings. A failed request changes nothing,
  // so a warning that is still valid stays on screen.
  function done(type) {
    if (at !== LOC) return;
    alertsTime = new Date();
    activeAlerts = type === "weather" ? found.weather.concat(ofType("quake")) : ofType("weather").concat(found.quake);
    drawAlerts();
  }
  function keep() {}
  var state = stateOf(LOC) || "Sabah";
  var now = new Date();

  if (CONFIG.alerts.weather) {
    getJsonWithFallback(["https://api.data.gov.my/weather/warning?sort=-warning_issue__issued&limit=50",
                         "https://api.data.gov.my/weather/warning?limit=100"], function (data) {
      var list = asList(data);
      if (list && list.length) {
        for (var i = 0; i < list.length; i++) {
          var w = list[i], to = parseTime(w.valid_to);
          if (!to || to < now) continue;
          var text = (w.text_en || "") + " " + (w.text_bm || "") + " " + (w.heading_en || "") + " " + (w.heading_bm || "");
          if (text.toLowerCase().indexOf(state.toLowerCase()) < 0) continue;
          found.weather.push({ type: "weather", until: to,
            heading: { ms: w.heading_bm || pick(w, "warning_issue.title_bm") || "", en: w.heading_en || pick(w, "warning_issue.title_en") || "" },
            text: { ms: w.text_bm || "", en: w.text_en || "" },
            instruction: { ms: w.instruction_bm || "", en: w.instruction_en || "" } });
        }
      }
      done("weather");
    }, keep);
  }
  if (CONFIG.alerts.earthquake) {
    getJsonWithFallback(["https://api.data.gov.my/weather/warning/earthquake?sort=-utcdatetime&limit=30",
                         "https://api.data.gov.my/weather/warning/earthquake?limit=100"], function (data) {
      var list = asList(data);
      if (list && list.length) {
        for (var i = 0; i < list.length; i++) {
          var q = list[i], when = parseTime(q.localdatetime) || parseTime(q.utcdatetime);
          var lat = parseFloat(q.lat), lon = parseFloat(q.lon), mag = parseFloat(q.magdefault);
          if (!when || isNaN(lat) || isNaN(lon)) continue;
          if (now.getTime() - when.getTime() > CONFIG.alerts.earthquakeDays * 86400000) continue;
          var km = Math.round(distanceKm(LOC.lat, LOC.lon, lat, lon));
          if (km > CONFIG.alerts.earthquakeRadiusKm) continue;
          found.quake.push({ type: "quake", when: when,
                             until: new Date(when.getTime() + CONFIG.alerts.earthquakeDays * 86400000), km: km, mag: isNaN(mag) ? null : mag,
                             place: q.location || q.location_original || "" });
        }
        found.quake.sort(function (a, b) { return b.when - a.when; });
        found.quake = found.quake.slice(0, 1);
      }
      done("quake");
    }, keep);
  }
}
function agoText(d) {
  var min = Math.max(1, Math.round((new Date().getTime() - d.getTime()) / 60000));
  if (min < 60) return min + L().minsShort + " " + L().alertAgo;
  if (min < 48 * 60) return Math.round(min / 60) + L().hoursShort + " " + L().alertAgo;
  return Math.round(min / 1440) + L().nDays + " " + L().alertAgo;
}
function alertLine(a) {
  if (a.type === "quake") {
    return "&#9888; <b>" + L().alertQuake + (a.mag ? " M" + a.mag.toFixed(1) : "") + "</b> &middot; " +
           escapeHtml(a.place) + " &middot; " + a.km + " " + L().alertKmFrom + " &middot; " + agoText(a.when);
  }
  var h = a.heading[lang()] || a.heading.ms || a.heading.en;
  return "&#9888; <b>" + L().alertWeather + "</b> &middot; " + escapeHtml(h);
}
function drawAlerts() {
  var el = $("alerts");
  var now = new Date();
  activeAlerts = activeAlerts.filter(function (a) { return a.until > now; });
  applyTheme();
  if (!activeAlerts.length) { el.style.display = "none"; return; }
  el.className = activeAlerts[0].type === "quake" ? "quake" : "";
  el.innerHTML = "<div class='al'>" + alertLine(activeAlerts[0]) +
    (activeAlerts.length > 1 ? " <span>(+" + (activeAlerts.length - 1) + " " + L().alertMore + ")</span>" : "") + "</div>";
  el.style.display = "block";
}
function showAlertDetail() {
  var html = "";
  for (var i = 0; i < activeAlerts.length; i++) {
    var a = activeAlerts[i];
    html += "<div class='dRow'>" + alertLine(a);
    if (a.type === "weather") {
      var t = a.text[lang()] || a.text.ms || a.text.en, ins = a.instruction[lang()] || a.instruction.ms || "";
      html += "<div class='ev'>" + escapeHtml(t) + (ins ? " " + escapeHtml(ins) : "") + "</div>" +
              "<div class='muted'>" + L().alertValid + " " + a.until.getDate() + " " + L().monthsShort[a.until.getMonth()] +
              " " + pad(a.until.getHours()) + ":" + pad(a.until.getMinutes()) + "</div>";
    }
    html += "</div>";
  }
  $("evHead").innerHTML = L().alertsTitle;
  $("detail").innerHTML = html + "<div class='dRow'><span class='btn' id='dBack'>" + L().backToday + "</span></div>";
  showPanel("detail");
  $("dBack").onclick = backToToday;
  armReturn();
}

/* =====================================================================
   CLOCK, NIGHT MODE, STATUS
   ===================================================================== */
var lastDay = -1, lastMin = -1;
function tickClock() {
  var now = new Date();
  var h = now.getHours(), m = now.getMinutes(), s = now.getSeconds(), suffix = "";
  if (!CONFIG.clock24h) { suffix = h < 12 ? L().am : L().pm; h = h % 12; if (h === 0) h = 12; }
  $("time").innerHTML = (CONFIG.clock24h ? pad(h) : h) + ":" + pad(m);
  $("sec").innerHTML = (CONFIG.showSeconds ? pad(s) : "") + suffix;
  $("date").innerHTML = L().days[now.getDay()] + ", " + now.getDate() + " " + L().months[now.getMonth()] + " " + now.getFullYear();
  var hr = now.getHours(), g = hr < 12 ? 0 : (hr < 14 ? 1 : (hr < 19 ? 2 : 3));
  $("greet").innerHTML = L().greet[g] + (hijriText ? " &middot; " + hijriText : "");

  if (now.getDate() !== lastDay) {   // new day
    lastDay = now.getDate();
    drawCalendar(now);
    drawEvents(now);
    ensurePrayer(now);
  }
  if (now.getMinutes() !== lastMin) {
    lastMin = now.getMinutes();
    drawSchool(now);
    drawPrayer(now);
    drawSun(now);
    if (activeAlerts.length) drawAlerts();                               // drop expired warnings
    if (lastWeather && isStale(lastWeatherTime) !== shownStale) renderWeather();
    if (lastWeather && !shownStale) drawRain();
    $("dim").style.opacity = String(CONFIG.dimStrength);
    $("dim").style.display = isNight(now) ? "block" : "none";
    if (nightOn) drawNight();            // new time, new place
  }
  updateNight(now);
}
function setStatus(msg) { $("status").innerHTML = msg; }

/* ---------- Screen protection: night clock and pixel shift ---------- */
var lastTouch = new Date().getTime(), nightOn = false, nightPreview = false;

function isNight(now) {
  var h = now.getHours(), from = CONFIG.dimFrom, until = CONFIG.dimUntil;
  return from > until ? (h >= from || h < until) : (h >= from && h < until);
}
function idleSeconds(now) { return (now.getTime() - lastTouch) / 1000; }
function updateNight(now) {
  var want = nightPreview || (isNight(now) && setting("night") === "on" &&
                              idleSeconds(now) >= CONFIG.nightClockAfterSeconds);
  if (want === nightOn) return;
  nightOn = want;
  $("night").style.display = want ? "block" : "none";
  if (want) drawNight();
}
function wakeFromNight() {
  nightPreview = false;
  lastTouch = new Date().getTime();
  updateNight(new Date());
}
// Small, dim clock in a new random place each time it is drawn (every minute)
function drawNight() {
  var now = new Date(), box = $("nightBox"), html;
  html = "<div class='nTime'>" + fmtTs(now.getTime() / 1000) + "</div>";
  if (nextPrayer) html += "<div>" + nextPrayer.name + " " + fmtTs(nextPrayer.ts) + "</div>";
  if (activeAlerts.length) html += "<div class='nAlert'>" + alertLine(activeAlerts[0]) + "</div>";
  box.innerHTML = html;
  var maxX = Math.max(0, window.innerWidth - box.offsetWidth - 20), maxY = Math.max(0, window.innerHeight - box.offsetHeight - 20);
  var x, y, oldX = box.offsetLeft, oldY = box.offsetTop, tries = 0;
  do {                                     // far enough that the digits do not overlap the old ones
    x = 10 + Math.round(Math.random() * maxX);
    y = 10 + Math.round(Math.random() * maxY);
  } while (Math.abs(y - oldY) < 90 && Math.abs(x - oldX) < box.offsetWidth && ++tries < 20);
  box.style.left = x + "px";
  box.style.top = y + "px";
}
function noteTouch() { if (!nightOn) lastTouch = new Date().getTime(); }

// Shift the layout by up to 8 pixels, but not while someone is using it.
// Only the margins inside the page change, so it never becomes scrollable,
// and text stays sharp on old iPads.
function nudge() {
  if (idleSeconds(new Date()) < 30) return;
  var x = Math.round(Math.random() * 16 - 8), y = Math.round(Math.random() * 16 - 8), w = $("wrap");
  var shift = { paddingLeft: x, paddingRight: -x, paddingTop: y, paddingBottom: -y }, side;
  for (side in shift) w.style[side] = "";
  var css = window.getComputedStyle(w), base = {};
  for (side in shift) base[side] = parseInt(css[side], 10);
  for (side in shift) w.style[side] = Math.max(0, base[side] + shift[side]) + "px";
}

/* =====================================================================
   SETTINGS PANEL (language, theme, location) - saved per device
   ===================================================================== */
function applyStaticText() {
  document.documentElement.lang = lang();
  $("lgSchool").innerHTML = L().legendSchool;
  $("lgPublic").innerHTML = L().legendPublic;
  $("lgEvent").innerHTML = L().legendEvent;
  $("lgHint").innerHTML = L().legendHint;
  $("gear").innerHTML = "&#9881; " + L().settings;
}
function applyTheme() {
  document.body.className = theme() + (activeAlerts.length ? " has-alert" : "") +
                            (CONFIG.clock24h ? "" : " h12");
}
function rerenderAll() {
  applyStaticText();
  applyTheme();
  lastMin = -1; lastDay = -1;
  tickClock();
  if (calSel) showDetail(calSel); else backToToday();
  renderWeather();
  drawAlerts();
  if ($("settings").style.display === "block") openSettings();
}
function optBtn(group, value, label) {
  var on = setting(group) === value ? " on" : "";
  return "<span class='btn opt" + on + "' data-g='" + group + "' data-v='" + value + "'>" + label + "</span>";
}
function openSettings() {
  $("settingsBox").innerHTML =
    "<h3>" + L().settings + "</h3>" +
    "<div class='setRow'><div class='lbl'>" + L().language + "</div>" +
      optBtn("language", "ms", "Bahasa Melayu") + optBtn("language", "en", "English") + "</div>" +
    "<div class='setRow'><div class='lbl'>" + L().theme + "</div>" +
      optBtn("theme", "toy", L().themeToy) + optBtn("theme", "pixel", L().themePixel) +
      optBtn("theme", "cyber", L().themeCyber) + "</div>" +
    "<div class='setRow'><div class='lbl'>" + L().location + "</div>" +
      optBtn("location", "auto", L().locAutoOpt) +
      optBtn("location", "fixed", L().locFixedOpt + " (" + escapeHtml(CONFIG.fixedLocation.prayerZoneName) + ")") + "</div>" +
    "<div class='setRow'><div class='lbl'>" + L().nightClock + " (" + pad(CONFIG.dimFrom) + ":00&ndash;" +
      pad(CONFIG.dimUntil) + ":00)</div>" + optBtn("night", "on", L().on) + optBtn("night", "off", L().off) +
      "<span class='btn opt' id='setPreview'>" + L().preview + "</span></div>" +
    "<span class='btn' id='setClose'>" + L().close + "</span>" +
    "<div class='muted credits'>" + L().dataSources + ": Open-Meteo (CC BY 4.0), JAKIM e-Solat " +
    "(api.waktusolat.app), MetMalaysia (api.data.gov.my)</div>";
  $("settings").style.display = "block";
  $("setClose").onclick = function () { $("settings").style.display = "none"; };
  $("setPreview").onclick = function () { nightPreview = true; updateNight(new Date()); };
}
function settingsTap(e) {
  var el = e.target || e.srcElement;
  if (el === $("settings")) { $("settings").style.display = "none"; return; }   // tap outside closes
  var g = el.getAttribute && el.getAttribute("data-g"), v = el.getAttribute && el.getAttribute("data-v");
  if (!g) return;
  if (g === "location") { setLocationMode(v); openSettings(); return; }
  store("settings." + g, v);
  rerenderAll();
}

/* =====================================================================
   KEEP SCREEN ON (Screen Wake Lock: Chrome on Android)
   ===================================================================== */
var wakeLock = null;
function keepAwake() {
  if (!CONFIG.keepScreenOn || !navigator.wakeLock || wakeLock) return;
  try {
    navigator.wakeLock.request("screen").then(function (l) {
      wakeLock = l;
      l.addEventListener("release", function () { wakeLock = null; });
    }, function () {});
  } catch (e) {}
}

/* =====================================================================
   REFRESH when the device wakes up or Wi-Fi returns (timers are paused
   while a phone sleeps, so data can be hours old)
   ===================================================================== */
function refreshStale() {
  var old = new Date().getTime() - 10 * 60 * 1000;
  if (lastUpdateCheck < old) checkForUpdate();
  if (!lastWeather || lastWeatherTime.getTime() < old) loadWeather();
  if (!alertsTime || alertsTime.getTime() < old) loadAlerts();
  ensurePrayer(new Date());
}

/* =====================================================================
   START
   ===================================================================== */
// Carry over settings saved by older versions of the dashboard
if (!load("settings.location") && load("lokasiMod")) store("settings.location", load("lokasiMod") === "tetap" ? "fixed" : "auto");
try {   // remove storage keys used by older versions
  for (var oi = localStorage.length - 1; oi >= 0; oi--) {
    var ok = localStorage.key(oi);
    if (ok && (ok.indexOf("solat-") === 0 || /^(lokasiGps|lokasiMod|lokasiDitolak|cuaca)$/.test(ok))) localStorage.removeItem(ok);
  }
} catch (e) {}

applyTheme();
applyStaticText();
initLocation();
$("evHead").innerHTML = L().upcoming;
$("cal").onclick = calTap;
$("calPrev").onclick = function () { calMove(-1); };
$("calNext").onclick = function () { calMove(1); };
$("calTitle").onclick = backToToday;
$("alerts").onclick = showAlertDetail;
$("gear").onclick = openSettings;
$("settings").onclick = settingsTap;
$("night").onclick = wakeFromNight;

tickClock();
setInterval(tickClock, 1000);
loadCachedWeather();
loadWeather();
loadAlerts();
setInterval(loadWeather, CONFIG.weatherRefreshMinutes * 60 * 1000);
setInterval(loadAlerts, 30 * 60 * 1000);
setInterval(nudge, 5 * 60 * 1000);
setInterval(function () { ensurePrayer(new Date()); }, 30 * 60 * 1000);
findLocation(false);
setInterval(function () { findLocation(false); }, 30 * 60 * 1000);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") { wakeFromNight(); tickClock(); refreshStale(); findLocation(false); keepAwake(); }
}, false);
window.addEventListener("online", refreshStale, false);
document.addEventListener("touchstart", noteTouch, false);
document.addEventListener("mousemove", noteTouch, false);
document.addEventListener("keydown", noteTouch, false);
window.addEventListener("scroll", noteTouch, false);
window.addEventListener("resize", function () { if (nightOn) drawNight(); }, false);
document.addEventListener("click", keepAwake, false);
keepAwake();
