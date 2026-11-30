import type { DaySchedule } from "@/types";

export interface StoreOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

const DAY_NAMES = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map((n) => Number.parseInt(n, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

function formatHourShort(time: string): string {
  const [h, m] = time.split(":");
  if (!h) return time;
  const hour = Number.parseInt(h, 10);
  if (!m || m === "00") return `${hour}h`;
  return `${hour}h${m}`;
}

function getNowInTimezone(timezone: string, now: Date): { dayOfWeek: number; minutes: number } {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const weekdayStr = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
    const hourStr = parts.find((p) => p.type === "hour")?.value ?? "00";
    const minuteStr = parts.find((p) => p.type === "minute")?.value ?? "00";

    const map: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const h = Number.parseInt(hourStr, 10) % 24;
    const m = Number.parseInt(minuteStr, 10);
    return {
      dayOfWeek: map[weekdayStr] ?? now.getDay(),
      minutes: h * 60 + m,
    };
  } catch {
    return {
      dayOfWeek: now.getDay(),
      minutes: now.getHours() * 60 + now.getMinutes(),
    };
  }
}

export function getStoreOpenStatus(
  hours: DaySchedule[],
  timezone: string,
  now: Date = new Date()
): StoreOpenStatus {
  if (!hours || hours.length === 0) {
    return {
      isOpen: true,
      label: "Consulte os horários",
      detail: "Horários não informados",
    };
  }

  const { dayOfWeek, minutes } = getNowInTimezone(timezone, now);
  const byDay = new Map<number, DaySchedule>();
  for (const h of hours) {
    byDay.set(h.day_of_week, h);
  }

  // 1. Verificar se estamos dentro de um intervalo que começou ontem e atravessou a meia-noite
  const prevDay = (dayOfWeek + 6) % 7;
  const prevSchedule = byDay.get(prevDay);
  if (prevSchedule && !prevSchedule.is_closed && !prevSchedule.is_24h) {
    for (const interval of prevSchedule.intervals) {
      const openMin = parseTimeToMinutes(interval.open);
      const closeMin = parseTimeToMinutes(interval.close);
      if (closeMin < openMin && minutes < closeMin) {
        return {
          isOpen: true,
          label: "Aberto agora",
          detail: `Fecha às ${formatHourShort(interval.close)}`,
        };
      }
    }
  }

  // 2. Verificar o dia atual
  const todaySchedule = byDay.get(dayOfWeek);
  if (todaySchedule && !todaySchedule.is_closed) {
    if (todaySchedule.is_24h) {
      return {
        isOpen: true,
        label: "Aberto agora",
        detail: "Aberto 24 horas",
      };
    }

    const sortedIntervals = [...todaySchedule.intervals].sort(
      (a, b) => parseTimeToMinutes(a.open) - parseTimeToMinutes(b.open)
    );

    for (const interval of sortedIntervals) {
      const openMin = parseTimeToMinutes(interval.open);
      const closeMin = parseTimeToMinutes(interval.close);

      if (closeMin > openMin) {
        if (minutes >= openMin && minutes < closeMin) {
          return {
            isOpen: true,
            label: "Aberto agora",
            detail: `Fecha às ${formatHourShort(interval.close)}`,
          };
        }
      } else if (closeMin < openMin) {
        // Atravessa a meia-noite
        if (minutes >= openMin) {
          return {
            isOpen: true,
            label: "Aberto agora",
            detail: `Fecha às ${formatHourShort(interval.close)}`,
          };
        }
      }
    }

    // Ainda vai abrir hoje?
    const nextToday = sortedIntervals.find((i) => parseTimeToMinutes(i.open) > minutes);
    if (nextToday) {
      return {
        isOpen: false,
        label: "Fechado agora",
        detail: `Abre hoje às ${formatHourShort(nextToday.open)}`,
      };
    }
  }

  // 3. Procurar próxima abertura nos próximos 7 dias
  for (let offset = 1; offset <= 7; offset += 1) {
    const checkDay = (dayOfWeek + offset) % 7;
    const sched = byDay.get(checkDay);
    if (!sched || sched.is_closed) continue;

    if (sched.is_24h) {
      const dayLabel = offset === 1 ? "amanhã" : `na ${DAY_NAMES[checkDay]}`;
      return {
        isOpen: false,
        label: "Fechado agora",
        detail: `Abre ${dayLabel} (24h)`,
      };
    }

    if (sched.intervals.length > 0) {
      const first = [...sched.intervals].sort(
        (a, b) => parseTimeToMinutes(a.open) - parseTimeToMinutes(b.open)
      )[0];
      const dayLabel = offset === 1 ? "amanhã" : DAY_NAMES[checkDay];
      return {
        isOpen: false,
        label: "Fechado agora",
        detail: `Abre ${dayLabel} às ${formatHourShort(first.open)}`,
      };
    }
  }

  return {
    isOpen: false,
    label: "Fechado agora",
    detail: "Sem horário de abertura definido",
  };
}

export function createDefaultHours(): DaySchedule[] {
  return [1, 2, 3, 4, 5, 6, 0].map((day) => ({
    day_of_week: day,
    is_closed: day === 0,
    is_24h: false,
    intervals:
      day === 0
        ? []
        : day === 6
          ? [{ open: "09:00", close: "13:00" }]
          : [{ open: "08:00", close: "18:00" }],
  }));
}
