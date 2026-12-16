const padTwoDigits = (value: number) => String(value).padStart(2, '0');

export function toLocalDateString(date: Date): string {
  const month = padTwoDigits(date.getMonth() + 1);
  const day = padTwoDigits(date.getDate());
  return `${date.getFullYear()}-${month}-${day}`;
}
