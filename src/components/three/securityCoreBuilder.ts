import * as THREE from 'three';

export type CoreFinishId = 'architectural' | 'monolith' | 'blueprint';
export type CoreLayerId = 'perimeter' | 'network' | 'auth' | 'data';

export interface SecurityCoreHandle {
  root: THREE.Group;
  ringOuter: THREE.Group;
  ringMid: THREE.Group;
  ringInner: THREE.Group;
  coreGroup: THREE.Group;
  pylons: THREE.InstancedMesh;
  pulses: THREE.InstancedMesh;
  pulseCurves: THREE.CatmullRomCurve3[];
  applyFinish: (finish: CoreFinishId) => void;
  highlightLayer: (layer: CoreLayerId | null) => void;
  setExplode: (amount: number) => void;
  dispose: () => void;
}

const FINISH_PALETTES: Record<
  CoreFinishId,
  {
    plinth: number;
    ringOuter: number;
    ringMid: number;
    ringInner: number;
    core: number;
    coreAccent: number;
    pylon: number;
    pulse: number;
    wireframe: boolean;
  }
> = {
  architectural: {
    plinth: 0x20221e,
    ringOuter: 0x4b5842,   // Olive — Perimeter & Input Validation
    ringMid: 0x6e9ab2,     // Mineral Light Blue — Network & TLS Transport
    ringInner: 0x3b444a,   // Slate Charcoal — Auth & Access Rules
    core: 0x3d4a36,        // Deep Olive — Protected Application Data
    coreAccent: 0xd8e4eb,  // Soft Pale Sky Steel
    pylon: 0x688ea3,       // Muted Slate Blue Pylons
    pulse: 0x9ec3d6,       // Sky Blue Verified Request Pulses
    wireframe: false,
  },
  monolith: {
    plinth: 0x181917,
    ringOuter: 0x2c2e2b,
    ringMid: 0x8cb3c8,     // Restraint sky-steel highlight
    ringInner: 0x424440,
    core: 0x1e201d,
    coreAccent: 0xe6eef2,
    pylon: 0x6f7a80,
    pulse: 0xb7d5e4,
    wireframe: false,
  },
  blueprint: {
    plinth: 0x1a1d19,
    ringOuter: 0x8ea07f,
    ringMid: 0x8bb6cd,
    ringInner: 0x6d7d60,
    core: 0x8bb6cd,
    coreAccent: 0xf6f4ef,
    pylon: 0x8bb6cd,
    pulse: 0xc2dfed,
    wireframe: true,
  },
};

function createDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;

  // Fine concentric calibration rings
  ctx.strokeStyle = 'rgba(230, 224, 210, 0.28)';
  ctx.lineWidth = 2;
  [215, 290, 390, 465].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Precision radial degree ticks (72 ticks, emphasized cardinals)
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2;
    const isMajor = i % 9 === 0;
    const isMid = i % 3 === 0;
    const r0 = isMajor ? 426 : isMid ? 438 : 448;
    const r1 = 463;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
    ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.strokeStyle = isMajor ? 'rgba(168, 180, 155, 0.85)' : 'rgba(230, 224, 210, 0.34)';
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.stroke();
  }

  // Orthogonal drafting axes
  ctx.strokeStyle = 'rgba(168, 180, 155, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 475, cy);
  ctx.lineTo(cx + 475, cy);
  ctx.moveTo(cx, cy - 475);
  ctx.lineTo(cx, cy + 475);
  ctx.stroke();

  // Subtle quadrant indices
  ctx.fillStyle = 'rgba(168, 180, 155, 0.72)';
  ctx.font = '600 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('000', cx, cy - 490);
  ctx.fillText('090', cx + 492, cy);
  ctx.fillText('180', cx, cy + 490);
  ctx.fillText('270', cx - 492, cy);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 12, cx, cx, cx);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the composite procedural "Defense-in-Depth Kinetic Core" assembly:
 * stepped Lathe plinth, engraved dial plate, 3 concentric gimbal containment rings,
 * chamfered central monolith, InstancedMesh relay pylons, and curved packet tracks.
 */
