'use client';
// 3D stage. A flat garment photo (cut-out) is inflated into a soft 3D shape: the silhouette's distance
// field becomes depth, the front and back photos become the two faces. Several garments can hang
// together (top + bottom) so an outfit turns as one.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Shadow, Line, Html } from '@react-three/drei';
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
  uniform vec3 uDom;
  varying vec2 vUv; varying vec3 vN; varying vec3 vViewPos; varying float vH; varying vec2 vIn;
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
function GarmentMesh({ data, h = 2.1, seg = 200 }) {
  const H = h, W = H * data.aspect, BW = data.back ? H * data.back.aspect : W;
  const amp = data.mode === 'panel' ? 0.05 * (H / 2.1) : Math.max(0.09, Math.min(0.3, 0.11 * W)); // how far each face swells out: about a body's depth for the garment's width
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
      uBack: { value: mirrored ? 1 : 0 }, uDom: { value: dom } } });
    return [mk(res.mapTex, res.depthTex, W, false), res.backTex ? mk(res.backTex, res.backDepth, BW, false) : mk(res.mapTex, res.depthTex, W, true)];
  }, [res, amp, W, BW, H, data.dominant]);
  useEffect(() => () => { res.mapTex.dispose(); res.depthTex.dispose(); res.backTex?.dispose(); res.backDepth?.dispose(); res.geo.dispose(); res.backGeo?.dispose(); }, [res]);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); }, [mats]);
  // the face towards the viewer is drawn; the far one is hidden so its outline never shows round the edge
  const g = useRef(), fr = useRef(), bk = useRef(); const tmp = useMemo(() => ({ n: new THREE.Vector3(), p: new THREE.Vector3(), q: new THREE.Quaternion() }), []);
  useFrame(({ camera }) => {
    if (!g.current) return;
    g.current.getWorldQuaternion(tmp.q); g.current.getWorldPosition(tmp.p); tmp.n.set(0, 0, 1).applyQuaternion(tmp.q);
    const d = tmp.n.dot(tmp.p.sub(camera.position).negate().normalize());   // 1 = seen square from the front, -1 = from the back
    // seen from the side both faces show, so the piece has its full thickness there; otherwise only the near face is drawn
    if (fr.current) fr.current.visible = d > -0.16; if (bk.current) bk.current.visible = d < 0.16;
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
function Driver({ dragRef, autoRotate, view, snap, spinKey, pose, frontOnly }) {
  const rotY = useRef(dragRef.current.target); const first = useRef(true); const sw = useRef(0);
  // face the asked side squarely; `snap` changes each time Front, Back or the ruler is pressed, so it works even if that side was already chosen
  useEffect(() => { const d = dragRef.current, turn = Math.PI * 2; if (frontOnly) { if (snap) d.target = 0; } else if (view === 'back') d.target = Math.round((d.target - Math.PI) / turn) * turn + Math.PI; else if (view === 'front') d.target = Math.round(d.target / turn) * turn; d.last = Date.now(); }, [view, snap, dragRef, frontOnly]);
  // a full turn whenever the garment changes (new colour, new piece), so the change is seen from every side
  useEffect(() => { if (first.current) { first.current = false; return; } if (!frontOnly && autoRotate) dragRef.current.target += Math.PI * 2; dragRef.current.last = Date.now(); }, [spinKey, dragRef, frontOnly]); // eslint-disable-line react-hooks/exhaustive-deps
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
// A size change stretches the piece the way the size chart says: wider by the chest or waist, longer by the length.
function Sized({ sx = 1, sy = 1, children }) {
  const g = useRef(); const cur = useRef([sx, sy]);
  useFrame((_, dt) => { const k = Math.min(1, dt * 6); cur.current[0] += (sx - cur.current[0]) * k; cur.current[1] += (sy - cur.current[1]) * k; if (g.current) g.current.scale.set(cur.current[0], cur.current[1], cur.current[0]); });
  return <group ref={g}>{children}</group>;
}
// Measuring lines laid on the garment, with their figures. They sit on the piece and turn with it.
//   lines: [{ kind: 'across', at: 0..1 from the top, share?: 0..1 of the width (omit to follow the real outline), label }, { kind: 'length', label }]
function Measure({ data, h, lines }) {
  const W = h * data.aspect, H = h, z = 0.32, tick = 0.045;
  const Label = ({ at, children }) => <Html position={at} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}><span style={{ display: 'inline-block', whiteSpace: 'nowrap', background: '#111', color: '#fff', font: '500 12px/1 Poppins, sans-serif', padding: '5px 8px', borderRadius: 999 }}>{children}</span></Html>;
  return (
    <group>
      {lines.map((l, i) => {
        if (l.kind === 'across') {
          const row = data.span[Math.min(data.span.length - 1, Math.max(0, Math.round(l.at * (data.span.length - 1))))];
          const [a, b] = l.share ? [0.5 - l.share / 2, 0.5 + l.share / 2] : row || [0.2, 0.8];
          const x0 = (a - 0.5) * W, x1 = (b - 0.5) * W, y = H / 2 - l.at * H;
          return <group key={i}><Line points={[[x0, y, z], [x1, y, z]]} color="#111111" lineWidth={1.6} /><Line points={[[x0, y - tick, z], [x0, y + tick, z]]} color="#111111" lineWidth={1.6} /><Line points={[[x1, y - tick, z], [x1, y + tick, z]]} color="#111111" lineWidth={1.6} /><Label at={[(x0 + x1) / 2, y + 0.11, z]}>{l.label}</Label></group>;
        }
        const x = W / 2 + 0.1;
        return <group key={i}><Line points={[[x, H / 2, 0], [x, -H / 2, 0]]} color="#111111" lineWidth={1.6} /><Line points={[[x - tick, H / 2, 0], [x + tick, H / 2, 0]]} color="#111111" lineWidth={1.6} /><Line points={[[x - tick, -H / 2, 0], [x + tick, -H / 2, 0]]} color="#111111" lineWidth={1.6} /><Label at={[x + 0.02, 0, 0]}>{l.label}</Label></group>;
      })}
    </group>
  );
}

// items: [{ id, front, back, mode, h, x, y, z, sx, sy, lines }]
//   h      height on the stage; leave it out and the piece is fitted into its own `fit` box or the stage's ({ w, h }, in stage units)
//   sx, sy size-chart stretch; lines: measuring lines (see Measure)
export default function GarmentStage({ items, view = 'front', snap = 0, autoRotate = true, zoom = 5, fit = { w: 1.9, h: 2.2 }, onStatus, interactive = true, shadow = true, seg = 200, startAngle = -0.35 }) {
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
  // each piece is fitted into its box; `anchor` lets an outfit be stacked: 'bottom' = y is its lower edge, 'top' = y is its upper edge
  const ready = items.filter((i) => loaded[i.id]).map((i) => { const data = loaded[i.id].data, F = i.fit || fit, h = i.h || Math.min(F.h, F.w / data.aspect), hh = h * (i.sy || 1); return { ...i, data, h, y: i.anchor === 'bottom' ? (i.y || 0) + hh / 2 : i.anchor === 'top' ? (i.y || 0) - hh / 2 : i.y || 0 }; });
  const spinKey = ready.map((i) => loaded[i.id].key).join(';');
  const low = ready.length ? Math.min(...ready.map((i) => (i.y || 0) - (i.h * (i.sy || 1)) / 2)) : -1;
  const frontOnly = items.some((i) => !i.back); // a piece with no back photo is shown from the front and both sides only
  const widest = ready.length ? Math.max(...ready.map((i) => i.h * i.data.aspect * (i.sx || 1))) : 1;

  return (
    <div ref={wrap} className="absolute inset-0 touch-pan-y select-none" style={{ cursor: interactive ? 'grab' : 'default' }} {...pointer}>
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, zoom], fov: 32 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping }}>
        <Zoomer zoom={zoom} />
        <Driver dragRef={dragRef} autoRotate={autoRotate} view={view} snap={snap} spinKey={spinKey} pose={pose} frontOnly={frontOnly} />
        {ready.map((i) => <Turn key={i.id} pose={pose} x={i.x || 0} y={i.y || 0} z={i.z || 0}><Sized sx={i.sx} sy={i.sy}><GarmentMesh data={i.data} h={i.h} seg={seg} />{i.lines?.length > 0 && <Measure data={i.data} h={i.h} lines={i.lines} />}</Sized></Turn>)}
        {shadow && ready.length > 0 && <Shadow position={[0, low - 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[Math.min(2.6, widest * 0.9), 0.4, 1]} opacity={0.24} color="#000000" colorStop={0.05} />}
      </Canvas>
    </div>
  );
}
