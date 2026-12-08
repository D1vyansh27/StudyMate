import { useEffect, useRef, useState } from "react";
import { GEMS } from "../../utils/gems";
import Gem from "./Gem";
import RockCanvas from "./RockCanvas";

// Full-screen "opening" for a newly earned gem. Tap to continue through the steps.
function GemReveal({ index, replay = false, onClose }) {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const gem = GEMS[index];
  const stageRef = useRef(null);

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

      <div className="gr-stage" ref={stageRef}>
        <div className="gr-glow" style={{ "--glow": `hsl(${gem.hues[0]} 90% 60%)` }} />
        <div className="gr-gem"><Gem index={index} size={150} /></div>
        <div className="gr-flash" style={{ "--glow": `hsl(${gem.hues[0]} 90% 70%)` }} />
      </div>
      <RockCanvas step={step} hue={gem.hues[0]} stageRef={stageRef} />

      <p className="gr-tap">{step === 3 ? "TAP TO COLLECT" : step === 2 ? "" : "TAP TO CONTINUE"}</p>
    </div>
  );
}

export default GemReveal;
