import { useEffect, useState } from "react";
import { GEMS } from "../../utils/gems";
import Gem from "./Gem";

// Dark rock shards that wrap the gem, then burst outward when it breaks open.
const SHARDS = Array.from({ length: 24 }, (_, i) => {
  const core = i >= 22;
  const outer = i >= 8 && !core;
  const n = outer ? 14 : 8;
  const k = outer ? i - 8 : i;
  const a = (k / n) * Math.PI * 2 + (outer ? 0.2 : 0);
  const r = core ? 0 : outer ? 88 : 40;
  const size = core ? 150 : outer ? 104 : 118;
  const s = (x) => Math.abs(Math.sin(i * 12.9898 + x * 78.233));
  const pts = [0, 1, 2, 3, 4]
    .map((p) => {
      const ang = (p / 5) * Math.PI * 2 + s(p) * 0.6;
      const rad = 38 + s(p + 9) * 14;
      return `${(50 + Math.cos(ang) * rad).toFixed(1)}% ${(50 + Math.sin(ang) * rad).toFixed(1)}%`;
    })
    .join(", ");
  return {
    key: i,
    style: {
      width: size,
      height: size,
      left: `calc(50% + ${Math.cos(a) * r}px - ${size / 2}px)`,
      top: `calc(50% + ${Math.sin(a) * r * 1.15}px - ${size / 2}px)`,
      clipPath: `polygon(${pts})`,
      "--rot0": `${Math.round(s(3) * 60 - 30)}deg`,
      "--dx": `${Math.cos(a) * (230 + s(5) * 120)}px`,
      "--dy": `${Math.sin(a) * (260 + s(6) * 140) + 60}px`,
      "--rot": `${Math.round((s(7) - 0.5) * 520)}deg`,
      "--d": `${(s(8) * 0.25).toFixed(2)}s`,
      "--shade": `${Math.round(14 + s(2) * 22)}%`,
    },
  };
});

// Full-screen "opening" for a newly earned gem. Tap to continue through the steps.
function GemReveal({ index, replay = false, onClose }) {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const gem = GEMS[index];

  useEffect(() => {
    if (step !== 2) return undefined;
    const t = setTimeout(() => setStep(3), 2300);
    return () => clearTimeout(t);
  }, [step]);

  const next = () => {
    if (leaving) return;
    if (step < 3) setStep(step + 1);
    else {
      setLeaving(true);
      setTimeout(onClose, 900);
    }
  };

  const text = [
    { a: "Something is inside…", b: replay ? "Your gem is waiting." : "You earned something rare." },
    { a: "Closer...", b: "" },
    { a: "Your focus is like this too.", b: "" },
    { a: gem.name, b: index === 0 ? "A free welcome gift. Study 10 hours to earn the next one." : `Dimmed by noise and everything pulling at you, then polished by ${index * 10} hours of focus.` },
  ][step];

  return (
    <div className={`gr gr-s${step} ${leaving ? "gr-leave" : ""}`} onClick={next} role="dialog" aria-modal="true" aria-label="Opening your gem">
      <div className="gr-text" key={step}>
        <p className={step === 3 ? "gr-title" : "gr-line"}>{text.a}</p>
        {text.b && <p className="gr-sub">{text.b}</p>}
      </div>

      <div className="gr-stage">
        <div className="gr-glow" style={{ "--glow": `hsl(${gem.hues[0]} 90% 60%)` }} />
        <div className="gr-gem"><Gem index={index} size={150} /></div>
        <div className="gr-rock" aria-hidden="true">
          {SHARDS.map((sh) => <span key={sh.key} className="gr-shard" style={sh.style} />)}
        </div>
      </div>

      <p className="gr-tap">{step === 3 ? "TAP TO COLLECT" : step === 2 ? "" : "TAP TO CONTINUE"}</p>
    </div>
  );
}

export default GemReveal;
