const padTwoDigits = (value: number) => String(value).padStart(2, '0');

export function toLocalDateString(date: Date): string {
  const month = padTwoDigits(date.getMonth() + 1);
  const day = padTwoDigits(date.getDate());
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}
