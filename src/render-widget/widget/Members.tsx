import * as React from "react";
import { Star } from "@mui/icons-material";
import { RankedMember } from "../ranking";

type MembersProps = {
  members: RankedMember[];
};

const Members: React.FC<MembersProps> = ({ members }) => {
  return members.map(({ member, position, tied }) => (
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
      <Star fontSize="small" />
      <span
        style={{
          minWidth: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {member.stars} - {member.name ?? `(anonymous user #${member.id})`}
      </span>
    </div>
  ));
};

export default Members;
