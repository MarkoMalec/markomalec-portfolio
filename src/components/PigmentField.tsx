"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

/* A continuous, engraved ribbon. Folds and ink lines are evaluated on the
   GPU, with no textures or 3D library. SVG is the no-WebGL artwork. */
const VERT = `
attribute vec2 a_surface;
uniform vec2 u_view;
uniform vec2 u_mouse;
uniform float u_time;
uniform float u_engaged;
uniform float u_variant;
varying vec2 v_surface;
varying vec3 v_position;

void main() {
  float t = a_surface.x * 6.2831853;
  float phase = u_variant * 0.31;
  float twist = t + 0.55 + phase + sin(u_time * 0.26) * 0.16;
  float radius = a_surface.y * (0.46 + 0.06 * sin(t * 3.0 + phase));
  vec3 p = vec3(
    (1.94 + radius * cos(twist)) * cos(t),
    (0.24 + radius * cos(twist)) * sin(t),
    0.62 * sin(t) + radius * sin(twist)
  );
  p.y += 0.12 * sin(t * 2.0 + phase);

  // Quiet breathing, damped parallax and a local lift under the pointer.
  float rx = -0.20 + sin(u_time * 0.19) * 0.07 + u_mouse.y * u_engaged * 0.14;
  float ry = -0.08 + u_mouse.x * u_engaged * 0.12;
  p.yz = mat2(cos(rx), -sin(rx), sin(rx), cos(rx)) * p.yz;
  p.xz = mat2(cos(ry), -sin(ry), sin(ry), cos(ry)) * p.xz;
  p.y *= 1.45;
  // Turn the wide composition into a diagonal study on portrait screens.
  float portrait = 1.0 - smoothstep(1.3, 2.4, u_view.x / u_view.y);
  float rz = portrait * 0.42;
  p.xy = mat2(cos(rz), -sin(rz), sin(rz), cos(rz)) * p.xy;
  vec2 delta = p.xy - u_mouse * u_view;
  float influence = exp(-dot(delta, delta) * 2.0) * u_engaged;
  p.z += influence * 0.30;
  p.xy += delta * influence * 0.12;
  p.y += influence * u_mouse.y * 0.13;
  v_surface = a_surface;
  v_position = p;
  float perspective = 1.0 - p.z * 0.12;
  gl_Position = vec4(p.xy / u_view, -p.z * 0.18, perspective);
}
`;

const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec3 u_tint;
uniform vec3 u_paper;
uniform vec3 u_ink;
uniform float u_lines;
varying vec2 v_surface;
varying vec3 v_position;

