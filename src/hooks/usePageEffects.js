import { useEffect, useRef } from "react";
export default function usePageEffects() {
  const barRef = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".rv").forEach((element, i) => {
      element.style.transitionDelay = `${(i % 3) * 90}ms`;
      observer.observe(element);
    });
    function scroll() {
      const height = document.documentElement.scrollHeight - innerHeight;
      if (barRef.current)
        barRef.current.style.width = `${height > 0 ? (scrollY / height) * 100 : 0}%`;
    }
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return barRef;
}
