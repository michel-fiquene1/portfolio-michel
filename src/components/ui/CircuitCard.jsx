import { useRef } from "react";
function pattern(index) {
  let seed = index * 37 + 11;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from(
    {
      length: 4,
    },
    (_, i) => {
      const y = 18 + i * 38 + random() * 12;
      const length1 = 60 + random() * 90,
        length2 = 30 + random() * 70;
      const y1 = Math.max(
        8,
        Math.min(152, y + (random() > 0.5 ? 1 : -1) * (10 + random() * 18)),
      );
      const x1 = 320 - length1,
        x2 = x1 - length2;
      return {
        d: `M320 ${y.toFixed(1)}H${x1.toFixed(1)}V${y1.toFixed(1)}H${x2.toFixed(1)}`,
        x: x2.toFixed(1),
        y: y1.toFixed(1),
      };
    },
  );
}
export default function CircuitCard({ index, className, mark, children }) {
  const ref = useRef(null);
  function move(event) {
    const card = ref.current,
      rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left,
      y = event.clientY - rect.top;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    card.style.setProperty("--hue", (270 - (x / rect.width) * 235).toFixed(0));
    card.style.setProperty("--sp", ".22");
    if (
      event.pointerType === "mouse" &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches
    ) {
      const a = (y / rect.height - 0.5) * -7,
        g = (x / rect.width - 0.5) * 7;
      card.style.rotate =
        a || g
          ? `${a.toFixed(2)} ${g.toFixed(2)} 0 ${Math.hypot(a, g).toFixed(2)}deg`
          : "none";
    }
  }
  function leave() {
    ref.current.style.rotate = "none";
    ref.current.style.setProperty("--sp", "0");
    ref.current.style.removeProperty("--mx");
    ref.current.style.removeProperty("--my");
  }
  return (
    <div
      ref={ref}
      className={className}
      data-m={mark}
      onPointerMove={move}
      onPointerLeave={leave}
      onTransitionEnd={(event) => {
        if (event.target === ref.current && event.propertyName === "opacity")
          ref.current.style.transitionDelay = "0ms";
      }}
    >
      <svg
        className="zap"
        viewBox="0 0 320 160"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
      >
        {pattern(index).map((p, i) => (
          <g key={i}>
            <path className="tr" pathLength="1" d={p.d} />
            <circle className="nd" cx={p.x} cy={p.y} r="2.6" />
          </g>
        ))}
      </svg>
      {children}
    </div>
  );
}
