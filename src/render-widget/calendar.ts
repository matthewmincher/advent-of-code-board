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
