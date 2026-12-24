'use client';
// 3D stage. A flat garment photo (cut-out) is inflated into a soft 3D shape: the silhouette's distance
// field becomes depth, the front and back photos become the two faces. Several garments can hang
// together (top + bottom) so an outfit turns as one.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Shadow, Line } from '@react-three/drei';
import * as THREE from 'three';
import { prepareGarment } from '@/lib/garment';

const vert = /* glsl */ `
  uniform sampler2D uDepth; uniform float uAmp; uniform float uBack; uniform vec2 uSize;
  varying vec2 vUv; varying vec3 vN; varying vec3 vViewPos; varying float vH; varying vec2 vIn;
  float dep(vec2 uv){ return texture2D(uDepth, uv).r; }
  void main(){
    vUv = uv;
    vec2 muv = uBack > 0.5 ? vec2(1.0 - uv.x, uv.y) : uv;
    float h = dep(muv); vH = h;
    vec3 p = position; p.z += h * uAmp;
    float e = 1.5 / 256.0;
    float dx = dep(muv + vec2(e,0.0)) - dep(muv - vec2(e,0.0));
    float dy = dep(muv + vec2(0.0,e)) - dep(muv - vec2(0.0,e));
    vIn = vec2(dx, dy);
    if (uBack > 0.5) dx = -dx;
    vec3 n = normalize(vec3(-dx * uAmp / (2.0*e*uSize.x), -dy * uAmp / (2.0*e*uSize.y), 1.0));
    vN = normalize(normalMatrix * n);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vViewPos = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`;
