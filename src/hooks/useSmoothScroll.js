import { useEffect } from "react";

// Inertial "smooth" scrolling for the welcome page, the same idea Premotio gets from the Lenis library:
// the mouse wheel moves a target position, and every frame the page glides a fraction of the way there.
// Off on touch screens, small screens and for people who ask for reduced motion (they keep normal scrolling).
export default function useSmoothScroll({ lerp = 0.1, wheelMultiplier = 1 } = {}) {
  useEffect(() => {
    const ok =
      window.matchMedia("(pointer: fine)").matches &&
      window.matchMedia("(min-width: 1025px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ok) return undefined;

    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    let current = window.scrollY;
    let target = current;
    let frame = 0;
    let last = 0;
    let gliding = false;

    const maxScroll = () => root.scrollHeight - window.innerHeight;

    const tick = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      // Frame-rate independent easing: the same feel at 60 Hz and 144 Hz
      current += (target - current) * (1 - Math.exp(-lerp * 60 * dt));
      if (Math.abs(target - current) < 0.5) current = target;
      gliding = true;
      window.scrollTo(0, current);
      if (current !== target) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        last = 0;
        // let the browser's own scroll event settle before we listen to it again
        requestAnimationFrame(() => { gliding = false; });
      }
    };

    const onWheel = (e) => {
      if (e.ctrlKey || e.defaultPrevented) return; // pinch zoom
      // A scrollable box inside the page (a list, a menu) keeps its own scrolling
      for (let el = e.target; el && el !== document.body; el = el.parentElement) {
        const style = getComputedStyle(el);
        if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) return;
      }
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      target = Math.max(0, Math.min(maxScroll(), target + e.deltaY * unit * wheelMultiplier));
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Keyboard, scrollbar dragging and anchor links move the page directly: follow them
    const onScroll = () => {
      // During a glide the page should sit where we put it; if it is somewhere else, the person
      // moved it another way (End key, scrollbar, a link), so stop gliding and follow them.
      if (gliding && Math.abs(window.scrollY - current) < 3) return;
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      gliding = false;
      current = target = window.scrollY;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      root.style.scrollBehavior = previousBehavior;
    };
  }, [lerp, wheelMultiplier]);
}
