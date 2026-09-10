import * as THREE from "three";
import shaders from "~/components/heroFluidShaders";
import type { ShaderSource } from "~/components/heroFluidShaders";

export type HeroFluidConfig = {
  simResolution: number;
  dyeResolution: number;
  curl: number;
  pressureIterations: number;
  velocityDissipation: number;
  dyeDissipation: number;
  splatRadius: number;
  forceStrength: number;
  pressureDecay: number;
  threshold: number;
  edgeSoftness: number;
  inkColor: number;
};

type ResolvedConfig = Omit<HeroFluidConfig, "inkColor"> & {
  inkColor: THREE.Color;
};

type DoubleTarget = {
  read: THREE.WebGLRenderTarget;
  write: THREE.WebGLRenderTarget;
  swap(): void;
};

type TargetSize = { w: number; h: number };

type Pointer = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  moved: boolean;
  inside: boolean;
};

type MaterialName =
  | "splat"
  | "advection"
  | "divergence"
  | "curl"
  | "vorticity"
  | "pressure"
  | "gradientSubtract"
  | "clear"
  | "display";

type Materials = Record<MaterialName, THREE.ShaderMaterial>;

type Uniforms = Record<string, THREE.IUniform>;

export class HeroFluidSimulation {
  canvas: HTMLCanvasElement;
  element: HTMLElement;
  config: ResolvedConfig;
  frame: number;
  visible: boolean;
  lost: boolean;
  disposed: boolean;
  lastTime: number;
  idleTime: number;
  mouse: Pointer;
  simTexel: THREE.Vector2;
  tick: (now: number) => void;

