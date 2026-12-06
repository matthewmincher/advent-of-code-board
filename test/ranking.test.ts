import { countOnDayStars, rankMembers } from "../src/render-widget/ranking";
import {
  Leaderboard,
  LeaderboardMember,
} from "../src/shared/types/AdventOfCodeLeaderboard";

const DAY = 24 * 60 * 60;
const DAY1 = 1733029200; // 2024-12-01 05:00 UTC

// stars: { day: [star1 offset from that day's release, star2 offset?] }
const member = (
  id: string,
  name: string,
  stars: Record<number, number[]>,
): LeaderboardMember => {
  const completion_day_level: LeaderboardMember["completion_day_level"] = {};
  let total = 0;

  for (const [day, offsets] of Object.entries(stars)) {
    completion_day_level[day] = {};
    offsets.forEach((offset, i) => {
      const ts = String(DAY1 + (Number(day) - 1) * DAY + offset);
      completion_day_level[day][String(i + 1)] = {
        star_index: 0,
        get_star_ts: ts,
      };
      total++;
    });
  }

  return {
    id,
    name,
    stars: total,
    last_star_ts: "0",
    global_score: 0,
    local_score: 0,
    completion_day_level,
  };
};

const board = (...members: LeaderboardMember[]): Leaderboard => ({
  event: "2024",
  owner_id: "1",
  day1_ts: DAY1,
  members: Object.fromEntries(members.map((m) => [m.id, m])),
});

describe("countOnDayStars", () => {
  it("counts stars got before the next puzzle release", () => {
    const m = member("1", "A", { 1: [60, DAY - 1], 2: [DAY, DAY + 60] });
    expect(countOnDayStars(m, DAY1)).toBe(2);
  });

  it("returns 0 when day1_ts is unknown", () => {
    const m = member("1", "A", { 1: [60] });
    expect(countOnDayStars(m, 0)).toBe(0);
  });
});

describe("rankMembers", () => {
  it("ranks by stars first, even over on-day stars", () => {
    const late = member("1", "Late", { 1: [2 * DAY, 2 * DAY], 2: [DAY * 2] });
    const prompt = member("2", "Prompt", { 1: [60, 120] });

    const ranked = rankMembers(board(prompt, late));
    expect(ranked.map((r) => r.member.name)).toEqual(["Late", "Prompt"]);
  });

  it("breaks equal stars by on-day stars, not by speed", () => {
    const fast = member("1", "Fast", { 1: [60, 2 * DAY] });
    const evening = member("2", "Evening", { 1: [20 * 3600, 23 * 3600] });

    const ranked = rankMembers(board(fast, evening));
    expect(ranked.map((r) => [r.member.name, r.position, r.tied])).toEqual([
      ["Evening", 1, false],
      ["Fast", 2, false],
    ]);
  });

  it("gives members equal on both counts a shared position", () => {
    const a = member("1", "Bea", { 1: [60, 120] });
    const b = member("2", "Ali", { 1: [20 * 3600, 23 * 3600] });
    const c = member("3", "Cal", { 1: [60] });

    const ranked = rankMembers(board(a, b, c));
    expect(ranked.map((r) => [r.member.name, r.position, r.tied])).toEqual([
      ["Ali", 1, true],
      ["Bea", 1, true],
      ["Cal", 3, false],
    ]);
  });

  it("orders tied members by local score but keeps the shared position", () => {
    const slow = { ...member("1", "Ali", { 1: [60, 120] }), local_score: 5 };
    const fast = { ...member("2", "Bea", { 1: [30, 60] }), local_score: 9 };
    const other = { ...member("3", "Cal", { 1: [60] }), local_score: 50 };

    const ranked = rankMembers(board(slow, fast, other));
    expect(ranked.map((r) => [r.member.name, r.position, r.tied])).toEqual([
      ["Bea", 1, true],
      ["Ali", 1, true],
      ["Cal", 3, false],
    ]);
  });

  it("gives members with no stars no position and no tie", () => {
    const a = member("1", "Ali", { 1: [60] });
    const b = member("2", "Bea", {});
    const c = member("3", "Cal", {});

    const ranked = rankMembers(board(a, b, c));
    expect(ranked.map((r) => [r.member.name, r.position, r.tied])).toEqual([
      ["Ali", 1, false],
      ["Bea", null, false],
      ["Cal", null, false],
    ]);
  });
});