void main() {
  vec3 normal = normalize(cross(dFdx(v_position), dFdy(v_position)));
  if (normal.z < 0.0) normal = -normal;
  float light = max(dot(normal, normalize(vec3(-0.35, 0.65, 1.0))), 0.0);
  float depth = smoothstep(-0.9, 0.9, v_position.z);
  float grazing = pow(1.0 - abs(normal.z), 1.6);

  // Antialiased intaglio rules. Subpixel lines resolve to average coverage.
  float coordinate = (v_surface.y * 0.5 + 0.5) * u_lines;
  float distanceToLine = abs(fract(coordinate - 0.5) - 0.5);
  float aa = max(fwidth(coordinate) * 0.65, 0.025);
  float line = 1.0 - smoothstep(0.22 - aa, 0.22 + aa, distanceToLine);
  line = mix(line, 0.44, smoothstep(0.65, 1.5, fwidth(coordinate)));
  vec3 ink = mix(u_ink, u_tint, 0.58 + light * 0.36);
  vec3 stock = mix(u_paper, u_tint, 0.02 + grazing * 0.09 + (1.0 - depth) * 0.07);
  vec3 color = mix(stock, ink, line * (0.83 + 0.17 * depth));
  float edge = smoothstep(0.977, 0.997, abs(v_surface.y));
  color = mix(color, ink, edge * 0.72);
  gl_FragColor = vec4(color, 1.0);
}
`;

const SEGMENTS = 256;
const ROWS = 48;

const UNIFORM_NAMES = [
  "view",
  "mouse",
  "time",
  "engaged",
  "variant",
  "tint",
  "paper",
  "ink",
  "lines",
] as const;

type UniformName = (typeof UNIFORM_NAMES)[number];

type PigmentFieldProps = {
  tint?: string;
  reduced?: boolean;
  variant?: number;
  index?: string;
  className?: string;
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  const full =
    clean.length === 3 ? [...clean].map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "";
    gl.deleteShader(shader);
    throw new Error(log || "Shader compilation failed");
  }
  return shader;
}

function createMesh() {
  const vertices = new Float32Array((SEGMENTS + 1) * (ROWS + 1) * 2);
  const indices = new Uint16Array(SEGMENTS * ROWS * 6);
  let vertex = 0;
  let index = 0;
  for (let x = 0; x <= SEGMENTS; x++) {
    for (let y = 0; y <= ROWS; y++) {
      vertices[vertex++] = x / SEGMENTS;
      vertices[vertex++] = (y / ROWS) * 2 - 1;
      if (x < SEGMENTS && y < ROWS) {
        const a = x * (ROWS + 1) + y;
        const b = a + ROWS + 1;
        indices.set([a, b, a + 1, b, b + 1, a + 1], index);
        index += 6;
      }
    }
  }
  return { vertices, indices };
}

function RibbonFallback() {
  return (
    <svg
      className="mobile:rotate-[24deg] mobile:scale-[1.08] mobile:[&>path:nth-child(even)]:hidden pointer-events-none absolute inset-0 block h-full w-full group-data-[rendered=true]:invisible"
      viewBox="0 0 1200 400"
      fill="none"
    >
      {Array.from({ length: 54 }, (_, i) => {
        const d = i / 53;
        return (
          <path
            key={i}
            d={`M ${110 + d * 38} ${206 + d * 37} C ${40 + d * 35} ${38 + d * 120}, ${442 - d * 58} ${31 + d * 47}, ${630 - d * 46} ${166 + d * 46} S ${1120 - d * 8} ${339 - d * 180}, ${1080 - d * 24} ${181 - d * 40} C ${1032 - d * 28} ${17 + d * 26}, ${796 - d * 42} ${94 + d * 108}, ${594 - d * 20} ${218 + d * 49} S ${180 + d * 35} ${380 - d * 36}, ${110 + d * 38} ${206 + d * 37}`}
            stroke="currentColor"
            strokeWidth="0.85"
          />
        );
      })}
    </svg>
  );
}

export default function PigmentField({
  tint = "#C8320F",
  reduced = false,
  variant = 0,
  index = "01",
  className = "",
}: PigmentFieldProps) {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);
  const [contextVersion, setContextVersion] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const field = fieldRef.current;
    if (!canvas || !field) return undefined;
    setRendered(false);
    let gl!: WebGLRenderingContext;
    let program!: WebGLProgram;
    let vertexShader!: WebGLShader;
    let fragmentShader!: WebGLShader;
    let vertexBuffer!: WebGLBuffer;
    let indexBuffer!: WebGLBuffer;
    const release = () => {
      if (!gl || gl.isContextLost()) return;
      if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
      if (indexBuffer) gl.deleteBuffer(indexBuffer);
      if (program) gl.deleteProgram(program);
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
    };

    try {
      gl = canvas.getContext("webgl", {
        antialias: true,
        alpha: false,
        powerPreference: "low-power",
      })!;
      if (!gl?.getExtension("OES_standard_derivatives")) return undefined;
      vertexShader = compile(gl, gl.VERTEX_SHADER, VERT);
      fragmentShader = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      program = gl.createProgram()!;
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(program) ?? "";
        throw new Error(log || "Shader link failed");
      }
      gl.useProgram(program);
      const mesh = createMesh();
      vertexBuffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
      indexBuffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
      const location = gl.getAttribLocation(program, "a_surface");
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.DEPTH_TEST);
    } catch (error) {
      if (process.env.NODE_ENV !== "production")
        console.warn("[PigmentField]", error);
      release();
      return undefined;
    }

    const uniforms = Object.fromEntries(
      UNIFORM_NAMES.map(
        (name) => [name, gl.getUniformLocation(program, `u_${name}`)] as const,
      ),
    ) as Record<UniformName, WebGLUniformLocation | null>;
    const style = getComputedStyle(field);
    const paper = hexToRgb(style.getPropertyValue("--paper") || "#f0ede6");
    gl.clearColor(...paper, 1);
    gl.uniform3fv(uniforms.paper, paper);
    gl.uniform3fv(
      uniforms.ink,
      hexToRgb(style.getPropertyValue("--ink") || "#14110f"),
    );
    gl.uniform3fv(uniforms.tint, hexToRgb(tint));
    gl.uniform1f(uniforms.variant, variant);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0, engaged: 0, target: 0 };
    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let visible = false;
    let lost = false;
    let disposed = false;
    const draw = () => {
      if (lost || disposed) return;
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform2f(uniforms.mouse, mouse.x, mouse.y);
      gl.uniform1f(uniforms.engaged, mouse.engaged);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, SEGMENTS * ROWS * 6, gl.UNSIGNED_SHORT, 0);
    };
    const resize = () => {
      if (lost || disposed) return;
      const rect = field.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const aspect = rect.width / rect.height;
      const viewX = Math.max(2.65, aspect * 0.93);
      gl.uniform2f(uniforms.view, viewX, viewX / aspect);
      gl.uniform1f(uniforms.lines, rect.width < 600 ? 42 : 60);
      draw();
    };
    const loop = (now: number) => {
      frame = 0;
      const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 1 / 60;
      previous = now;
      elapsed += dt;
      const follow = 1 - Math.exp(-dt * 5);
      mouse.x += (mouse.tx - mouse.x) * follow;
      mouse.y += (mouse.ty - mouse.y) * follow;
      mouse.engaged += (mouse.target - mouse.engaged) * follow;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const syncPlayback = () => {
      const shouldPlay =
        !reduced && visible && !document.hidden && !lost && !disposed;
      if (shouldPlay && !frame) {
        previous = 0;
        frame = requestAnimationFrame(loop);
      } else if (!shouldPlay && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const leave = () => {
      mouse.target = 0;
    };
    const move = (event: PointerEvent) => {
      if (reduced || event.pointerType === "touch") return;
      const rect = field.getBoundingClientRect();
      mouse.tx = ((event.clientX - rect.left) / rect.width) * 3 - 1;
      mouse.ty = 1 - ((event.clientY - rect.top) / rect.height) * 2;
      mouse.target = 1;
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      setRendered(false);
      syncPlayback();
    };
    const onContextRestored = () => {
      if (!disposed) setContextVersion((version) => version + 1);
    };
    const onVisibility = () => {
      if (document.hidden) leave();
      syncPlayback();
    };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      if (!visible) leave();
      syncPlayback();
    });
    ro.observe(field);
    io.observe(field);
    field.addEventListener("pointermove", move, { passive: true });
    field.addEventListener("pointerleave", leave);
    field.addEventListener("pointercancel", leave);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    resize();
    setRendered(true);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerleave", leave);
      field.removeEventListener("pointercancel", leave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      // Resources from a lost context are already invalid after restoration.
      if (!lost) release();
      // React can reuse this canvas immediately; do not force context loss.
    };
  }, [tint, reduced, variant, contextVersion]);

  return (
    <div
      ref={fieldRef}
      className={`group mobile:mx-[calc(var(--gutter)*-0.5)] mobile:min-h-[16rem] relative isolate min-h-[clamp(18rem,30vw,26rem)] min-w-0 text-[var(--pigment-tint)] ${className}`}
      style={{ "--pigment-tint": tint } as CSSProperties}
      data-rendered={rendered}
      data-motion={!reduced && rendered}
      aria-hidden="true"
    >
      <RibbonFallback />
      <canvas
        ref={canvasRef}
        className="motion-safe:ease-site-out-quart pointer-events-none absolute inset-0 block h-full w-full opacity-0 group-data-[rendered=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-[700ms]"
      />
      <div className="gap-s4 font-site-mono tracking-site-caps text-tertiary-ink wdth-reset mobile:inset-x-[calc(var(--gutter)*0.5)] pointer-events-none absolute inset-x-0 bottom-0 flex justify-between text-[0.5625rem] leading-none font-normal uppercase">
        <span>
          Fig. {index} <span className="mx-[0.8em] opacity-50">/</span> Form in
          motion
        </span>
        <span className="fine:motion-safe:group-data-[motion=true]:inline hidden">
          Move to explore <span>↗</span>
        </span>
      </div>
    </div>
  );
}
