import * as React from "react";
import { LocalFireDepartment, Star } from "@mui/icons-material";
import { amber, deepOrange, grey } from "@mui/material/colors";
import { RankedMember } from "../ranking";

/** Gold: both parts of today's puzzle. Silver: one part. Dim: none yet. */
const todayStarColour = [grey[700], grey[400], amber[500]];

/** Show the streak only from this many days, to keep rows short. */
const MIN_STREAK = 2;

/** Orange: streak is safe. Grey: at risk (a missed day can still be caught up). */
const streakColour = (atRisk: boolean) =>
  atRisk ? grey[500] : deepOrange[400];

type MembersProps = {
  members: RankedMember[];
};

const Members: React.FC<MembersProps> = ({ members }) => {
  return members.map(
    ({ member, position, tied, streak, streakAtRisk, todayStars }) => (
      <div
        key={member.id}
        style={{
          whiteSpace: "nowrap",
          display: "flex",
          alignItems: "center",
        }}
      >
        <span
          style={{
            minWidth: 28,
            textAlign: "right",
            marginRight: 4,
          }}
        >
          {position !== null && (tied ? "=" : "")}
          {position}
        </span>
        <Star fontSize="small" sx={{ color: todayStarColour[todayStars] }} />
        <span
          style={{
            minWidth: "2ch",
            textAlign: "right",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {member.stars}
        </span>
        {/* Always rendered, so names stay aligned when a streak is hidden. */}
        <span
          style={{
            minWidth: "calc(1em + 2ch)",
            textAlign: "right",
            marginLeft: 4,
            fontVariantNumeric: "tabular-nums",
            color: streakColour(streakAtRisk),
          }}
        >
          {streak >= MIN_STREAK && (
            <>
              <LocalFireDepartment
                fontSize="inherit"
                sx={{
                  color: streakColour(streakAtRisk),
                  verticalAlign: "-2px",
                }}
              />
              {streak}
            </>
          )}
        </span>
        <span
          style={{
            minWidth: 0,
            marginLeft: 4,
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          - {member.name ?? `(anonymous user #${member.id})`}
        </span>
      </div>
    ),
  );
};

export default Members;
