const MS_PER_NIGHT = 1000 * 60 * 60 * 24;

export function nightsBetween(checkIn: string, checkOut: string): number {
  const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.round(diff / MS_PER_NIGHT);
}