const frag = /* glsl */ `
  uniform sampler2D uMap; uniform float uBack;
  uniform vec3 uTint; uniform float uTintOn; uniform vec3 uDom;
  varying vec2 vUv; varying vec3 vN; varying vec3 vViewPos; varying float vH; varying vec2 vIn;
  vec3 toSRGB(vec3 c){ return pow(max(c, 0.0), vec3(1.0/2.2)); }
  void main(){
    vec2 muv = uBack > 0.5 ? vec2(1.0 - vUv.x, vUv.y) : vUv;
    if (texture2D(uMap, muv).a < 0.6) discard;
    // right at the outline a cut-out still carries a trace of the photo's backdrop; take the colour from a little further in
    float gl = length(vIn); vec2 inward = gl > 0.0005 ? vIn / gl : vec2(0.0);
    vec2 suv = muv + inward * 0.014 * (1.0 - smoothstep(0.0, 0.42, vH));
    vec4 fm = texture2D(uMap, suv); if (fm.a < 0.9) fm = texture2D(uMap, muv + inward * 0.03);
    vec3 col;
    if (uBack < 0.5) col = fm.rgb;
    else { vec3 blur = texture2D(uMap, muv, 7.0).rgb; col = mix(blur, uDom, 0.65); }
    if (uTintOn > 0.5) {
      vec3 s = toSRGB(col), d = toSRGB(uDom);
      float w = 1.0 - smoothstep(0.12, 0.30, distance(s, d));
      float L = dot(s, vec3(0.299, 0.587, 0.114)), Ld = dot(d, vec3(0.299, 0.587, 0.114));
      col = mix(col, uTint * clamp(1.0 + (L - Ld) * 2.4, 0.35, 1.6), w);
    }
    vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);
    float diff = max(dot(N, normalize(vec3(0.45, 0.65, 0.9))), 0.0) * 0.55 + max(dot(N, normalize(vec3(-0.7, 0.15, 0.55))), 0.0) * 0.22;
    float hemi = mix(0.62, 0.78, N.y * 0.5 + 0.5);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 lit = col * (hemi + diff) + vec3(rim * 0.06);
    lit *= mix(0.86, 1.0, smoothstep(0.0, 0.25, vH));
    gl_FragColor = vec4(lit, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function makeTex(canvas) { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }

function depthTexOf(depth) { const d = new THREE.DataTexture(depth.data, depth.w, depth.h, THREE.RGBAFormat); d.flipY = true; d.magFilter = THREE.LinearFilter; d.minFilter = THREE.LinearFilter; d.needsUpdate = true; return d; }

// Two shells, each drawn only from its own side: the front photo towards the viewer, the back photo (with its own
// outline) when the piece is turned round. Without a back photo the back is the front outline in the fabric colour.
function GarmentMesh({ data, tint, h = 2.1, seg = 200 }) {
  const H = h, W = H * data.aspect, BW = data.back ? H * data.back.aspect : W;
  const amp = data.mode === 'panel' ? 0.05 * (H / 2.1) : Math.min(0.24, 0.125 * Math.max(W, H) / 2);
  const res = useMemo(() => {
    const mapTex = makeTex(data.front), depthTex = depthTexOf(data.depth);
    const backTex = data.back ? makeTex(data.back.canvas) : null, backDepth = data.back ? depthTexOf(data.back.depth) : null;
    const plane = (w, aspect) => new THREE.PlaneGeometry(w, H, seg, Math.round(seg / Math.max(0.5, aspect)));
    return { mapTex, depthTex, backTex, backDepth, geo: plane(W, data.aspect), backGeo: data.back ? plane(BW, data.back.aspect) : null };
  }, [data, W, BW, H, seg]);
  const mats = useMemo(() => {
    const dom = new THREE.Color().setRGB(data.dominant[0], data.dominant[1], data.dominant[2], THREE.SRGBColorSpace);
    const mk = (map, depth, w, mirrored) => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: THREE.FrontSide, uniforms: {
      uMap: { value: map }, uDepth: { value: depth }, uAmp: { value: amp }, uSize: { value: new THREE.Vector2(w, H) },
      uTint: { value: new THREE.Color('#ffffff') }, uTintOn: { value: 0 }, uBack: { value: mirrored ? 1 : 0 }, uDom: { value: dom } } });
    return [mk(res.mapTex, res.depthTex, W, false), res.backTex ? mk(res.backTex, res.backDepth, BW, false) : mk(res.mapTex, res.depthTex, W, true)];
  }, [res, amp, W, BW, H, data.dominant]);
  useEffect(() => () => { res.mapTex.dispose(); res.depthTex.dispose(); res.backTex?.dispose(); res.backDepth?.dispose(); res.geo.dispose(); res.backGeo?.dispose(); }, [res]);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); }, [mats]);
  const target = useRef(new THREE.Color('#ffffff')); const amt = useRef(0);
  useEffect(() => { if (tint) target.current.set(tint); }, [tint]);
  useFrame((_, dt) => { amt.current += ((tint ? 1 : 0) - amt.current) * Math.min(1, dt * 5); mats.forEach((m) => { m.uniforms.uTint.value.lerp(target.current, Math.min(1, dt * 6)); m.uniforms.uTintOn.value = amt.current > 0.02 ? 1 : 0; }); });
  // only the shell that faces the viewer is drawn, so the other outline never shows round the edge
  const g = useRef(), fr = useRef(), bk = useRef(); const tmp = useMemo(() => ({ n: new THREE.Vector3(), p: new THREE.Vector3(), q: new THREE.Quaternion() }), []);
  useFrame(({ camera }) => {
    if (!g.current) return;
    g.current.getWorldQuaternion(tmp.q); g.current.getWorldPosition(tmp.p); tmp.n.set(0, 0, 1).applyQuaternion(tmp.q);
    const facing = tmp.n.dot(tmp.p.sub(camera.position).negate()) >= 0;
    if (fr.current) fr.current.visible = facing; if (bk.current) bk.current.visible = !facing;
  });
  return (
    <group ref={g}>
      <mesh ref={fr} geometry={res.geo} material={mats[0]} />
      <mesh ref={bk} geometry={res.backGeo || res.geo} material={mats[1]} rotation={[0, Math.PI, 0]} />
    </group>
  );
}

// works out the shared turn angle every frame; each piece then turns on its own axis
const SWING = 1.0; // how far a piece without a back photo turns to each side (radians)
function Driver({ dragRef, autoRotate, view, spinKey, pose, frontOnly }) {
  const rotY = useRef(dragRef.current.target); const first = useRef(true); const sw = useRef(0);
  useEffect(() => { if (frontOnly) return; const d = dragRef.current, turn = Math.PI * 2; if (view === 'back') d.target = Math.round((d.target - Math.PI) / turn) * turn + Math.PI; else if (view === 'front') d.target = Math.round(d.target / turn) * turn; }, [view, dragRef, frontOnly]);
  // a full turn whenever the garment changes (new colour, new piece), so the change is seen from every side
  useEffect(() => { if (first.current) { first.current = false; return; } if (!frontOnly) dragRef.current.target += Math.PI * 2; dragRef.current.last = Date.now(); }, [spinKey, dragRef, frontOnly]);
  useFrame((state, dt) => {
    const d = dragRef.current; const idle = autoRotate && !d.dragging && Date.now() - d.last > 2500;
    if (frontOnly) {
      if (idle) { sw.current += dt * 0.55; d.target = Math.sin(sw.current) * SWING * 0.8; } else sw.current = Math.asin(Math.max(-1, Math.min(1, d.target / (SWING * 0.8))));
      d.target = Math.max(-SWING, Math.min(SWING, d.target));
    } else if (idle) d.target += dt * 0.45;
    rotY.current += (d.target - rotY.current) * Math.min(1, dt * 5);
    d.tiltV += (d.tilt - d.tiltV) * Math.min(1, dt * 6);
    pose.current.y = rotY.current; pose.current.x = d.tiltV; pose.current.bob = Math.sin(state.clock.elapsedTime * 1.1) * 0.02;
  });
  return null;
}
function Turn({ pose, x = 0, y = 0, z = 0, children }) {
  const g = useRef();
  useFrame(() => { if (g.current) { g.current.rotation.y = pose.current.y; g.current.rotation.x = pose.current.x; g.current.position.y = y + pose.current.bob; } });
  return <group ref={g} position={[x, y, z]}>{children}</group>;
}
function Zoomer({ zoom }) { const { camera } = useThree(); useFrame((_, dt) => { camera.position.z += (zoom - camera.position.z) * Math.min(1, dt * 5); }); return null; }
function Scaler({ scale, children }) { const g = useRef(); const s = useRef(scale); useFrame((_, dt) => { s.current += (scale - s.current) * Math.min(1, dt * 5); if (g.current) g.current.scale.setScalar(s.current); }); return <group ref={g}>{children}</group>; }
function Measure({ W, H, scale }) {
  const y = H * 0.12, half = W * 0.3, x = Math.min(W / 2 + 0.1, 1.25);
  return (
    <group scale={scale}>
      <Line points={[[-half, y, 0.36], [half, y, 0.36]]} color="#000000" lineWidth={1.6} dashed dashSize={0.04} gapSize={0.025} />
      <Line points={[[x, H / 2 - 0.05, 0], [x, -H / 2 + 0.05, 0]]} color="#D12A1E" lineWidth={1.6} dashed dashSize={0.04} gapSize={0.025} />
    </group>
  );
}

// items: [{ id, front, back, mode, tint, h, x, y, z }]
export default function GarmentStage({ items, view = 'front', autoRotate = true, scale = 1, zoom = 5, measure = false, onStatus, interactive = true, shadow = true, seg = 200, startAngle = -0.35 }) {
  const [loaded, setLoaded] = useState({}); // id → { key, data }
  const wrap = useRef(null); const [visible, setVisible] = useState(true);
  const dragRef = useRef({ target: startAngle, tilt: 0, tiltV: 0, dragging: false, last: 0, x: 0, y: 0 });
  const pose = useRef({ y: startAngle, x: 0, bob: 0 });
  const sig = items.map((i) => `${i.id}|${i.front}|${i.back || ''}|${i.mode || 'cutout'}`).join(';');

  useEffect(() => {
    let alive = true; onStatus?.('loading');
    Promise.all(items.map((i) => prepareGarment({ front: i.front, back: i.back || '', mode: i.mode || 'cutout' }).then((data) => [i.id, { key: i.front, data }])))
      .then((pairs) => { if (alive) { setLoaded(Object.fromEntries(pairs)); onStatus?.('ready'); } })
      .catch(() => alive && onStatus?.('error'));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  // stop drawing when the stage is off screen
  useEffect(() => { const el = wrap.current; if (!el) return; const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '120px' }); io.observe(el); return () => io.disconnect(); }, []);

  const pointer = interactive ? {
    onPointerDown: (e) => { const d = dragRef.current; d.dragging = true; d.x = e.clientX; d.y = e.clientY; e.currentTarget.setPointerCapture?.(e.pointerId); },
    onPointerMove: (e) => { const d = dragRef.current; if (!d.dragging) return; d.target += (e.clientX - d.x) * 0.01; d.tilt = Math.max(-0.4, Math.min(0.4, d.tilt + (e.clientY - d.y) * 0.004)); d.x = e.clientX; d.y = e.clientY; d.last = Date.now(); },
    onPointerUp: () => { const d = dragRef.current; d.dragging = false; d.last = Date.now(); d.tilt *= 0.4; },
    onPointerLeave: () => { dragRef.current.dragging = false; },
  } : {};
  const ready = items.filter((i) => loaded[i.id]);
  const spinKey = ready.map((i) => loaded[i.id].key).join(';');
  const low = Math.min(...items.map((i) => (i.y || 0) - (i.h || 2.1) / 2));
  const single = ready.length === 1 ? ready[0] : null;
  const frontOnly = items.some((i) => !i.back); // a piece with no back photo is shown from the front and both sides only

  return (
    <div ref={wrap} className="absolute inset-0 touch-pan-y select-none" style={{ cursor: interactive ? 'grab' : 'default' }} {...pointer}>
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, zoom], fov: 32 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping }}>
        <Zoomer zoom={zoom} />
        <Driver dragRef={dragRef} autoRotate={autoRotate} view={view} spinKey={spinKey} pose={pose} frontOnly={frontOnly} />
        <Scaler scale={scale}>
          {ready.map((i) => <Turn key={i.id} pose={pose} x={i.x || 0} y={i.y || 0} z={i.z || 0}><GarmentMesh data={loaded[i.id].data} tint={i.tint || null} h={i.h || 2.1} seg={seg} /></Turn>)}
        </Scaler>
        {measure && single && <Measure W={(single.h || 2.1) * loaded[single.id].data.aspect} H={single.h || 2.1} scale={scale} />}
        {shadow && ready.map((i) => <Shadow key={i.id} position={[(i.x || 0) * scale, (low - 0.16) * scale, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[Math.min(2.4, (i.h || 2.1) * loaded[i.id].data.aspect * 0.85 * scale), 0.42 * scale, 1]} opacity={0.26} color="#000000" colorStop={0.05} />)}
      </Canvas>
    </div>
  );
}
