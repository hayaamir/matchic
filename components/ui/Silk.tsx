"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import { logoRibbonPath } from "./Ribbon";
import { fragmentShader, vertexShader } from "./silkShader";

type SilkProps = {
  className?: string;
  // Width of the ribbon as a share of the smaller side of the canvas.
  thickness?: number;
  // Drawn in a box of 120 by 40, like the logo.
  path?: string;
};

const pointCount = 420;
const shadowReach = 1.5;
const valuesPerPoint = 8;

const samplePath = (d: string) => {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  return Array.from({ length: pointCount }, (_, i) => {
    const { x, y } = path.getPointAtLength((length * i) / (pointCount - 1));
    return { x: (x - 2) / 116, y: (y - 2) / 36 };
  });
};

const createProgram = (gl: WebGLRenderingContext) => {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

// The ribbon of the Matchic logo as live, pale satin. It ties itself on arrival, breathes,
// and leans away from the pointer. Without WebGL the background simply stays plain.
export const Silk = ({ className, thickness = 0.11, path = logoRibbonPath }: SilkProps) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: true, alpha: true });
    const program = gl && createProgram(gl);
    if (!canvas || !gl || !program) return;

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    ["position", "fabric"].forEach((name, i) => {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 16, i * 8);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const sizeUniform = gl.getUniformLocation(program, "size");

    const line = samplePath(path);
    const vertices = new Float32Array(pointCount * valuesPerPoint);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, force: 0 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let start = 0;

    const draw = (time: number) => {
      const t = time / 1000;
      const arrival = still ? 1 : Math.min(1, t / 1.8);
      const shown = Math.max(2, Math.ceil(pointCount * (1 - (1 - arrival) ** 3)));
      const half = Math.min(width, height) * thickness * 0.5;

      const points = line.map((p, i) => {
        let x = p.x * (width + half * 5) - half * 2.5;
        let y = half * 1.4 + p.y * (height - half * 2.8) + Math.sin(i * 0.02 + t * 0.7) * height * 0.016;
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / 240) ** 2 * pointer.force;
        x += dx * near * 0.18;
        y += dy * near * 0.18;
        return { x, y };
      });

      const bends = points.map((p, i) => {
        // A wide stencil keeps the ribbon smooth around the tight turns.
        const before = points[Math.max(0, i - 7)];
        const after = points[Math.min(pointCount - 1, i + 7)];
        const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
        const turn = Math.atan2(
          (p.x - before.x) * (after.y - p.y) - (p.y - before.y) * (after.x - p.x),
          (p.x - before.x) * (after.x - p.x) + (p.y - before.y) * (after.y - p.y)
        );
        return {
          normal: { x: -(after.y - before.y) / length, y: (after.x - before.x) / length },
          turn,
          radius: length / 2 / Math.max(Math.abs(turn), 0.001),
        };
      });
      // Like real satin, the ribbon gathers where it turns sharply.
      const limits = bends.map((_, i) => Math.min(half, ...bends.slice(Math.max(0, i - 8), i + 9).map((bend) => bend.radius * 0.92)));

      points.forEach((p, i) => {
        const { normal, turn, radius } = bends[i];
        const nearby = limits.slice(Math.max(0, i - 24), i + 25);
        const limit = nearby.reduce((sum, value) => sum + value, 0) / nearby.length;
        const twist = i * 0.0165 + Math.sin(t * 0.31 + i * 0.006) * 0.75 + 0.4;
        const reach = limit * (0.7 + 0.3 * Math.cos(twist * 2 + 0.6));
        const inner = Math.min(reach * shadowReach, Math.max(radius * 0.98, reach));
        const left = turn > 0 ? inner : reach * shadowReach;
        const right = turn > 0 ? reach * shadowReach : inner;
        vertices.set(
          [
            p.x + normal.x * left, p.y + normal.y * left, left / reach, twist,
            p.x - normal.x * right, p.y - normal.y * right, -right / reach, twist,
          ],
          i * valuesPerPoint
        );
      });

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, shown * 2);
      pointer.force *= 0.975;
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(sizeUniform, width, height);
      if (still) draw(0);
    };
    const loop = (now: number) => {
      start ||= now;
      draw(now - start);
      frame = requestAnimationFrame(loop);
    };
    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.force = 1;
    };

    const size = new ResizeObserver(resize);
    size.observe(canvas);
    resize();
    if (still) return () => size.disconnect();

    // Off screen the ribbon rests, so it does not drain the battery.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    visible.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      visible.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [thickness, path]);

  return <canvas ref={ref} aria-hidden="true" className={cn("pointer-events-none block", className)} />;
};
