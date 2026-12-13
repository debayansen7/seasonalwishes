/** Hand-drawn snowflakes and stars scattered behind the hero (decorative). */
export default function Doodles() {
  const flake = "M12 2v20M2 12h20M5 5l14 14M19 5L5 19";
  const star = "M12 2l2.6 6.6L21 9.3l-5 4.4 1.6 7L12 17l-5.6 3.7 1.6-7-5-4.4 6.4-.7z";
  const items: [string, number, number, number, number, string][] = [
    [flake, 4, 10, 34, -8, "#0f3d2e"], [star, 44, 6, 26, 12, "#d7263d"], [flake, 90, 14, 28, 20, "#0f3d2e"],
    [star, 8, 78, 22, -14, "#f2b632"], [flake, 52, 88, 22, 6, "#d7263d"], [star, 94, 70, 30, -6, "#0f3d2e"],
  ];
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="none">
      {items.map(([d, x, y, s, r, c], i) => (
        <svg key={i} x={`${x}%`} y={`${y}%`} width={s} height={s} viewBox="0 0 24 24" overflow="visible">
          <path d={d} fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${r} 12 12)`} />
        </svg>
      ))}
    </svg>
  );
}