export function buildSecurityCore(maxAnisotropy: number): SecurityCoreHandle {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // PBR Material Library (roughness varied >= 0.25 between adjacent parts)
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: FINISH_PALETTES.architectural.plinth,
      roughness: 0.78,
      metalness: 0.18,
    })
  );
  const ringOuterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: FINISH_PALETTES.architectural.ringOuter,
      roughness: 0.42,
      metalness: 0.62,
    })
  );
  const ringMidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: FINISH_PALETTES.architectural.ringMid,
      roughness: 0.18,
      metalness: 0.92,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
    })
  );
  const ringInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: FINISH_PALETTES.architectural.ringInner,
      roughness: 0.56,
      metalness: 0.54,
    })
  );
  const coreMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: FINISH_PALETTES.architectural.core,
      roughness: 0.22,
      metalness: 0.72,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    })
  );
  const coreAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: FINISH_PALETTES.architectural.coreAccent,
      roughness: 0.2,
      metalness: 0.95,
    })
  );
  const pylonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.68,
    })
  );
  const pulseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: FINISH_PALETTES.architectural.pulse,
      emissive: new THREE.Color(0x6e9ab2),
      emissiveIntensity: 0.42,
      roughness: 0.25,
      metalness: 0.35,
    })
  );
  const trackLineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7da6bd,
      roughness: 0.48,
      metalness: 0.45,
      transparent: true,
      opacity: 0.44,
    })
  );

  // Soft radial contact shadow plane grounded at y = 0
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    })
  );
  const shadowPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7.2, 7.2)), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.01;
  root.add(shadowPlane);

  // 1. Stepped architectural plinth base (LatheGeometry, flush on ground y = 0)
  const plinthProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(2.65, 0.0),
    new THREE.Vector2(2.65, 0.14),
    new THREE.Vector2(2.48, 0.22),
    new THREE.Vector2(2.15, 0.22),
    new THREE.Vector2(2.05, 0.36),
    new THREE.Vector2(0.95, 0.36),
    new THREE.Vector2(0.75, 0.52),
    new THREE.Vector2(0.0, 0.52),
  ];
  const plinthMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(plinthProfile, 64)), plinthMat);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  root.add(plinthMesh);

  // Engraved radial coordinate plate sitting just above plinth rim (polygonOffset prevents z-fighting)
  const dialTex = createDialTexture(maxAnisotropy);
  textures.push(dialTex);
  const dialMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: dialTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const dialMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 5.6)), dialMat);
  dialMesh.rotation.x = -Math.PI / 2;
  dialMesh.position.y = 0.24;
  root.add(dialMesh);

  // Central machined collar pedestal
  const stemMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.18, 0.36, 1.35, 32)),
    coreAccentMat
  );
  stemMesh.position.y = 1.15;
  stemMesh.castShadow = true;
  root.add(stemMesh);

  // 2. Outer Defense Ring (olive anodized torus + 4 milled cardinal brackets)
  const ringOuter = new THREE.Group();
  ringOuter.position.y = 2.05;
  const outerTorus = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.08, 0.085, 24, 96)),
    ringOuterMat
  );
  outerTorus.castShadow = true;
  outerTorus.receiveShadow = true;
  ringOuter.add(outerTorus);

  const bracketGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.24));
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const b = new THREE.Mesh(bracketGeo, coreAccentMat);
    b.position.set(Math.cos(angle) * 2.08, Math.sin(angle) * 2.08, 0);
    b.rotation.z = angle;
    b.castShadow = true;
    ringOuter.add(b);
  }
  root.add(ringOuter);

  // 3. Middle Gimbal Ring (brushed champagne titanium, beveled extruded pins)
  const ringMid = new THREE.Group();
  ringMid.position.y = 2.05;
  const midTorus = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.56, 0.072, 24, 84)),
    ringMidMat
  );
  midTorus.castShadow = true;
  ringMid.add(midTorus);

  const pinGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 16));
  for (let i = 0; i < 2; i++) {
    const p = new THREE.Mesh(pinGeo, ringInnerMat);
    p.position.y = i === 0 ? 1.78 : -1.78;
    ringMid.add(p);
  }
  root.add(ringMid);

  // 4. Inner Trust Boundary Ring (gunmetal + equatorial calibration notch)
  const ringInner = new THREE.Group();
  ringInner.position.y = 2.05;
  const innerTorus = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.12, 0.058, 20, 72)),
    ringInnerMat
  );
  innerTorus.castShadow = true;
  ringInner.add(innerTorus);

  const innerFrame = new THREE.LineSegments(
    trackGeo(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.06, 0))),
    trackMat(new THREE.LineBasicMaterial({ color: 0xa8b49b, transparent: true, opacity: 0.35 }))
  );
  ringInner.add(innerFrame);
  root.add(ringInner);

  // 5. Central Cryptographic Monolith Core (faceted octahedron + machined waist collar)
  const coreGroup = new THREE.Group();
  coreGroup.position.y = 2.05;
  const coreCrystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.68, 1)), coreMat);
  coreCrystal.castShadow = true;
  coreGroup.add(coreCrystal);

  const waistRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.76, 0.032, 16, 48)),
    coreAccentMat
  );
  waistRing.rotation.x = Math.PI / 2;
  coreGroup.add(waistRing);

  const capGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 0.22, 6));
  const topCap = new THREE.Mesh(capGeo, coreAccentMat);
  topCap.position.y = 0.74;
  coreGroup.add(topCap);
  const botCap = new THREE.Mesh(capGeo, coreAccentMat);
  botCap.position.y = -0.74;
  botCap.rotation.z = Math.PI;
  coreGroup.add(botCap);
  root.add(coreGroup);

  // 6. InstancedMesh Orbital Relay Pylons (32 miniature hexagonal nodes around plinth perimeter)
  const pylonCount = 32;
  const pylonGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.062, 0.32, 6));
  const pylons = new THREE.InstancedMesh(pylonGeo, pylonMat, pylonCount);
  pylons.castShadow = true;
  pylons.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const baseColor = new THREE.Color(FINISH_PALETTES.architectural.pylon);
  const tintColor = new THREE.Color();

  for (let i = 0; i < pylonCount; i++) {
    const a = (i / pylonCount) * Math.PI * 2;
    const r = 2.42;
    const scaleY = 0.85 + ((i * 37) % 10) * 0.032; // subtle ±15% rhythmic height variation
    dummy.position.set(Math.cos(a) * r, 0.22 + 0.16 * scaleY, Math.sin(a) * r);
    dummy.rotation.set(0, -a, 0);
    dummy.scale.set(1, scaleY, 1);
    dummy.updateMatrix();
    pylons.setMatrixAt(i, dummy.matrix);
    tintColor.copy(baseColor).offsetHSL(0, 0, i % 4 === 0 ? 0.12 : -0.04);
    pylons.setColorAt(i, tintColor);
  }
  pylons.instanceMatrix.needsUpdate = true;
  if (pylons.instanceColor) pylons.instanceColor.needsUpdate = true;
  pylons.computeBoundingSphere();
  root.add(pylons);

  // 7. Curved Packet Signal Tracks & InstancedMesh Pulses (CatmullRomCurve3 + TubeGeometry)
  const pulseCurves: THREE.CatmullRomCurve3[] = [];
  for (let c = 0; c < 3; c++) {
    const tiltX = (c - 1) * 0.55;
    const tiltZ = c * 0.9;
    const radius = 2.55 + c * 0.18;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s < 16; s++) {
      const theta = (s / 16) * Math.PI * 2;
      const v = new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius);
      v.applyEuler(new THREE.Euler(tiltX, 0, tiltZ));
      v.y += 2.05;
      pts.push(v);
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    pulseCurves.push(curve);
    const tube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 64, 0.01, 6, true)),
      trackLineMat
    );
    root.add(tube);
  }

  const pulseCount = 12;
  const pulses = new THREE.InstancedMesh(trackGeo(new THREE.SphereGeometry(0.055, 12, 12)), pulseMat, pulseCount);
  pulses.frustumCulled = false;
  root.add(pulses);

  const applyFinish = (finish: CoreFinishId) => {
    const pal = FINISH_PALETTES[finish];
    plinthMat.color.setHex(pal.plinth);
    ringOuterMat.color.setHex(pal.ringOuter);
    ringMidMat.color.setHex(pal.ringMid);
    ringInnerMat.color.setHex(pal.ringInner);
    coreMat.color.setHex(pal.core);
    coreAccentMat.color.setHex(pal.coreAccent);
    pulseMat.color.setHex(pal.pulse);

    [plinthMat, ringOuterMat, ringMidMat, ringInnerMat, coreMat].forEach((m) => {
      m.wireframe = pal.wireframe;
    });

    const pBase = new THREE.Color(pal.pylon);
    for (let i = 0; i < pylonCount; i++) {
      tintColor.copy(pBase).offsetHSL(0, 0, i % 4 === 0 ? 0.14 : -0.04);
      pylons.setColorAt(i, tintColor);
    }
    if (pylons.instanceColor) pylons.instanceColor.needsUpdate = true;
  };

  const highlightLayer = (layer: CoreLayerId | null) => {
    const entries: { id: CoreLayerId; mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial; baseColor: number }[] = [
      { id: 'perimeter', mat: ringOuterMat, baseColor: 0x4b5842 },
      { id: 'network', mat: ringMidMat, baseColor: 0x6e9ab2 },
      { id: 'auth', mat: ringInnerMat, baseColor: 0x3b444a },
      { id: 'data', mat: coreMat, baseColor: 0x3d4a36 },
    ];
    entries.forEach(({ id, mat }) => {
      const active = layer === id;
      mat.emissive.setHex(active ? (id === 'network' ? 0x6e9ab2 : 0x5c724e) : 0x000000);
      mat.emissiveIntensity = active ? 0.38 : 0.0;
      mat.opacity = layer === null || active ? 1.0 : 0.35;
      mat.transparent = layer !== null && !active;
      mat.needsUpdate = true;
    });
  };

  const setExplode = (amount: number) => {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    ringOuter.position.y = 2.05 + t * 0.85;
    ringMid.position.y = 2.05 + t * 0.15;
    ringInner.position.y = 2.05 - t * 0.35;
    coreGroup.position.y = 2.05 + t * 1.45;
    pylons.position.y = -t * 0.12;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    ringOuter,
    ringMid,
    ringInner,
    coreGroup,
    pylons,
    pulses,
    pulseCurves,
    applyFinish,
    highlightLayer,
    setExplode,
    dispose,
  };
}
