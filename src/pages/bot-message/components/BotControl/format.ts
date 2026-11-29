const pad = (value: number) => String(value).padStart(2, '0');

const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** "hoy a las 21:05", "mañana a las 03:00" or "el 02/12 a las 09:30", in the admin's own time zone. */
export const formatResumeAt = (resumeAt: string, now: Date) => {
  const date = new Date(resumeAt);
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const days = Math.round((dayStart(date) - dayStart(now)) / 86_400_000);
  if (days === 0) return `hoy a las ${time}`;
  if (days === 1) return `mañana a las ${time}`;
  return `el ${pad(date.getDate())}/${pad(date.getMonth() + 1)} a las ${time}`;
};
