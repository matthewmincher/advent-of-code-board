import {
  Leaderboard,
  LeaderboardMember,
} from "../shared/types/AdventOfCodeLeaderboard";

const DAY_SECONDS = 24 * 60 * 60;

export type RankedMember = {
  member: LeaderboardMember;
  onDayStars: number;
  /** null for members with no stars: they are not ranked. */
  position: number | null;
  tied: boolean;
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
    const deadline = day1Ts + Number(day) * DAY_SECONDS;

    for (const star of Object.values(stars)) {
      if (Number(star.get_star_ts) < deadline) {
        count++;
      }
    }
  }

  return count;
};

const isTied = (a: RankedMember, b: RankedMember) =>
  a.member.stars > 0 &&
  a.member.stars === b.member.stars &&
  a.onDayStars === b.onDayStars;

/**
 * Rank by total stars, then by stars got on the day of release.
 * Members equal on both share a position (1, 2, =3, =3, 5).
 * Within a tie, members are listed by official local score (fastest first).
 * Members with no stars are listed last with no position.
 */
export const rankMembers = (leaderboard: Leaderboard): RankedMember[] => {
  const day1Ts = Number(leaderboard.day1_ts) || 0;

  if (!day1Ts) {
    console.warn(
      "Leaderboard has no day1_ts: on-day tiebreak is off, ranking by stars only",
    );
  }

  const ranked: RankedMember[] = Object.values(leaderboard.members)
    .map((member) => ({
      member,
      onDayStars: countOnDayStars(member, day1Ts),
      position: null as number | null,
      tied: false,
    }))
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
      previous && isTied(previous, entry) ? previous.position : i + 1;
    entry.tied =
      (!!previous && isTied(previous, entry)) ||
      (!!next && isTied(entry, next));
  });

  return ranked;
};
