import React, { useRef } from "react";
export function Pad() {
  const ref = useRef(),
    drawing = useRef(false);
  function stroke(e, start) {
    const node = ref.current,
      r = node.getBoundingClientRect(),
      ctx = node.getContext("2d"),
      x = ((e.clientX - r.left) * node.width) / r.width,
      y = ((e.clientY - r.top) * node.height) / r.height;
    if (start) {
      node.setPointerCapture(e.pointerId);
      drawing.current = true;
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    if (drawing.current) {
      ctx.strokeStyle = "#372a77";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  return (
    <div className="paper">
      <canvas
        ref={ref}
        width="1400"
        height="1050"
        style={{
          touchAction: "none",
          width: "100%",
          border: "1px solid #bab2de",
          cursor: "crosshair",
        }}
        onPointerDown={(e) => stroke(e, true)}
        onPointerMove={(e) => stroke(e, false)}
        onLostPointerCapture={() => (drawing.current = false)}
      />
      <button
        onClick={() => ref.current.getContext("2d").clearRect(0, 0, 1400, 1050)}
      >
        清空草稿
      </button>
    </div>
  );
}
