import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import { buildSecurityCore, CoreFinishId, CoreLayerId, SecurityCoreHandle } from './securityCoreBuilder';

type CameraPresetId = 'iso' | 'top' | 'hero';

const LAYER_INFO: { id: CoreLayerId; label: string; color: string; detail: string }[] = [
  { id: 'perimeter', label: 'Perimeter', color: '#4B5842', detail: 'Input validation, headers & boundary checks' },
  { id: 'network', label: 'Network / TLS', color: '#6E9AB2', detail: 'Encrypted transport & packet inspection' },
  { id: 'auth', label: 'Auth & Rules', color: '#586670', detail: 'Least-privilege Firestore & session policies' },
  { id: 'data', label: 'Core Data', color: '#8EA07F', detail: 'Private submissions & application records' },
];

const CAMERA_PRESETS: Record<CameraPresetId, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  iso: { pos: [5.4, 4.1, 6.2], target: [0, 1.85, 0], label: 'Isometric' },
  top: { pos: [0.2, 8.8, 1.8], target: [0, 1.6, 0], label: 'Plan' },
  hero: { pos: [3.2, 1.9, 5.2], target: [0, 1.95, 0], label: 'Low Hero' },
};

const FINISH_OPTIONS: { id: CoreFinishId; label: string; swatch: string }[] = [
  { id: 'architectural', label: 'Olive / Sky', swatch: '#6E9AB2' },
  { id: 'monolith', label: 'Monolith', swatch: '#2C2E2B' },
  { id: 'blueprint', label: 'Wireframe', swatch: '#8BB6CD' },
];

// Pre-allocated math helpers outside animation loop (zero per-frame GC)
const _pulsePos = new THREE.Vector3();
const _pulseMat4 = new THREE.Matrix4();
const _pulseQuat = new THREE.Quaternion();
const _pulseScale = new THREE.Vector3(1, 1, 1);

