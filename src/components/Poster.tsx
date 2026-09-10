/**
 * Generated project posters.
 *
 * Deliberately not stock photography: each project gets a deterministic
 * geometric composition drawn from its own tint. Five distinct layouts so
 * no two rows in the index look alike. Replace with real project imagery
 * by swapping this component for an <img> — the aspect ratios match.
 */
type PosterProps = {
  tint?: string;
  index?: string;
  title?: string;
  variant?: number;
};

export default function Poster({
  tint = "#C8320F",
  index = "01",
  title = "",
  variant = 0,
}: PosterProps) {
  const v = Number(variant) % 5;
  const paper = "#F6F4EF";
  const ink = "#14110F";

  return (
    <svg
      viewBox="0 0 400 500"
      className="block h-full w-full"
      role="img"
      aria-label={`${title} — generated cover`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="500" fill={paper} />

      {v === 0 && (
        <>
          <circle cx="200" cy="250" r="150" fill={tint} />
          <rect x="0" y="248" width="400" height="4" fill={paper} />
          <rect
            x="40"
            y="40"
            width="120"
            height="1"
            fill={ink}
            opacity="0.35"
          />
        </>
      )}

      {v === 1 && (
        <>
          <path d="M0 500 L0 180 L400 60 L400 500 Z" fill={tint} />
          <circle cx="300" cy="120" r="44" fill={paper} />
          <rect
            x="0"
            y="330"
            width="400"
            height="1"
            fill={paper}
            opacity="0.6"
          />
        </>
      )}

      {v === 2 && (
        <>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect
              key={i}
              x="34"
              y={70 + i * 52}
              width={332 - i * 44}
              height="26"
              fill={tint}
              opacity={1 - i * 0.11}
            />
          ))}
        </>
      )}

      {v === 3 && (
        <>
          <rect x="0" y="0" width="400" height="500" fill={tint} />
          <circle cx="200" cy="200" r="118" fill={paper} />
          <rect x="82" y="330" width="236" height="2" fill={paper} />
          <rect
            x="82"
            y="352"
            width="150"
            height="2"
            fill={paper}
            opacity="0.6"
          />
        </>
      )}

      {v === 4 && (
        <>
          <path d="M200 40 L360 460 L40 460 Z" fill={tint} />
          <rect
            x="0"
            y="300"
            width="400"
            height="200"
            fill={tint}
            opacity="0.25"
          />
          <circle cx="200" cy="200" r="6" fill={paper} />
        </>
      )}

      <text
        x="34"
        y="466"
        fill={v === 3 ? paper : ink}
        opacity="0.75"
        fontFamily="var(--font-mono)"
        fontSize="15"
        letterSpacing="2.2"
      >
        {index}
      </text>
    </svg>
  );
}
