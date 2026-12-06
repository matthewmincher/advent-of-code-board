import * as React from "react";
import { Star } from "@mui/icons-material";
import { grey, red } from "@mui/material/colors";

type TotalStarsProps = {
  count: number;
  /** Stars available to the whole team so far. 0 hides the progress bar. */
  possible: number;
};

const TotalStars: React.FC<TotalStarsProps> = ({ count, possible }) => {
  const percent = possible > 0 ? Math.min(100, (count / possible) * 100) : 0;

  return (
    <div
      style={{
        display: "flex",
      }}
    >
      <Star
        fontSize="large"
        style={{
          marginRight: 5,
        }}
        sx={{
          color: red[800],
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
        }}
      >
        <span
          style={{
            fontStyle: "italic",
            fontSize: "80%",
          }}
        >
          Total stars:
        </span>
        <span>
          {count}
          {possible > 0 && (
            <span style={{ color: grey[500] }}> / {possible}</span>
          )}
        </span>
        {possible > 0 && (
          <div
            style={{
              height: 4,
              marginTop: 2,
              marginBottom: 4,
              borderRadius: 2,
              backgroundColor: grey[800],
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${percent}%`,
                height: "100%",
                backgroundColor: red[700],
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default TotalStars;