  width!: number;
  height!: number;
  dpr!: number;
  renderer!: THREE.WebGLRenderer;
  scene!: THREE.Scene;
  camera!: THREE.OrthographicCamera;
  quad!: THREE.Mesh;
  material!: Materials;
  simSize!: TargetSize;
  dyeSize!: TargetSize;
  velocity!: DoubleTarget;
  dye!: DoubleTarget;
  pressure!: DoubleTarget;
  divergence!: THREE.WebGLRenderTarget;
  curl!: THREE.WebGLRenderTarget;
  resizeObserver!: ResizeObserver;
  intersectionObserver!: IntersectionObserver;
  onMove!: (event: PointerEvent) => void;
  onLeave!: () => void;
  onVisibility!: () => void;
  onContextLost!: (event: Event) => void;
  onContextRestored!: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    element: HTMLElement,
    config: HeroFluidConfig,
  ) {
    this.canvas = canvas;
    this.element = element;
    this.config = { ...config, inkColor: new THREE.Color(config.inkColor) };
    this.frame = 0;
    this.visible = false;
    this.lost = false;
    this.disposed = false;
    this.lastTime = 0;
    this.idleTime = 0;
    this.mouse = {
      x: 0,
      y: 0,
      velocityX: 0,
      velocityY: 0,
      moved: false,
      inside: false,
    };
    this.simTexel = new THREE.Vector2();
    this.tick = this._tick.bind(this);
    try {
      this._setupRenderer();
      this._setupMaterials();
      this._setupScene();
      this.resize();
      this._setupInput();
      this._setupObservers();
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  _setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    this.renderer.setClearColor(0x000000, 0);
    if (!this.renderer.extensions.has("EXT_color_buffer_float")) {
      throw new Error("Floating-point fluid render targets are unavailable");
    }
  }

  _setupScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      this.material.display,
    );
    // The full-screen vertex shader owns positioning; no scene culling needed.
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  _setupTargets() {
    const { simResolution: simRes, dyeResolution: dyeRes } = this.config;
    const aspect = this.width / this.height;
    const options = {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      stencilBuffer: false,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    };

    const single = (w: number, h: number) =>
      new THREE.WebGLRenderTarget(w, h, options);
    const double = (w: number, h: number): DoubleTarget => ({
      read: single(w, h),
      write: single(w, h),
      swap() {
        [this.read, this.write] = [this.write, this.read];
      },
    });

    // Resolution caps the long edge on portrait screens as well as desktop.
    const size = (resolution: number): TargetSize => ({
      w: Math.max(1, Math.round(resolution * Math.min(aspect, 1))),
      h: Math.max(1, Math.round(resolution / Math.max(aspect, 1))),
    });
    this.simSize = size(simRes);
    this.dyeSize = size(dyeRes);
    this.simTexel.set(1 / this.simSize.w, 1 / this.simSize.h);

    this.velocity = double(this.simSize.w, this.simSize.h);
    this.dye = double(this.dyeSize.w, this.dyeSize.h);
    this.divergence = single(this.simSize.w, this.simSize.h);
    this.curl = single(this.simSize.w, this.simSize.h);
    this.pressure = double(this.simSize.w, this.simSize.h);
    this._clearTargets();
  }

  _targets(): THREE.WebGLRenderTarget[] {
    return [
      this.velocity?.read,
      this.velocity?.write,
      this.dye?.read,
      this.dye?.write,
      this.divergence,
      this.curl,
      this.pressure?.read,
      this.pressure?.write,
    ].filter((target): target is THREE.WebGLRenderTarget => Boolean(target));
  }

  _clearTargets() {
    for (const target of this._targets()) {
      this.renderer.setRenderTarget(target);
      this.renderer.clear();
    }
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
  }

  resize(force = false) {
    if (this.disposed || this.lost) return;
    const { width, height } = this.element.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    if (!width || !height) return;
    if (
      !force &&
      width === this.width &&
      height === this.height &&
      dpr === this.dpr
    )
      return;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    for (const target of this._targets()) target.dispose();
    this._setupTargets();
    this._resetPointer();
  }

  _setupMaterials() {
    const make = ([vert, frag]: ShaderSource, uniforms: Uniforms) =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms,
        depthTest: false,
        depthWrite: false,
        blending: THREE.NoBlending,
        toneMapped: false,
      });
    const tex = (): THREE.IUniform => ({ value: null });
    const num = (v = 0): THREE.IUniform => ({ value: v });
    const vec2 = (): THREE.IUniform => ({ value: new THREE.Vector2() });

    this.material = {
      splat: make(shaders.splat, {
        uTarget: tex(),
        aspectRatio: num(),
        radius: num(),
        color: { value: new THREE.Vector3() },
        point: { value: new THREE.Vector2() },
      }),
      advection: make(shaders.advection, {
        uVelocity: tex(),
        uSource: tex(),
        texelSize: vec2(),
        dt: num(),
        dissipation: num(),
      }),
      divergence: make(shaders.divergence, {
        uVelocity: tex(),
        texelSize: vec2(),
      }),
      curl: make(shaders.curl, { uVelocity: tex(), texelSize: vec2() }),
      vorticity: make(shaders.vorticity, {
        uVelocity: tex(),
        uCurl: tex(),
        texelSize: vec2(),
        curlStrength: num(),
        dt: num(),
      }),
      pressure: make(shaders.pressure, {
        uPressure: tex(),
        uDivergence: tex(),
        texelSize: vec2(),
      }),
      gradientSubtract: make(shaders.gradientSubtract, {
        uPressure: tex(),
        uVelocity: tex(),
        texelSize: vec2(),
      }),
      clear: make(shaders.clear, { uTexture: tex(), value: num() }),
      display: make(shaders.display, {
        uTexture: tex(),
        threshold: num(),
        edgeSoftness: num(),
        inkColor: { value: new THREE.Color() },
      }),
    };
  }

  _setupInput() {
    this.onMove = (event: PointerEvent) => {
      if (
        event.pointerType === "touch" ||
        this.lost ||
        !this.visible ||
        document.hidden
      )
        return;
      const rect = this.element.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const mouse = this.mouse;
      if (mouse.inside) {
        mouse.velocityX = THREE.MathUtils.clamp(
          mouse.velocityX + (x - mouse.x) * this.config.forceStrength,
          -1000,
          1000,
        );
        mouse.velocityY = THREE.MathUtils.clamp(
          mouse.velocityY + (y - mouse.y) * this.config.forceStrength,
          -1000,
          1000,
        );
      }
      mouse.x = x;
      mouse.y = y;
      mouse.inside = true;
      this.mouse.moved = true;
      this.idleTime = 0;
      this._wake();
    };
    this.onLeave = () => {
      this.mouse.inside = false;
    };
    this.element.addEventListener("pointermove", this.onMove, {
      passive: true,
    });
    this.element.addEventListener("pointerleave", this.onLeave);
    this.element.addEventListener("pointercancel", this.onLeave);
  }

  _setupObservers() {
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.element);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry!.isIntersecting;
      if (!this.visible) this._pause();
    });
    this.intersectionObserver.observe(this.element);
    this.onVisibility = () => {
      if (document.hidden) this._pause();
    };
    this.onContextLost = (event: Event) => {
      event.preventDefault();
      this.lost = true;
      this.canvas.style.visibility = "hidden";
      this._pause();
      // Detach Three's resource listeners while the old context is lost.
      // Disposing those handles after restoration would target a new context.
      this._disposeResources();
    };
    this.onContextRestored = () => {
      if (this.disposed) return;
      this.lost = false;
      this.resize(true);
      this.canvas.style.visibility = "";
    };
    document.addEventListener("visibilitychange", this.onVisibility);
    this.canvas.addEventListener("webglcontextlost", this.onContextLost);
    this.canvas.addEventListener(
      "webglcontextrestored",
      this.onContextRestored,
    );
  }

  _resetPointer() {
    Object.assign(this.mouse, {
      inside: false,
      moved: false,
      velocityX: 0,
      velocityY: 0,
    });
  }

  _pause() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.lastTime = 0;
    this._resetPointer();
    if (!this.lost) this._clearTargets();
  }

  _wake() {
    if (
      !this.frame &&
      !this.disposed &&
      !this.lost &&
      this.visible &&
      !document.hidden
    ) {
      this.lastTime = 0;
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  _pass(
    material: THREE.ShaderMaterial,
    target?: THREE.WebGLRenderTarget | null,
  ) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target ?? null);
    this.renderer.render(this.scene, this.camera);
  }

  _set(material: THREE.ShaderMaterial, values: Record<string, unknown>) {
    Object.entries(values).forEach(
      ([key, val]) => (material.uniforms[key]!.value = val),
    );
    return material;
  }

  _splat(x: number, y: number, velocityX: number, velocityY: number) {
    const { material: m, velocity: vel, dye, width, height, config: c } = this;
    this._set(m.splat, {
      aspectRatio: width / height,
      point: new THREE.Vector2(x / width, 1 - y / height),
      radius: c.splatRadius / 100,
    });

    this._set(m.splat, {
      uTarget: vel.read.texture,
      color: new THREE.Vector3(velocityX, -velocityY, 0),
    });
    this._pass(m.splat, vel.write);
    vel.swap();

    this._set(m.splat, {
      uTarget: dye.read.texture,
      color: new THREE.Vector3(3, 3, 3),
    });
    this._pass(m.splat, dye.write);
    dye.swap();
  }

  _simulate(dt: number) {
    const {
      material: m,
      velocity: vel,
      dye,
      divergence: div,
      curl,
      pressure: pres,
      config: c,
    } = this;
    const simTexel = this.simTexel;

    this._pass(
      this._set(m.curl, { uVelocity: vel.read.texture, texelSize: simTexel }),
      curl,
    );
    this._pass(
      this._set(m.vorticity, {
        uVelocity: vel.read.texture,
        uCurl: curl.texture,
        texelSize: simTexel,
        curlStrength: c.curl,
        dt,
      }),
      vel.write,
    );
    vel.swap();
    this._pass(
      this._set(m.divergence, {
        uVelocity: vel.read.texture,
        texelSize: simTexel,
      }),
      div,
    );
    this._pass(
      this._set(m.clear, {
        uTexture: pres.read.texture,
        value: Math.pow(c.pressureDecay, dt * 60),
      }),
      pres.write,
    );
    pres.swap();

    this._set(m.pressure, { uDivergence: div.texture, texelSize: simTexel });
    for (let i = 0; i < c.pressureIterations; i++) {
      m.pressure.uniforms.uPressure!.value = pres.read.texture;
      this._pass(m.pressure, pres.write);
      pres.swap();
    }

    this._pass(
      this._set(m.gradientSubtract, {
        uPressure: pres.read.texture,
        uVelocity: vel.read.texture,
        texelSize: simTexel,
      }),
      vel.write,
    );
    vel.swap();

    this._set(m.advection, {
      uVelocity: vel.read.texture,
      uSource: vel.read.texture,
      texelSize: simTexel,
      dt,
      dissipation: Math.pow(c.velocityDissipation, dt * 60),
    });
    this._pass(m.advection, vel.write);
    vel.swap();

    this._set(m.advection, {
      uVelocity: vel.read.texture,
      uSource: dye.read.texture,
      // Velocity is measured in simulation cells for both advection passes.
      texelSize: simTexel,
      dissipation: Math.pow(c.dyeDissipation, dt * 60),
    });
    this._pass(m.advection, dye.write);
    dye.swap();
  }

  _render() {
    this._pass(
      this._set(this.material.display, {
        uTexture: this.dye.read.texture,
        threshold: this.config.threshold,
        edgeSoftness: this.config.edgeSoftness,
        inkColor: this.config.inkColor,
      }),
      null,
    );
  }

  _tick(now: number) {
    this.frame = 0;
    if (this.disposed || this.lost || !this.visible || document.hidden) return;
    // Bound the expensive pressure solve to 60 Hz, even on fast displays.
    if (this.lastTime && now - this.lastTime < 1000 / 60 - 1) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    const dt = this.lastTime
      ? Math.min((now - this.lastTime) / 1000, 0.033)
      : 1 / 60;
    this.lastTime = now;
    this.idleTime += dt;
    if (this.mouse.moved) {
      this._splat(
        this.mouse.x,
        this.mouse.y,
        this.mouse.velocityX,
        this.mouse.velocityY,
      );
      this.mouse.moved = false;
      this.mouse.velocityX = 0;
      this.mouse.velocityY = 0;
    }
    this._simulate(dt);
    this._render();
    if (this.idleTime < 3) this.frame = requestAnimationFrame(this.tick);
    else this._pause();
  }

  _disposeResources() {
    for (const target of this._targets()) target.dispose();
    for (const material of Object.values<THREE.ShaderMaterial>(
      this.material || {},
    ))
      material.dispose();
    this.quad?.geometry.dispose();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    this.element.removeEventListener("pointermove", this.onMove);
    this.element.removeEventListener("pointerleave", this.onLeave);
    this.element.removeEventListener("pointercancel", this.onLeave);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.canvas.removeEventListener("webglcontextlost", this.onContextLost);
    this.canvas.removeEventListener(
      "webglcontextrestored",
      this.onContextRestored,
    );
    this._disposeResources();
    if (this.renderer) {
      if (!this.lost) {
        this.renderer.setRenderTarget(null);
        this.renderer.clear();
      }
      this.renderer.dispose();
    }
    this.canvas.style.visibility = "";
  }
}