export const SecurityCoreScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<SecurityCoreHandle | null>(null);

  const [finish, setFinish] = useState<CoreFinishId>('architectural');
  const [explode, setExplode] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('iso');
  const [activeLayer, setActiveLayer] = useState<CoreLayerId | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);

  const finishRef = useRef<CoreFinishId>(finish);
  const explodeTargetRef = useRef<number>(explode);
  const playingRef = useRef<boolean>(playing);
  const camTransitionRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  finishRef.current = finish;
  explodeTargetRef.current = explode;
  playingRef.current = playing;

  useEffect(() => {
    coreRef.current?.applyFinish(finish);
  }, [finish]);

  useEffect(() => {
    coreRef.current?.highlightLayer(activeLayer);
  }, [activeLayer]);

  // Keyboard shortcut H to toggle bottom control dock (cinema/zen mode)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x151614);
    scene.fog = new THREE.Fog(0x151614, 14, 28);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Zero-dependency procedural studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xd9e0d3, 0x1e1b16, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa8b49b, 1.35);
    rimLight.position.set(-6, 5, -5);
    scene.add(rimLight);

    // Procedural composite 12-part sculpture
    const core = buildSecurityCore(renderer.capabilities.getMaxAnisotropy());
    core.applyFinish(finishRef.current);
    scene.add(core.root);
    coreRef.current = core;

    // OrbitControls — cancel scripted camera transitions immediately when user drags
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.0;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.update();

    const onControlStart = () => {
      camTransitionRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let isDisposed = false;
    let isVisible = true;
    let currentExplode = explodeTargetRef.current;
    let elapsedSim = 0;
    let lastTime = performance.now();

    const resize = () => {
      if (isDisposed) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (isDisposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (playingRef.current && !prefersReduced) {
        elapsedSim += dt;
        core.ringOuter.rotation.y = elapsedSim * 0.28;
        core.ringOuter.rotation.x = Math.sin(elapsedSim * 0.4) * 0.16;
        core.ringMid.rotation.x = elapsedSim * 0.36;
        core.ringMid.rotation.z = elapsedSim * 0.18;
        core.ringInner.rotation.y = -elapsedSim * 0.52;
        core.ringInner.rotation.z = Math.cos(elapsedSim * 0.5) * 0.3;
        core.coreGroup.rotation.y = elapsedSim * 0.65;
      }

      // Smooth exponential damping for exploded-view separation
      currentExplode = THREE.MathUtils.damp(currentExplode, explodeTargetRef.current, 6.5, dt);
      core.setExplode(currentExplode);

      // Update packet signal pulses along curved orbital paths (zero GC allocations)
      const curves = core.pulseCurves;
      for (let i = 0; i < 12; i++) {
        const curve = curves[i % curves.length];
        const t = ((elapsedSim * (0.14 + (i % 3) * 0.04) + i / 12) % 1 + 1) % 1;
        curve.getPointAt(t, _pulsePos);
        _pulseMat4.compose(_pulsePos, _pulseQuat, _pulseScale);
        core.pulses.setMatrixAt(i, _pulseMat4);
      }
      core.pulses.instanceMatrix.needsUpdate = true;

      // Smoothly damp camera preset transitions
      const ct = camTransitionRef.current;
      if (ct) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, ct.pos.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, ct.pos.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, ct.pos.z, 5.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, ct.target.x, 5.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, ct.target.y, 5.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, ct.target.z, 5.5, dt);

        if (
          camera.position.distanceTo(ct.pos) < 0.03 &&
          controls.target.distanceTo(ct.target) < 0.03
        ) {
          camTransitionRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    const visObserver = new IntersectionObserver(
      (entries) => {
        const nextVis = entries.some((e) => e.isIntersecting);
        if (nextVis !== isVisible) {
          isVisible = nextVis;
          if (isVisible && !isDisposed) {
            lastTime = performance.now();
            tick();
          }
        }
      },
      { threshold: 0.02 }
    );
    visObserver.observe(container);

    // Expose safe camera setter for UI preset buttons without recreating scene
    (container as unknown as { __setCamPreset?: (id: CameraPresetId) => void }).__setCamPreset = (
      id: CameraPresetId
    ) => {
      const p = CAMERA_PRESETS[id];
      camTransitionRef.current = {
        pos: new THREE.Vector3(...p.pos),
        target: new THREE.Vector3(...p.target),
      };
    };

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      visObserver.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      core.dispose();
      coreRef.current = null;
      scene.environment = null;
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePreset = (id: CameraPresetId) => {
    setActivePreset(id);
    const el = mountRef.current as unknown as { __setCamPreset?: (preset: CameraPresetId) => void } | null;
    el?.__setCamPreset?.(id);
  };

  const handleReset = () => {
    setExplode(0);
    setFinish('architectural');
    setActiveLayer(null);
    setPlaying(true);
    handlePreset('iso');
  };

  const selectedLayerInfo = LAYER_INFO.find((l) => l.id === activeLayer) || null;

  if (webglError) {
    return (
      <div className="relative w-full h-[380px] sm:h-[440px] bg-[#151614] border border-[#2C2F29] rounded-sm overflow-hidden flex flex-col items-center justify-center p-8 text-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="w-40 h-40 mb-5 opacity-80"
        >
          <circle cx="120" cy="120" r="96" fill="none" stroke="#4B5842" strokeWidth="2" />
          <circle cx="120" cy="120" r="70" fill="none" stroke="#C8C0AE" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="120" cy="120" r="44" fill="none" stroke="#A8B49B" strokeWidth="1.5" />
          <polygon points="120,92 144,120 120,148 96,120" fill="#3D4A36" stroke="#D8D1C2" strokeWidth="1.5" />
        </svg>
        <p className="text-xs font-mono uppercase tracking-[0.08em] text-[#A8B49B] mb-2">
          Static diagram fallback
        </p>
        <p className="font-display text-lg font-semibold text-[#F6F4EF] mb-1">
          Defense-in-Depth Kinetic Core
        </p>
        <p className="text-xs text-[#B6B8B1] max-w-sm">
          Interactive 3D rendering is unavailable in this browser context. Concentric rings represent perimeter, network, and core application trust boundaries.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[500px] sm:h-[560px] lg:h-[620px] bg-[#151614] border border-[#2C2F29] rounded-sm overflow-hidden select-none">
      {/* Isolated empty WebGL mount div (no sibling HUD inside, no backdrop-filter over canvas) */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Title & Selected Layer Readout (solid surface, zero blur) */}
      <div className="pointer-events-none absolute top-5 left-5 max-w-[300px] bg-[#151614]/92 border border-[#2E363A] px-3.5 py-2.5 rounded-xs">
        <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#9EC3D6]">
          {selectedLayerInfo ? `Layer · ${selectedLayerInfo.label}` : 'Interactive 3D · Drag to orbit'}
        </p>
        <p className="font-display text-sm font-semibold text-[#F6F4EF] mt-0.5">
          {selectedLayerInfo ? selectedLayerInfo.detail : 'Defense-in-Depth Architecture'}
        </p>
      </div>

      {/* Layer Semantics Legend (top-right on desktop, explains every ring honestly) */}
      <div className="hidden md:flex flex-wrap justify-end gap-1.5 absolute top-5 right-5 max-w-[360px]">
        {LAYER_INFO.map((layer) => {
          const isSelected = activeLayer === layer.id;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveLayer((prev) => (prev === layer.id ? null : layer.id))}
              aria-pressed={isSelected}
              className={`press-tactile inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono rounded-xs border ${
                isSelected
                  ? 'bg-[#2C566E] border-[#9EC3D6] text-[#F6F4EF]'
                  : 'bg-[#151614]/90 border-[#2E363A] text-[#D8DEE2] hover:border-[#6E9AB2]'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-[1px] shrink-0"
                style={{ backgroundColor: layer.color }}
              />
              <span>{layer.label}</span>
            </button>
          );
        })}
      </div>

      {/* Unified Collapsible Bottom Control Dock (no side clutter, no backdrop-filter) */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[min(780px,94%)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="press-tactile inline-flex items-center gap-1.5 px-3 py-1 bg-[#1D201B] border border-b-0 border-[#343830] text-[11px] font-mono text-[#DCE2D4] hover:text-[#F6F4EF] rounded-t-xs"
        >
          {dockOpen ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
          <span>{dockOpen ? 'Hide Controls (H)' : 'Show Controls (H)'}</span>
        </button>

        {dockOpen && (
          <div className="w-full bg-[#1B1D19]/95 border border-[#343830] rounded-sm px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            {/* Exploded View Slider */}
            <label className="flex items-center gap-3 text-[11px] font-mono text-[#C8CCC3] shrink-0">
              <span>Layers</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                aria-label="Exploded layer separation"
                className="dock-slider w-24 sm:w-28"
              />
              <span className="tabular-nums w-8 text-right text-[#F6F4EF]">
                {Math.round(explode * 100)}%
              </span>
            </label>

            {/* Material Finish Swatches */}
            <div className="flex items-center gap-1.5">
              {FINISH_OPTIONS.map((opt) => {
                const active = finish === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFinish(opt.id)}
                    aria-pressed={active}
                    className={`press-tactile inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono rounded-xs border ${
                      active
                        ? 'bg-[#4B5842] border-[#6A7B5E] text-[#F6F4EF]'
                        : 'bg-transparent border-[#343830] text-[#B6BBB0] hover:text-[#F6F4EF] hover:border-[#4E5449]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-[1px] border border-[#F6F4EF]/30"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Camera Presets */}
            <div className="hidden sm:flex items-center gap-1">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => {
                const active = activePreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handlePreset(id)}
                    aria-pressed={active}
                    className={`press-tactile px-2 py-1 text-[11px] font-mono rounded-xs ${
                      active
                        ? 'bg-[#F6F4EF] text-[#151614] font-semibold'
                        : 'text-[#B6BBB0] hover:text-[#F6F4EF]'
                    }`}
                  >
                    {CAMERA_PRESETS[id].label}
                  </button>
                );
              })}
            </div>

            {/* Play/Pause & Reset */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause rotation' : 'Resume rotation'}
                className="press-tactile inline-flex items-center justify-center w-7 h-7 border border-[#343830] text-[#F6F4EF] hover:bg-[#4B5842] rounded-xs"
              >
                {playing ? <Pause size={12} /> : <Play size={12} />}
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset 3D view"
                className="press-tactile inline-flex items-center justify-center w-7 h-7 border border-[#343830] text-[#F6F4EF] hover:bg-[#4B5842] rounded-xs"
              >
                <RotateCcw size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
