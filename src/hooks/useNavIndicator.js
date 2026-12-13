import { useLayoutEffect, useState } from "react";

/* Finds the link marked data-nav={key} inside the nav and returns the position for a pill
   that sits behind it. Change the key and the pill slides across (the slide itself is a CSS transition). */
export default function useNavIndicator(navRef, key) {
  const [box, setBox] = useState({ x: 0, w: 0, show: false });

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;
    const measure = () => {
      const el = key ? nav.querySelector(`[data-nav="${key}"]`) : null;
      if (!el || el.offsetParent === null) {
        setBox((b) => ({ ...b, show: false }));
        return;
      }
      setBox({ x: el.offsetLeft, w: el.offsetWidth, show: true });
    };
    measure();
    window.addEventListener("resize", measure);
    // fonts can load after the first measure and change link widths
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [navRef, key]);

  return {
    className: box.show ? "nav-ind nav-ind-on" : "nav-ind",
    style: { width: box.w, transform: `translateX(${box.x}px)` },
  };
}
