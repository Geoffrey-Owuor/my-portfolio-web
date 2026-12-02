// The homepage's festive effects: what they're called and when Auto shows
// them. Shared by the homepage, /manage and its route, so it has no drawing
// code (that's components/Festive/effects.js).
//
// A range is [month, day] to [month, day], inclusive, within one year; `on`
// is for dates that move. The first effect covering the day wins, so a single
// day goes above a range that includes it. An effect with neither is only
// ever chosen by hand: its dates follow a calendar we don't calculate.
//
// `costume` is what HeroBot wears with it.

// Easter Sunday, by the anonymous Gregorian algorithm.
const easterSunday = (year) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
};

// Whole days from `from` to `to`, by their local calendar days.
const daysBetween = (from, to) =>
  (Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) -
    Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) /
  86400000;

// Good Friday to Easter Monday.
const isEasterWeekend = (date) => {
  const offset = daysBetween(easterSunday(date.getFullYear()), date);
  return offset >= -2 && offset <= 1;
};

// The 256th day of the year.
const isProgrammersDay = (date) =>
  daysBetween(new Date(date.getFullYear(), 0, 1), date) === 255;

export const FESTIVITIES = [
  {
    id: "snow",
    label: "Snowfall",
    when: "1 to 11 December",
    ranges: [
      [
        [12, 1],
        [12, 11],
      ],
    ],
  },
  {
    id: "kenya",
    label: "Kenyan ribbons",
    when: "1 June, 20 October, 12 December",
    ranges: [
      [
        [6, 1],
        [6, 1],
      ],
      [
        [10, 20],
        [10, 20],
      ],
      [
        [12, 12],
        [12, 12],
      ],
    ],
  },
  {
    id: "lights",
    label: "Fairy lights",
    when: "13 to 23 December",
    ranges: [
      [
        [12, 13],
        [12, 23],
      ],
    ],
  },
  {
    id: "christmas",
    label: "Christmas",
    when: "24 to 26 December",
    costume: "hat",
    ranges: [
      [
        [12, 24],
        [12, 26],
      ],
    ],
  },
  {
    id: "fireworks",
    label: "New Year fireworks",
    when: "31 December, 1 January",
    ranges: [
      [
        [12, 31],
        [12, 31],
      ],
      [
        [1, 1],
        [1, 1],
      ],
    ],
  },
  {
    id: "hearts",
    label: "Hearts",
    when: "14 February",
    ranges: [
      [
        [2, 14],
        [2, 14],
      ],
    ],
  },
  {
    id: "easter",
    label: "Easter",
    when: "Good Friday to Easter Monday",
    on: isEasterWeekend,
  },
  {
    id: "code",
    label: "Code confetti",
    when: "Programmers' Day (12 or 13 September)",
    on: isProgrammersDay,
  },
  {
    id: "jacaranda",
    label: "Jacaranda petals",
    when: "1 to 30 October, except the 20th",
    ranges: [
      [
        [10, 1],
        [10, 30],
      ],
    ],
  },
  {
    id: "halloween",
    label: "Halloween",
    when: "31 October",
    costume: "spooky",
    ranges: [
      [
        [10, 31],
        [10, 31],
      ],
    ],
  },
  { id: "confetti", label: "Confetti", when: "When you choose it" },
  { id: "diyas", label: "Diyas (Diwali)", when: "When you choose it" },
  {
    id: "crescent",
    label: "Crescent and stars (Eid)",
    when: "When you choose it",
  },
  {
    id: "lanterns",
    label: "Red lanterns (Lunar New Year)",
    when: "When you choose it",
  },
];

export const getFestivity = (id) =>
  FESTIVITIES.find((festivity) => festivity.id === id) ?? null;

// mode: "off", "auto" or an effect's id. until: the last day ("YYYY-MM-DD")
// a chosen effect shows, or null for no end.
export const DEFAULT_FESTIVITY = { mode: "auto", until: null };

const isDay = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

// The setting as it should be stored, or null when it isn't a valid one. Only
// a chosen effect has an end date.
export const parseFestivity = (value) => {
  const mode = value?.mode;
  const until = value?.until ?? null;
  if (mode === "off" || mode === "auto") return { mode, until: null };
  if (!getFestivity(mode)) return null;
  if (until !== null && !isDay(until)) return null;
  return { mode, until };
};

const twoDigits = (n) => String(n).padStart(2, "0");

// The date's own local calendar day, as "YYYY-MM-DD".
export const localDay = (date) =>
  `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;

const dayNumber = ([month, day]) => month * 100 + day;

const scheduledOn = (date) => {
  const today = dayNumber([date.getMonth() + 1, date.getDate()]);
  const match = FESTIVITIES.find(
    ({ ranges, on }) =>
      on?.(date) ||
      ranges?.some(
        ([from, to]) => today >= dayNumber(from) && today <= dayNumber(to),
      ),
  );
  return match?.id ?? null;
};

// The effect `setting` shows on `date`, by that date's local calendar, or
// null for none.
export const activeFestivity = (setting, date) => {
  if (!setting || setting.mode === "off") return null;
  if (setting.mode === "auto") return scheduledOn(date);
  if (setting.until && localDay(date) > setting.until) return null;
  return getFestivity(setting.mode)?.id ?? null;
};
