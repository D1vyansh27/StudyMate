import { GEMS } from "../../utils/gems";

// One glowing opal. "locked" shows a dark silhouette.
function Gem({ index, locked = false, size = 72 }) {
  const g = GEMS[index];
  const [a, b, c] = g.hues;
  const style = {
    "--ga": `hsl(${a} 95% 62%)`,
    "--gb": `hsl(${b} 95% 58%)`,
    "--gc": `hsl(${c} 95% 64%)`,
    "--glow": `hsla(${a} 95% 60% / .55)`,
    width: size,
    height: size * 1.25,
    borderRadius: g.shape,
    animationDelay: `${-index * 0.7}s`,
  };
  return (
    <span className={`gem ${locked ? "gem-locked" : ""}`} style={style} aria-hidden="true">
      <span className="gem-shine" />
    </span>
  );
}

export default Gem;
