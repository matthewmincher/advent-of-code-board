import { Leaderboard } from "../shared/types/AdventOfCodeLeaderboard";

export const DAY_SECONDS = 24 * 60 * 60;

/** AoC has 25 puzzles up to 2024 and 12 puzzles from 2025. */
export const eventLength = (event: string): number =>
  Number(event) >= 2025 ? 12 : 25;

/**
 * The number of puzzles released at `now` (Unix seconds), which is also
 * the current day. 0 before the event starts or if day1_ts is not known.
 */
export const releasedDays = (leaderboard: Leaderboard, now: number): number => {
  const day1Ts = Number(leaderboard.day1_ts) || 0;

  if (!day1Ts || now < day1Ts) {
    return 0;
  }

  return Math.min(
    Math.floor((now - day1Ts) / DAY_SECONDS) + 1,
    eventLength(leaderboard.event),
  );
};

/** End of the on-day window for `day`: the release of the next puzzle. */
export const dayDeadline = (day1Ts: number, day: number): number =>
  day1Ts + day * DAY_SECONDS;

/**
 * True if `day`'s puzzle is a Saturday or Sunday puzzle. Puzzle day d
 * starts at midnight US Eastern (05:00 UTC) on 1 December + (d - 1) days.
 */
export const isWeekend = (day1Ts: number, day: number): boolean => {
  const start = day1Ts + (day - 1) * DAY_SECONDS;
  const weekday = new Date((start - 5 * 60 * 60) * 1000).getUTCDay();

  return weekday === 0 || weekday === 6;
};

/**
 * Last chance for a star on `day` to count towards a streak: the end of
 * the next weekday's window. Weekend days are never grace days, so
 * Friday, Saturday and Sunday puzzles can all be caught up on Monday.
 */
export const graceDeadline = (day1Ts: number, day: number): number => {
  let next = day + 1;

  while (isWeekend(day1Ts, next)) {
    next++;
  }

  return dayDeadline(day1Ts, next);
};
