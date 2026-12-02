// The homepage's festive effects: what they're called and when Auto shows
// them. Shared by the homepage, /manage and its route, so it has no drawing
// code (that's components/Festive/effects.js).
//
// A range is [month, day] to [month, day], inclusive, within one year. The
// first effect with a range covering the day wins.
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
  const match = FESTIVITIES.find(({ ranges }) =>
    ranges.some(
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
