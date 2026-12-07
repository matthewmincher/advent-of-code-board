import {
  Leaderboard,
  LeaderboardMember,
} from "../shared/types/AdventOfCodeLeaderboard";
import { dayDeadline, graceDeadline, releasedDays } from "./calendar";

export type RankedMember = {
  member: LeaderboardMember;
  onDayStars: number;
  /** null for members with no stars: they are not ranked. */
  position: number | null;
  tied: boolean;
  /** Consecutive days, up to today, with a star got by the grace deadline. */
  streak: number;
  /** A day in the streak missed its release day and has no star yet. */
  streakAtRisk: boolean;
  /** Stars (0, 1 or 2) the member has for the current day's puzzle. */
  todayStars: number;
};

/**
 * Count the stars a member got before the next puzzle was released.
 * Day d is released at day1_ts + (d - 1) days, so its deadline is day1_ts + d days.
 * If day1_ts is not known, every member gets 0 and the tiebreak has no effect.
 */
export const countOnDayStars = (
  member: LeaderboardMember,
  day1Ts: number,
): number => {
  if (!day1Ts) {
    return 0;
  }

  let count = 0;

  for (const [day, stars] of Object.entries(member.completion_day_level)) {
    const deadline = dayDeadline(day1Ts, Number(day));

    for (const star of Object.values(stars)) {
      if (Number(star.get_star_ts) < deadline) {
        count++;
      }
    }
  }

  return count;
};

const hasStarBefore = (
  member: LeaderboardMember,
  day: number,
  deadline: number,
): boolean =>
  Object.values(member.completion_day_level[day] ?? {}).some(
    (star) => Number(star.get_star_ts) < deadline,
  );

export type Streak = {
  days: number;
  atRisk: boolean;
};

/**
 * Count consecutive days, back from `today`, on which the member got at
 * least one star. A star counts until the end of the next weekday after
 * release (see graceDeadline), so weekend puzzles are required but can be
 * done on Monday. A day with no star does not break the streak while it
 * can still be done. Once its release day has passed, the streak is at risk.
 */
export const currentStreak = (
  member: LeaderboardMember,
  day1Ts: number,
  today: number,
  now: number,
): Streak => {
  if (!day1Ts || today < 1) {
    return { days: 0, atRisk: false };
  }

  let days = 0;
  let atRisk = false;

  for (let day = today; day >= 1; day--) {
    const graceEnd = graceDeadline(day1Ts, day);

    if (hasStarBefore(member, day, graceEnd)) {
      days++;
    } else if (now < graceEnd) {
      atRisk ||= now >= dayDeadline(day1Ts, day);
    } else {
      break;
    }
  }

  return { days, atRisk: atRisk && days > 0 };
};

const isTied = (a: RankedMember, b: RankedMember) =>
  a.member.stars > 0 &&
  a.member.stars === b.member.stars &&
  a.onDayStars === b.onDayStars;

/**
 * Rank by total stars, then by stars got on the day of release.
 * Members equal on both share a position, with no gaps after a tie
 * (dense ranking: 1, 2, =3, =3, 4).
 * Within a tie, members are listed by official local score (fastest first).
 * Members with no stars are listed last with no position.
 */
export const rankMembers = (
  leaderboard: Leaderboard,
  now: number = Date.now() / 1000,
): RankedMember[] => {
  const day1Ts = Number(leaderboard.day1_ts) || 0;
  const today = releasedDays(leaderboard, now);

  if (!day1Ts) {
    console.warn(
      "Leaderboard has no day1_ts: on-day tiebreak is off, ranking by stars only",
    );
  }

  const ranked: RankedMember[] = Object.values(leaderboard.members)
    .map((member) => {
      const streak = currentStreak(member, day1Ts, today, now);

      return {
        member,
        onDayStars: countOnDayStars(member, day1Ts),
        position: null as number | null,
        tied: false,
        streak: streak.days,
        streakAtRisk: streak.atRisk,
        todayStars: today
          ? Object.keys(member.completion_day_level[today] ?? {}).length
          : 0,
      };
    })
    .sort(
      (a, b) =>
        b.member.stars - a.member.stars ||
        b.onDayStars - a.onDayStars ||
        // Order only, not position: tied members keep a shared position.
        b.member.local_score - a.member.local_score ||
        (a.member.name ?? "").localeCompare(b.member.name ?? "") ||
        Number(a.member.id) - Number(b.member.id),
    );

  ranked.forEach((entry, i) => {
    const previous = ranked[i - 1];
    const next = ranked[i + 1];

    if (entry.member.stars === 0) {
      return;
    }

    entry.position =
      previous && isTied(previous, entry)
        ? previous.position
        : (previous?.position ?? 0) + 1;
    entry.tied =
      (!!previous && isTied(previous, entry)) ||
      (!!next && isTied(entry, next));
  });

  return ranked;
};
