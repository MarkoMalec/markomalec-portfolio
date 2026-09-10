/**
 * Paper grain. An inline SVG turbulence baked into a data URI so it costs
 * one paint and zero requests. Static — animating noise is a frame-budget
 * fire for no narrative gain.
 */
const NOISE = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220">
     <filter id="n">
       <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
       <feColorMatrix type="saturate" values="0"/>
     </filter>
     <rect width="220" height="220" filter="url(#n)" opacity="0.42"/>
   </svg>`,
)}`;

export default function Grain() {
  return (
    <div
      className="pointer-events-none fixed -inset-1/2 z-[var(--z-grain)] h-[200%] w-[200%] bg-size-[220px_220px] bg-repeat opacity-34 mix-blend-multiply will-change-auto motion-reduce:hidden"
      aria-hidden="true"
      style={{ backgroundImage: `url("${NOISE}")` }}
    />
  );
}
