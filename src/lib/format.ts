const dfShort = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dfMonthYear = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
});

export function formatEventDate(iso: string): string {
  return dfShort.format(new Date(iso + "T12:00:00"));
}

export function formatMonthTitle(year: number, monthIndex: number): string {
  return dfMonthYear.format(new Date(year, monthIndex, 1));
}
