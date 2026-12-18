/* Maqueta 3D de la red del edificio ED3.
   Coordenadas de los datos: las del modelo de SketchUp, en metros (x hacia el este, y hacia el norte, z hacia arriba).
   Las ubicaciones de los ambientes y equipos son referenciales y se pueden ajustar con "Ajustar ubicaciones". */
{
const CX = 16.7, CY = 10.8, PA = 3.45;           // centro del edificio y nivel de la planta alta
const T = p => new THREE.Vector3(p[0] - CX, p[2], -(p[1] - CY));
const COL = { net: 0x7b828c, edge: 0xe8731a, core: 0x1f5fbf, pa: 0x2e9a4a, pb: 0xc99700, old: 0x9a4b2a, bad: 0xd32f2f };
const CSS = { net: '#7b828c', edge: '#e8731a', core: '#1f5fbf', pa: '#2e9a4a', pb: '#c99700', old: '#9a4b2a' };

// ---------- Datos del proyecto ----------
// Centro de la planta alta según la forma del bloque norte del modelo
const inner = x => x < 25.7 ? 10.4 + 0.127 * (x - 10) : 13.1;
const outer = x => 15.5 + 0.165 * (x - 10);
const cPA = x => +((inner(x) + outer(x)) / 2).toFixed(2);

const gIn = x => 10.5 + 0.17 * (x - 10) + 0.15, gOut = x => 15.5 + 0.165 * (x - 10) - 0.25;
const uIn = x => x < 25.7 ? 10.5 + 0.127 * (x - 10) + 0.15 : 13.25, uOut = gOut;
const band = (a, b, fi, fo) => [[a, fi(a)], [b, fi(b)], [b, fo(b)], [a, fo(a)]];
const ROOMS = [
  ['Lab. CISCO', 4.6, 2.3, 0], ['Secretaría y Dirección', 10.6, 2.3, 0], ['MDF · Servidores', 14.3, 3.9, 0],
  ['Sala de docentes', 18.2, 2.3, 0], ['Lab. LLIKA', 24.6, 2.3, 0], ['L SIS 4', 24, 7.2, 0],
  ['SIS 3', 14, 12.6, 0], ['SIS 2', 2.5, 16.6, 0], ['CEISI', 2.5, 8.6, 0], ['Patio central', 10.5, 7.6, 0],
  ['SIS 6', 13.4, cPA(13.4), PA], ['SIS 5', 19.4, cPA(19.4), PA], ['SIS 4', 24.2, cPA(24.2), PA], ['Salón Dorado', 30.4, cPA(30.4), PA]
];

// t: tipo · l: capa · e: época (new = rediseño, old = red actual, both = ambas)
const D = [
  { id: 'NET', n: 'Internet', t: 'cloud', l: 'net', e: 'both', p: [14, -16, 7] },
  { id: 'ISP1', n: 'Centro de datos de la ciudadela', t: 'isp', l: 'net', e: 'both', p: [-9, 3.5, 0.6], d: { 'Función': 'Proveedor 1: la fibra actual del edificio', 'Ruta': 'Entra por el lado oeste' } },
  { id: 'ISP2', n: 'Proveedor 2', t: 'isp', l: 'net', e: 'new', p: [37, 9, 0.6], d: { 'Función': 'Segunda salida a internet', 'Ruta': 'Entra por el lado este, por otro trayecto', 'Costo': 'Entre Bs 599 y Bs 4780 al mes' } },
  { id: 'RTOLD', n: 'Router actual', t: 'router', l: 'old', e: 'old', p: [12.1, 13.0, 1.6], d: { 'Modelo': 'Cisco serie 1700', 'Estado': 'Único equipo conectado a internet, sin soporte del fabricante' } },
  { id: 'SWOLD', n: 'Switch actual del MDF', t: 'core', l: 'old', e: 'old', p: [12.1, 13.8, 1.1], d: { 'Modelo': 'Cisco Catalyst 3000, 24 puertos 10/100' } },
  { id: 'RT01', n: 'ED3-MDF-RT01', t: 'router', l: 'edge', e: 'new', p: [11.6, 13.0, 1.6], d: { 'Modelo': 'MikroTik CCR2004-16G-2S+', 'Rol': 'Router principal (VRRP prioridad alta)', 'VLAN 900': '10.30.6.210/29', 'Salida': 'Fibra de la ciudadela' } },
  { id: 'RT02', n: 'ED3-MDF-RT02', t: 'router', l: 'edge', e: 'new', p: [12.6, 13.0, 1.6], d: { 'Modelo': 'MikroTik CCR2004-16G-2S+', 'Rol': 'Router de respaldo (VRRP prioridad baja)', 'VLAN 900': '10.30.6.211/29', 'Salida': 'Proveedor 2' } },
  { id: 'SW01', n: 'ED3-MDF-SW01', t: 'core', l: 'core', e: 'new', p: [11.6, 13.8, 1.1], d: { 'Modelo': 'MikroTik CRS317-1G-16S+RM', 'Rol': 'Núcleo, par MLAG 1, puertas de enlace VRRP', 'VLAN 99': '10.30.6.166/27', 'VLAN 900': '10.30.6.212/29' } },
  { id: 'SW02', n: 'ED3-MDF-SW02', t: 'core', l: 'core', e: 'new', p: [12.6, 13.8, 1.1], d: { 'Modelo': 'MikroTik CRS317-1G-16S+RM', 'Rol': 'Núcleo, par MLAG 2', 'VLAN 99': '10.30.6.167/27', 'VLAN 900': '10.30.6.213/29' } },
  { id: 'SRV', n: 'Servidores del MDF', t: 'server', l: 'core', e: 'new', p: [13.9, 14.3, 0.8], d: { 'Equipos': 'NVR01 (.194), MON01 (.195), AAA01 (.196), WLC01 (.197)', 'VLAN': '60 · 10.30.6.192/28' } },
  { id: 'IDF1', n: 'ED3-IDF1-SW01', t: 'access', l: 'pb', e: 'new', p: [16.2, 12.6, 1.0], d: { 'Modelo': 'MikroTik CRS354-48P-4S+2Q+RM', 'Ubicación': 'Cuarto de servidores, junto a L SIS 4', 'Gestión': '10.30.6.162', 'Enlaces': '2 × 10 Gbps OM3 al núcleo', 'Sobresuscripción': '2,4:1' } },
  { id: 'IDF2', n: 'ED3-IDF2-SW01', t: 'access', l: 'pb', e: 'new', p: [18.7, 6.0, 1.0], d: { 'Modelo': 'MikroTik CRS328-24P-4S+RM', 'Ubicación': 'Junto a Lab. CISCO', 'Gestión': '10.30.6.163', 'Enlaces': '2 × 10 Gbps OM3 al núcleo' } },
  { id: 'IDF3', n: 'ED3-IDF3-SW01', t: 'access', l: 'pb', e: 'new', p: [6.4, 3.8, 1.0], d: { 'Modelo': 'MikroTik CRS328-24P-4S+RM', 'Ubicación': 'Junto a Lab. LLIKA', 'Gestión': '10.30.6.164', 'Enlaces': '2 × 10 Gbps OM3 al núcleo' } },
  { id: 'IDF4', n: 'ED3-IDF4-SW01', t: 'access', l: 'pa', e: 'new', p: [16.15, 12.3, PA + 1.0], d: { 'Modelo': 'MikroTik CRS328-24P-4S+RM', 'Ubicación': 'Gabinete nuevo de 9U en la planta alta, entre SIS 4 y SIS 5', 'Gestión': '10.30.6.165', 'Enlaces': '2 × 10 Gbps OM3 al núcleo', 'Sobresuscripción': '0,45:1' } },
  { id: 'IDF1o', n: 'IDF 1 actual', t: 'access', l: 'old', e: 'old', p: [16.2, 12.6, 1.0], d: { 'Equipo': 'Switch NewLink 10/100', 'Panel': '48 puertos' } },
  { id: 'IDF2o', n: 'IDF 2 actual', t: 'access', l: 'old', e: 'old', p: [18.7, 6.0, 1.0], d: { 'Equipo': 'Switch NewLink 10/100', 'Panel': '24 puertos' } },
  { id: 'IDF3o', n: 'IDF 3 actual', t: 'access', l: 'old', e: 'old', p: [6.4, 3.8, 1.0], d: { 'Equipo': 'Switch NewLink 10/100', 'Panel': '24 puertos' } },
];
const AP = (id, room, x, y, z, idf, dev) => ({ id, n: 'ED3-' + id, t: 'ap', l: z > 2 ? 'pa' : 'pb', e: 'new', p: [x, y, z], up: idf, room, dev,
  d: { 'Modelo': 'MikroTik cAP ax (Wi-Fi 6)', 'Ambiente': room, 'Gabinete': idf, 'Gestión': 'VLAN 70 (reserva DHCP)', ...(dev ? { 'Dispositivos en el pico': dev } : {}) } });
const zA = PA + 2.8, zB = 2.7;
const cB = x => +((gIn(x) + gOut(x)) / 2).toFixed(2);
D.push(
  AP('PA-SIS4-AP01', 'SIS 4', 13.2, cPA(13.2), zA, 'IDF4'),
  AP('PA-SIS5-AP01', 'SIS 5', 17.2, cPA(17.2), zA, 'IDF4', '59'), AP('PA-SIS5-AP02', 'SIS 5', 19.1, cPA(19.1) + 0.8, zA, 'IDF4', '59'), AP('PA-SIS5-AP03', 'SIS 5', 21.0, cPA(21.0), zA, 'IDF4', '59'),
  AP('PA-SIS6-AP01', 'SIS 6', 29.8, 14.6, zA, 'IDF4', '78'), AP('PA-SIS6-AP02', 'SIS 6', 31.0, 16.4, zA, 'IDF4', '78'), AP('PA-SIS6-AP03', 'SIS 6', 30.0, 17.8, zA, 'IDF4', '78'),
  AP('PA-SDORADO-AP01', 'Salón Dorado', 23.8, cPA(23.8), zA, 'IDF4'), AP('PA-SDORADO-AP02', 'Salón Dorado', 27.2, 17.0, zA, 'IDF4'),
  AP('PB-LSIS4-AP01', 'L SIS 4', 19.6, cB(19.6), zB, 'IDF1'), AP('PB-LSIS4-AP02', 'L SIS 4', 23.4, cB(23.4), zB, 'IDF1'), AP('PB-SIS3-AP01', 'Aula (bloque noreste)', 30.6, 16.0, zB, 'IDF1'),
  AP('PB-CISCO-AP01', 'Lab. CISCO', 24.0, 7.4, zB, 'IDF2'), AP('PB-CEISI-AP01', 'CEISI', 2.8, 11.7, zB, 'IDF2'), AP('PB-SIS2-AP01', 'Portería', 2.8, 16.6, zB, 'IDF2'),
  AP('PB-LLIKA-AP01', 'Lab. LLIKA', 4.0, 2.6, zB, 'IDF3'), AP('PB-SECRE-AP01', 'Secretaría', 10.2, 2.6, zB, 'IDF3'),
  { id: 'CAM01', n: 'ED3-PB-PATIO-CAM01', t: 'cam', l: 'pb', e: 'both', p: [16.4, 8.2, 2.6], up: 'IDF1', d: { 'Equipo': 'Cámara IP fija 1080p', 'VLAN': '50 · 10.30.6.101', 'Lugar': 'Patio central' } },
  { id: 'CAM02', n: 'ED3-PB-PASILLO-CAM02', t: 'cam', l: 'pb', e: 'both', p: [7.6, 12.6, 2.6], up: 'IDF2', d: { 'Equipo': 'Cámara IP fija 1080p', 'VLAN': '50 · 10.30.6.102', 'Lugar': 'Pasillo' } },
  { id: 'CAM03', n: 'ED3-PB-PASILLO-CAM03', t: 'cam', l: 'pb', e: 'both', p: [14.2, 3.6, 2.6], up: 'IDF3', d: { 'Equipo': 'Cámara IP fija 1080p', 'VLAN': '50 · 10.30.6.103', 'Lugar': 'Pasillo' } },
  { id: 'APo1', n: 'AP actual de la planta alta', t: 'ap', l: 'old', e: 'old', p: [24.0, cPA(24.0), zA], d: { 'Equipo': 'AP Wi-Fi 5 (802.11ac)', 'Lugar': 'Salón Dorado', 'Carga': 'Hasta 204 estudiantes (unos 408 dispositivos) el miércoles de 14:00 a 16:00' } },
  { id: 'APo2', n: 'AP actual 1 de la planta baja', t: 'ap', l: 'old', e: 'old', p: [10.2, 2.6, zB], up: 'IDF3o', d: { 'Equipo': 'AP Wi-Fi 5 (802.11ac)', 'Ubicación': 'Referencial' } },
  { id: 'APo3', n: 'AP actual 2 de la planta baja', t: 'ap', l: 'old', e: 'old', p: [23.5, 7.5, zB], up: 'IDF1o', d: { 'Equipo': 'AP Wi-Fi 5 (802.11ac)', 'Ubicación': 'Referencial' } }
);
D.find(d => d.id === 'APo1').up = 'IDF1o';
for (const d of D) d.p0 = d.p.slice();

const VLANS = [
  [10, 'ESTUDIANTES', '10.30.0.0/22'], [15, 'INVITADOS', '10.30.4.0/24'], [20, 'DOCENTES', '10.30.5.0/25'],
  [40, 'LAB-LSIS4', '10.30.5.128/26'], [41, 'LAB-LLIKA', '10.30.5.192/26'], [42, 'LAB-PRACTICAS', '10.30.6.0/26'],
  [30, 'ADMINISTRACION', '10.30.6.64/27'], [50, 'CAMARAS', '10.30.6.96/27'], [70, 'AP-GESTION', '10.30.6.128/27'],
  [99, 'GESTION', '10.30.6.160/27'], [60, 'SERVIDORES', '10.30.6.192/28'], [900, 'TRANSITO-BORDE', '10.30.6.208/29']
];

// ---------- Enlaces (rutas por pasillos, a la altura del cielo raso) ----------
const C0 = 2.9, C1 = PA + 3.0;
const at = id => D.find(d => d.id === id).p;
const LINKS = [];   // {a,b,k,pts(), e}
const L = (a, b, k, e, via) => LINKS.push({ a, b, k, e, via: via || [] });
// k: wan, fibra, cobre, mlag
L('ISP1', 'NET', 'wan', 'both', [[-12, -6, 6]]);
L('ISP2', 'NET', 'wan', 'new', [[34, -10, 6]]);
L('ISP1', 'RT01', 'wan', 'new', [[-1, 14.6, 0.3], [0.5, 14.6, C0], [9.9, 13.0, C0]]);
L('ISP1', 'RTOLD', 'wan', 'old', [[-1, 14.6, 0.3], [0.5, 14.6, C0], [9.9, 13.0, C0]]);
L('ISP2', 'RT02', 'wan', 'new', [[31.2, 10.6, 0.3], [30.4, 10.6, C0], [17.0, 12.2, C0], [12.6, 12.2, C0]]);
L('RT01', 'SW01', 'cobre', 'new'); L('RT01', 'SW02', 'cobre', 'new'); L('RT02', 'SW01', 'cobre', 'new'); L('RT02', 'SW02', 'cobre', 'new');
L('SW01', 'SW02', 'mlag', 'new'); L('SW01', 'SRV', 'cobre', 'new'); L('SW02', 'SRV', 'cobre', 'new');
L('RTOLD', 'SWOLD', 'cobre', 'old');
const trunk = (sw, idf, off, e, k) => {
  const o = off;
  const r = {
    IDF1: [[13.6, 12.9 + o, C0], [16.2, 12.9 + o, C0]],
    IDF2: [[14.4, 12.1 + o, C0], [17.4 + o, 11.4, C0], [18.7 + o, 6.0, C0]],
    IDF3: [[10.0, 12.3 + o, C0], [5.6 + o, 12.3, C0], [5.6 + o, 4.3, C0], [6.4, 4.3, C0]],
    IDF4: [[14.2, 12.4 + o, C0], [16.15 + o, 12.4, C0], [16.15 + o, 12.4, C1], [16.15, 12.3, C1]]
  }[idf.replace('o', '')];
  L(sw, idf, k, e, r);
};
for (const i of ['IDF1', 'IDF2', 'IDF3', 'IDF4']) { trunk('SW01', i, 0, 'new', 'fibra'); trunk('SW02', i, 0.35, 'new', 'fibra'); }
for (const i of ['IDF1o', 'IDF2o', 'IDF3o']) trunk('SWOLD', i, 0.17, 'old', 'cobre');
for (const d of D) if (d.up) L(d.up, d.id, 'cobre', d.e);
function pts(lk) {
  const a = at(lk.a), b = at(lk.b);
  const ceil = (a[2] > PA || b[2] > PA) ? C1 : C0;
  if (lk.k === 'cobre' && lk.via.length === 0 && D.find(d => d.id === lk.a).t === 'access') {
    return [a, [a[0], a[1], ceil], [b[0], a[1], ceil], [b[0], b[1], ceil], b];
  }
  return [a, ...lk.via, b];
}

// ---------- Escena ----------
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.localClippingEnabled = true;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, 1, 0.3, 500);
cam.position.set(-26, 30, 38);
const ctl = new THREE.OrbitControls(cam, renderer.domElement);
ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * 0.49; ctl.minDistance = 6; ctl.maxDistance = 140;
scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa3ad, 0.75));
const sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(-20, 40, 25); scene.add(sun);
const dark = matchMedia('(prefers-color-scheme: dark)');
function skyColor() {
  const t = document.documentElement.dataset.theme;
  const isDark = t ? t === 'dark' : dark.matches;
  renderer.setClearColor(isDark ? 0x1a1e24 : 0xeef1f4);
}
skyColor(); dark.addEventListener('change', skyColor);
new MutationObserver(skyColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshLambertMaterial({ color: 0xc9ccc4 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.07; scene.add(ground);

// ---------- Edificio ----------
const bld = new THREE.Group(), roofs = new THREE.Group(); scene.add(bld, roofs);
async function loadModel() {
  const res = await fetch('model.json');
  const total = 269372; const rd = res.body.getReader(); const parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length;
    document.getElementById('pct').textContent = Math.min(99, Math.round(got / total * 100)) + ' %'; }
  const txt = new TextDecoder().decode(await new Blob(parts).arrayBuffer());
  return JSON.parse(txt);
}
function buildModel(M) {
  const V = M.v, groups = new Map();
  const vec = i => new THREE.Vector3(V[3 * i], V[3 * i + 1], V[3 * i + 2]);
  for (const f of M.f) {
    const [m, n, ...loops] = f;
    const N = new THREE.Vector3(n[0], n[1], n[2]).normalize();
    const U = Math.abs(N.z) < 0.9 ? new THREE.Vector3(0, 0, 1).cross(N).normalize() : new THREE.Vector3(1, 0, 0).cross(N).normalize();
    const W = N.clone().cross(U);
    const P = loops.map(lp => lp.map(vec));
    const P2 = P.map(lp => lp.map(p => new THREE.Vector2(p.dot(U), p.dot(W))));
    let tris; try { tris = THREE.ShapeUtils.triangulateShape(P2[0], P2.slice(1)); } catch (e) { continue; }
    const flat = P.flat();
    const zmin = Math.min(...flat.map(p => p.z));
    const isRoof = (m >= 0 && /Roofing/.test(M.m[m].n)) || (N.z > 0.3 && zmin > 2.0) || (N.z < -0.3 && zmin > 2.0);
    const key = (m < 0 ? 999 : m) + (isRoof ? 1000 : 0);
    if (!groups.has(key)) groups.set(key, []);
    const g = groups.get(key);
    for (const t of tris) for (const i of t) { const p = flat[i]; g.push(p.x - CX, p.z, -(p.y - CY)); }
  }
  for (const [key, arr] of groups) { const m = key % 1000, roofG = key >= 1000;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    const color = m < 0 || m === 999 ? 0xefece4 : new THREE.Color(M.m[m].c);
    const mat = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, clippingPlanes: [clip], polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    (roofG ? roofs : bld).add(new THREE.Mesh(geo, mat));
  }
  const E = M.e, ep = new Float32Array(E.length * 3);
  for (let i = 0; i < E.length; i++) { const k = E[i]; ep.set([V[3 * k] - CX, V[3 * k + 2], -(V[3 * k + 1] - CY)], 3 * i); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
  bld.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0x3a3f48, transparent: true, opacity: 0.35, clippingPlanes: [clip] })));
}

// ---------- Equipos ----------
const devG = new THREE.Group(), linkG = new THREE.Group(), wifiG = new THREE.Group(), pktG = new THREE.Group();
scene.add(devG, linkG, wifiG, pktG);
const S = 1.8;  // escala visual de los equipos
const lam = c => new THREE.MeshLambertMaterial({ color: c });
const GEO = {
  router: new THREE.BoxGeometry(0.55 * S, 0.22 * S, 0.4 * S), core: new THREE.BoxGeometry(0.6 * S, 0.14 * S, 0.42 * S),
  access: new THREE.BoxGeometry(0.62 * S, 0.16 * S, 0.42 * S), server: new THREE.BoxGeometry(0.35 * S, 0.7 * S, 0.5 * S),
  ap: new THREE.CylinderGeometry(0.24 * S, 0.24 * S, 0.07 * S, 24), cam: new THREE.BoxGeometry(0.16 * S, 0.14 * S, 0.34 * S),
  isp: new THREE.CylinderGeometry(0.5, 0.7, 1.4, 8), cloud: new THREE.IcosahedronGeometry(2.2, 1),
  rack: new THREE.BoxGeometry(0.75 * S, 1.3 * S, 0.55 * S)
};
const meshes = new Map();
function makeDev(d) {
  const g = new THREE.Group(); g.userData.id = d.id;
  const c = COL[d.l];
  const body = new THREE.Mesh(GEO[d.t], d.t === 'ap' ? lam(0xffffff) : d.t === 'cloud' ? new THREE.MeshLambertMaterial({ color: 0xdfe5ec, transparent: true, opacity: 0.92 }) : lam(c));
  body.userData.id = d.id; g.add(body);
  if (d.t === 'ap') { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25 * S, 0.035 * S, 8, 32), lam(c)); ring.rotation.x = Math.PI / 2; ring.userData.id = d.id; g.add(ring); }
  if (d.t === 'access' && d.e !== 'old') { const r = new THREE.Mesh(GEO.rack, new THREE.MeshLambertMaterial({ color: 0x2b2f36, transparent: true, opacity: 0.18 })); r.position.y = -0.2; r.userData.id = d.id; g.add(r); }
  g.position.copy(T(d.p)); devG.add(g); meshes.set(d.id, g);
}
// Vínculo de datos: posición guardada por el usuario
const KEY = 'ed3-posiciones-v2';
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const d of D) if (s[d.id]) d.p = s[d.id]; } catch (e) {}

// ---------- Etiquetas HTML ----------
const lblBox = document.getElementById('labels'); const LBL = [];
function addLabel(txt, p, cls, color, ref) {
  const el = document.createElement('div'); el.className = 'lb ' + cls; el.textContent = txt;
  if (color) el.style.setProperty('--c', color);
  lblBox.appendChild(el); LBL.push({ el, p, ref }); return el;
}

// ---------- Estado de la vista ----------
const st = { era: 'new', show: new Set(['net', 'edge', 'core', 'pa', 'pb']), labels: true, cab: true, wifi: false, view: 'all', fail: null, flow: null, apLabels: false, edit: false, focus: null };
let linkObjs = [];
function rebuildLinks() {
  linkG.clear(); linkObjs = [];
  for (const lk of LINKS) {
    const vis = lk.e === 'both' || lk.e === st.era;
    if (!vis) continue;
    const P = pts(lk).map(T);
    const color = lk.k === 'wan' ? (st.era === 'old' && lk.a === 'ISP1' ? COL.bad : 0x55606e) : lk.k === 'fibra' ? 0x00a3c4 : lk.k === 'mlag' ? COL.core : 0x8a8f98;
    const geo = new THREE.BufferGeometry().setFromPoints(P);
    const mat = lk.k === 'cobre' ? new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }) : new THREE.LineBasicMaterial({ color });
    const line = new THREE.Line(geo, mat); line.userData.lk = lk;
    linkG.add(line);
    if (lk.k !== 'cobre') { // tubo para que se vea grueso
      const curve = new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, P.length * 8, lk.k === 'wan' ? 0.07 : 0.035, 6, false), new THREE.MeshBasicMaterial({ color }));
      tube.userData.lk = lk; linkG.add(tube); linkObjs.push(tube);
    }
    linkObjs.push(line);
  }
  applyFail();
}
function applyFail() {
  for (const o of linkObjs) {
    const lk = o.userData.lk; const down = isDown(lk);
    o.material.color.set(down ? COL.bad : (lk.k === 'wan' ? (st.era === 'old' && lk.a === 'ISP1' && lk.b !== 'NET' ? COL.bad : 0x55606e) : lk.k === 'fibra' ? 0x00a3c4 : lk.k === 'mlag' ? COL.core : 0x8a8f98));
    o.material.transparent = true; o.material.opacity = down ? 0.9 : (lk.k === 'cobre' ? 0.55 : 1);
  }
  for (const [id, g] of meshes) g.children.forEach(c => { if (c.material && c.material.emissive) c.material.emissive.set(st.fail === 'sw01' && id === 'SW01' ? 0x550000 : 0x000000); });
}
const isDown = lk => (st.fail === 'fibra' && ((lk.a === 'ISP1' && (lk.b === 'RT01' || lk.b === 'RTOLD')))) ||
  (st.fail === 'troncal' && lk.a === 'SW01' && lk.b === 'IDF4') ||
  (st.fail === 'sw01' && (lk.a === 'SW01' || lk.b === 'SW01'));

function applyVisibility() {
  clip.constant = st.view === 'pb' ? 3.0 : 1000;
  roofs.visible = st.view === 'all';
  for (const d of D) {
    const g = meshes.get(d.id);
    const eraOk = d.e === 'both' || d.e === st.era;
    const floorOk = !(st.view === 'pb' && d.p[2] > PA);
    g.visible = eraOk && floorOk && st.show.has(d.l === 'old' ? (d.p[2] > PA ? 'pa' : 'pb') : d.l);
  }
  linkG.visible = st.cab;
  wifiG.visible = st.wifi;
  rebuildWifi();
}
function rebuildWifi() {
  wifiG.clear();
  if (!st.wifi) return;
  for (const d of D) {
    if (d.t !== 'ap' || !(d.e === st.era)) continue;
    if (st.view === 'pb' && d.p[2] > PA) continue;
    const over = d.id === 'APo1';
    const r = over ? 9 : 5.5;
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: over ? COL.bad : (d.p[2] > PA ? COL.pa : COL.pb), transparent: true, opacity: over ? 0.28 : 0.2, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; const fl = d.p[2] > PA ? PA + 0.08 : 0.08;
    m.position.copy(T([d.p[0], d.p[1], fl])); wifiG.add(m);
  }
}

// ---------- Paquetes animados ----------
let pkts = [];
function pathFor(ids) {
  const out = [];
  for (let i = 0; i < ids.length - 1; i++) {
    let lk = LINKS.find(l => l.a === ids[i] && l.b === ids[i + 1] && (l.e === 'both' || l.e === st.era)), rev = false;
    if (!lk) { lk = LINKS.find(l => l.b === ids[i] && l.a === ids[i + 1] && (l.e === 'both' || l.e === st.era)); rev = true; }
    if (!lk) continue;
    let P = pts(lk).map(T); if (rev) P = P.reverse();
    if (out.length) P.shift(); out.push(...P);
  }
  return out;
}
function setFlow(ids, color, broken) {
  pktG.clear(); pkts = [];
  if (!ids) return;
  const P = pathFor(ids);
  const seg = []; let len = 0;
  for (let i = 0; i < P.length - 1; i++) { const l = P[i].distanceTo(P[i + 1]); seg.push([P[i], P[i + 1], len, l]); len += l; }
  const stopAt = broken ? len * broken : len;
  for (let k = 0; k < 6; k++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color }));
    pktG.add(s); pkts.push({ s, seg, len: stopAt, off: k / 6 });
  }
  if (broken) {
    const x = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: COL.bad, transparent: true, opacity: 0.6 }));
    const q = posAt(seg, stopAt); x.position.copy(q); pktG.add(x);
  }
}
function posAt(seg, d) {
  for (const [a, b, s, l] of seg) if (d <= s + l) return a.clone().lerp(b, l ? (d - s) / l : 0);
  return seg.length ? seg[seg.length - 1][1].clone() : new THREE.Vector3();
}

// ---------- Ambientes: pisos, tabiques y mobiliario ----------
// Cada ambiente es un cuadrilátero (esquinas en sentido antihorario, en metros del modelo).
// Bordes: x = muro exterior del modelo (no se dibuja), w = tabique, d = tabique con puerta. b = borde donde va la pizarra.
const AMB = [
  { n: 'Lab. LLIKA', k: 'lab', z: 0, q: [[2.2, 0.55], [7.0, 0.55], [7.0, 4.5], [0.45, 4.5]], e: 'xwdx', b: 1 },
  { n: 'Secretaría', k: 'ofi', z: 0, q: [[7.1, 0.55], [13.2, 0.55], [13.2, 4.5], [7.1, 4.5]], e: 'xwdw', b: 1 },
  { n: 'Pasillo', k: 'pas', z: 0, q: [[13.3, 0.55], [15.2, 0.55], [15.2, 4.5], [13.3, 4.5]], e: 'xwow' },
  { n: 'Sala de docentes', k: 'ofi', z: 0, q: [[15.3, 0.55], [27.95, 0.55], [28.8, 4.5], [15.6, 4.5]], e: 'xxdw', b: 1 },
  { n: 'Lab. CISCO', k: 'lab', z: 0, q: [[16.1, 4.75], [28.85, 4.75], [30.35, 10.05], [17.8, 10.05]], e: 'wxwd', b: 2 },
  { n: 'MDF · Servidores y almacén', k: 'mdf', z: 0, q: band(10.3, 17.0, gIn, gOut), e: 'dwxw', b: 2 },
  { n: 'L SIS 4', k: 'lab', z: 0, q: band(17.1, 25.6, gIn, gOut), e: 'dwxw', b: 1 },
  { n: 'Aula', k: 'aula', z: 0, q: [[28.8, 13.3], [31.2, 13.3], [32.85, 18.8], [28.8, 18.3]], e: 'dxxw', b: 3 },
  { n: 'Aula', k: 'aula', z: 0, q: [[0.45, 4.75], [5.1, 4.75], [5.1, 9.4], [0.45, 9.4]], e: 'wdwx', b: 0 },
  { n: 'CEISI', k: 'ofi', z: 0, q: [[0.45, 9.55], [5.1, 9.55], [5.1, 13.9], [0.45, 13.9]], e: 'wdwx', b: 2 },
  { n: 'Portería', k: 'ofi', z: 0, q: [[0.45, 14.05], [5.2, 14.05], [5.2, 19.1], [0.45, 19.1]], e: 'wdxx', b: 0 },
  { n: 'Pasillo', k: 'pas', z: 0, q: [[5.3, 11.3], [9.9, 10.75], [9.9, 14.0], [5.3, 14.0]], e: 'oooo' },
  { n: 'SIS 4', k: 'aula', z: PA, q: band(10.4, 16.1, uIn, uOut), e: 'dwxx', b: 3 },
  { n: 'SIS 5', k: 'aula', z: PA, q: band(16.2, 22.0, uIn, uOut), e: 'dwxw', b: 3 },
  { n: 'Salón Dorado', k: 'salon', z: PA, q: band(22.1, 25.65, uIn, uOut), e: 'dwxo', b: 3 },
  { n: '', k: 'salon', z: PA, q: [[25.65, 15.85], [28.8, 15.85], [28.8, uOut(28.8)], [25.65, uOut(25.65)]], e: 'wwxo' },
  { n: 'Aula', k: 'aula', z: PA, q: [[28.9, 13.3], [31.2, 13.3], [33.0, 18.95], [28.9, 18.33]], e: 'xxxw', b: 3 }
];
const FLOOR = { lab: 0x9fb0bb, aula: 0xbfb39b, ofi: 0xb9976a, mdf: 0x9aa4ae, esc: 0xb5ad9f, pas: 0xc2bcae, salon: 0xa0703f };
const furn = new THREE.Group(); scene.add(furn);
function buildRooms() {
  const M = c => new THREE.MeshLambertMaterial({ color: c, clippingPlanes: [clip] });
  const mats = { wall: M(0xf1eee6), desk: M(0xc9a27a), chair: M(0x35577d), mon: M(0x202328), board: M(0xffffff), frame: M(0x7d8590), tdesk: M(0x8b5e3c),
    cab: M(0x9aa1a9), rack: M(0x2b2f36), seat: M(0x8c2f39), stage: M(0x6e4527), step: M(0xbdb6aa), door: M(0x7a4a2a), leaf: M(0x5d8f3a), trunk: M(0x6b4a2f), bench: M(0x8a6a4a) };
  const boxes = {}; for (const k in mats) boxes[k] = [];
  // caja: centro (x,y,z en metros del modelo), tamaño a lo largo de u, alto, a lo largo de v, ángulo de u
  const box = (k, x, y, z, su, sh, sv, a) => boxes[k].push([x, y, z, su, sh, sv, a]);
  for (const R of AMB) {
    let q = R.q.map(p => p.slice()), e = R.e;
    // pisos
    const shp = new THREE.Shape(q.map(p => new THREE.Vector2(p[0] - CX, p[1] - CY)));
    const fl = new THREE.Mesh(new THREE.ShapeGeometry(shp), new THREE.MeshLambertMaterial({ color: FLOOR[R.k], clippingPlanes: [clip], side: THREE.DoubleSide }));
    fl.rotation.x = -Math.PI / 2; fl.position.y = R.z + 0.03; furn.add(fl);
    const H = R.z > 0 ? 2.85 : 2.75;
    // tabiques
    for (let i = 0; i < 4; i++) {
      if (e[i] !== 'w' && e[i] !== 'd') continue;
      const A = q[i], B = q[(i + 1) % 4], L = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]);
      const seg = (s0, s1, k = 'wall', h = H, zb = 0) => { const sm = (s0 + s1) / 2; box(k, A[0] + (B[0] - A[0]) * sm, A[1] + (B[1] - A[1]) * sm, R.z + zb + h / 2, (s1 - s0) * L, h, 0.1, a); };
      if (e[i] === 'w') seg(0, 1);
      else { const g0 = Math.max(0.05, 0.72 - 0.5 / L), g1 = Math.min(0.97, 0.72 + 0.5 / L); seg(0, g0); seg(g1, 1); seg(g0, g1, 'wall', H - 2.1, 2.1);
        // hoja de la puerta, entreabierta
        const px = A[0] + (B[0] - A[0]) * g0, py = A[1] + (B[1] - A[1]) * g0, aa = a + 1.1, w = (g1 - g0) * L;
        box('door', px + Math.cos(aa) * w / 2, py + Math.sin(aa) * w / 2, R.z + 1.03, w, 2.05, 0.05, aa); }
    }
    if (R.b === undefined) { if (R.k === 'esc') stairs(R, box); continue; }
    // girar para que la pizarra quede en el borde 0
    for (let i = 0; i < R.b; i++) q.push(q.shift());
    const [P0, P1, P2, P3] = q;
    const pt = (s, t) => { const a = [P0[0] + (P1[0] - P0[0]) * s, P0[1] + (P1[1] - P0[1]) * s], b = [P3[0] + (P2[0] - P3[0]) * s, P3[1] + (P2[1] - P3[1]) * s]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    const W = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), Dp = Math.hypot((P3[0] + P2[0]) / 2 - (P0[0] + P1[0]) / 2, (P3[1] + P2[1]) / 2 - (P0[1] + P1[1]) / 2);
    const a = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]);
    const vx = -Math.sin(a), vy = Math.cos(a);       // hacia dentro, lejos de la pizarra
    const off = (p, d) => [p[0] + vx * d, p[1] + vy * d];
    const z = R.z;
    if (R.k !== 'mdf') {
      // pizarra
      const bw = Math.min(3.0, W * 0.5), bp = off(pt(0.5, 0), 0.12);
      box('frame', bp[0], bp[1], z + 1.5, bw + 0.1, 1.3, 0.05, a); const bq = off(bp, 0.03); box('board', bq[0], bq[1], z + 1.5, bw, 1.2, 0.04, a);
    }
    if (R.k === 'aula' || R.k === 'lab') {
      const tp = off(pt(0.8, 0), 0.9); box('tdesk', tp[0], tp[1], z + 0.38, 1.3, 0.76, 0.65, a);
      const lab = R.k === 'lab', du = lab ? 1.1 : 0.85, dv = lab ? 1.35 : 1.1;
      const nU = Math.max(1, Math.floor((W - 1.4) / du)), nV = Math.max(1, Math.floor((Dp - 2.2) / dv));
      for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) {
        const s = (0.7 + du * (i + 0.5) + (W - 1.4 - nU * du) / 2) / W, t = (1.9 + dv * j) / Dp;
        if (t > 0.97) continue;
        const c = pt(s, t);
        box('desk', c[0], c[1], z + 0.74, lab ? 0.95 : 0.62, 0.04, lab ? 0.6 : 0.45, a);
        const ch = off(c, lab ? 0.55 : 0.45); box('chair', ch[0], ch[1], z + 0.45, 0.42, 0.05, 0.42, a);
        const bk = off(ch, 0.2); box('chair', bk[0], bk[1], z + 0.68, 0.42, 0.42, 0.04, a);
        if (lab) { const m = off(c, -0.15); box('mon', m[0], m[1], z + 0.98, 0.5, 0.32, 0.04, a); }
      }
    } else if (R.k === 'ofi') {
      for (const [s, t] of [[0.33, 0.45], [0.67, 0.45], [0.33, 0.72], [0.67, 0.72]]) {
        const c = pt(s, t); box('tdesk', c[0], c[1], z + 0.38, 1.3, 0.76, 0.7, a);
        const m = off(c, -0.15); box('mon', m[0], m[1], z + 0.98, 0.5, 0.32, 0.04, a);
        const ch = off(c, 0.6); box('chair', ch[0], ch[1], z + 0.45, 0.45, 0.05, 0.45, a);
      }
      for (const s of [0.2, 0.42, 0.64, 0.86]) { const c = off(pt(s, 1), -0.35); box('cab', c[0], c[1], z + 0.9, 0.85, 1.8, 0.45, a); }
    } else if (R.k === 'mdf') {
      for (const s of [0.2, 0.48, 0.76]) { const c = off(pt(s, 0), 0.6); box('rack', c[0], c[1], z + 1.0, 0.62, 2.0, 0.8, a); }
    } else if (R.k === 'salon') {
      const sd = Math.min(1.6, Dp * 0.3); const st0 = off(pt(0.5, 0), sd / 2 + 0.1); box('stage', st0[0], st0[1], z + 0.2, W - 0.4, 0.4, sd, a);
      const lp = off(pt(0.3, 0), sd * 0.6); box('tdesk', lp[0], lp[1], z + 0.4 + 0.55, 0.5, 1.1, 0.4, a);
      const nU = Math.floor((W - 1.0) / 0.55), nV = Math.max(1, Math.floor((Dp - sd - 0.9) / 0.85));
      for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) {
        if (i === Math.floor(nU / 2)) continue;  // pasillo central
        const c = pt((0.5 + 0.55 * (i + 0.5)) / W, (sd + 0.55 + 0.85 * j) / Dp);
        box('seat', c[0], c[1], z + 0.45, 0.45, 0.06, 0.45, a); const bk = off(c, 0.22); box('seat', bk[0], bk[1], z + 0.72, 0.45, 0.5, 0.05, a);
      }
    }
  }
  // patio: árboles y bancas
  for (const [x, y] of [[6.2, 5.8], [15.2, 6.0], [6.2, 9.6]]) { box('trunk', x, y, 1.0, 0.25, 2.0, 0.25, 0); box('leaf', x, y, 2.7, 2.2, 2.0, 2.2, 0.6); }
  for (const [x, y, a] of [[9, 5.3, 0], [13, 5.3, 0], [5.8, 7.6, Math.PI / 2]]) box('bench', x, y, 0.45, 1.6, 0.1, 0.45, a);
  // a mallas instanciadas
  const unit = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(0.5, 1), m4 = new THREE.Matrix4(), qn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const k in boxes) {
    const L = boxes[k]; if (!L.length) continue;
    const im = new THREE.InstancedMesh(k === 'leaf' ? ball : unit, mats[k], L.length);
    L.forEach(([x, y, z, su, sh, sv, a], i) => { qn.setFromAxisAngle(up, a); m4.compose(T([x, y, z]), qn, new THREE.Vector3(su, sh, sv)); im.setMatrixAt(i, m4); });
    furn.add(im);
  }
}
function stairs(R, box) {
  // dos tramos de 10 peldaños con descanso, de la planta baja a la planta alta
  const [P0, P1, P2, P3] = R.q; const xm = (P0[0] + P1[0]) / 2, w = (P1[0] - P0[0]) / 2 - 0.1;
  const y0 = Math.max(P0[1], P1[1]) + 0.4, n = 10, rise = PA / (2 * n), run = 0.3;
  for (let i = 0; i < n; i++) {
    box('step', P0[0] + 0.05 + w / 2, y0 + run * (i + 0.5), rise * (i + 1) / 2, w, rise * (i + 1), run, 0);
    box('step', xm + 0.05 + w / 2, y0 + run * (n - i - 0.5), PA / 2 + rise * (i + 1) / 2, w, PA / 2 + rise * (i + 1), run, 0);
  }
  box('step', xm, y0 + run * n + 0.6, PA / 2 - 0.05, 2 * w + 0.1, 0.1, 1.2, 0);
}

// ---------- Recorrido ----------
const big = a => '<div class="big">' + a.map(([v, t, c]) => `<div style="--c:${c || 'var(--ink)'}"><b>${v}</b><span>${t}</span></div>`).join('') + '</div>';
const chips = a => a.map(([t, c]) => `<span class="chip" style="--c:${c}"><i></i>${t}</span>`).join('');
const FLOW_NEW = ['PA-SIS6-AP01', 'IDF4', 'SW01', 'RT01', 'ISP1', 'NET'];
const STEPS = [
  { t: 'El edificio ED3', cam: [[-26, 30, 37], [1, 0, 1]], era: 'new', view: 'open', wifi: false, show: 'all',
    h: `<p>El ED3 rodea un patio central. La planta baja ocupa todo el anillo y la planta alta está en el bloque del fondo, con SIS 4, SIS 5, el Salón Dorado y un aula más.</p>
    ${big([['1216', 'estudiantes con clases en el edificio'], ['282', 'estudiantes a la vez en el pico (miércoles, 14:00 a 16:00)'], ['204', 'de ellos en la planta alta'], ['17', 'puntos de acceso en el rediseño', CSS.pa]])}
    <p>Gira el modelo con el mouse o el dedo. Con los botones de arriba puedes quitar los techos, cortar el edificio en la planta baja, ocultar el cableado o ver la cobertura Wi-Fi.</p>
    ${chips([['Internet y proveedores', CSS.net], ['Borde', CSS.edge], ['Núcleo', CSS.core], ['Acceso planta alta', CSS.pa], ['Acceso planta baja', CSS.pb]])}
    <p class="small">Los ambientes siguen la distribución real del edificio. Los AP, cámaras y gabinetes se pueden mover con «Ajustar ubicaciones».</p>` },
  { t: 'La red actual', cam: [[-20, 34, 40], [2, 1, -2]], era: 'old', view: 'open', wifi: true, flow: [['APo1', 'IDF1o', 'SWOLD', 'RTOLD', 'ISP1', 'NET'], 0xd32f2f],
    h: `<p>Todo el tráfico externo depende de tres elementos en serie. Si falla cualquiera, nadie en el ED3 sale a internet.</p>
    <ul><li><b>Fibra con una sola ruta</b> desde la ciudadela, que ya sufrió cortes.</li><li><b>Un router Cisco serie 1700</b>, sin soporte del fabricante.</li><li><b>El centro de datos de la ciudadela</b>, por donde pasa todo.</li></ul>
    ${big([['3', 'AP Wi-Fi 5 en todo el edificio', CSS.old], ['1', 'AP para la planta alta', CSS.old], ['408', 'dispositivos en ese AP en el pico', CSS.old], ['100 Mbps', 'entre el MDF y los IDF']])}
    <p>Además la red es plana: estudiantes, docentes, cámaras y laboratorios comparten un solo dominio de difusión.</p>` },
  { t: 'Borde redundante', cam: [[-8, 28, 34], [-3, 1, -1]], era: 'new', view: 'pb', wifi: false, focus: ['net', 'edge', 'core'], flow: [FLOW_NEW, 0x00a862],
    h: `<p>Dos routers MikroTik CCR2004-16G-2S+ en el MDF. RT01 usa la fibra de la ciudadela y RT02 una segunda salida que entra por otro trayecto físico.</p>
    ${big([['VRRP', 'dirección virtual 10.30.6.209 para el núcleo', CSS.edge], ['3,6 s', 'para pasar a RT02 si cae RT01 o su salida', CSS.edge], ['99 %', 'supuesto para cada salida'], ['99,99 %', 'con las dos en paralelo']])}
    <p>Cada router hace NAT hacia su proveedor. El objetivo de disponibilidad del proyecto es 99,5 %.</p>` },
  { t: 'Núcleo colapsado', cam: [[-11, 9, 7], [-4.4, 1.2, -2.6]], era: 'new', view: 'pb', focus: ['edge', 'core'],
    h: `<p>Dos switches MikroTik CRS317-1G-16S+RM hacen de núcleo y distribución a la vez. Trabajan como un par MLAG y comparten las puertas de enlace de las 12 VLAN con VRRP.</p>
    ${big([['2 × 10G', 'por cada IDF, uno a cada switch', CSS.core], ['12', 'puertas de enlace virtuales', CSS.core]])}
    <p>Los servidores del MDF (NVR, monitoreo, RADIUS y controlador Wi-Fi) están en la VLAN 60. Haz clic en cada equipo para ver sus direcciones.</p>` },
  { t: 'Acceso: cuatro gabinetes', cam: [[-26, 30, 30], [1, 1, -1]], era: 'new', view: 'open', focus: ['core', 'pa', 'pb'],
    h: `<p>El MDF y el IDF 1 están en el cuarto de servidores, junto a L SIS 4. Cada gabinete de acceso tiene dos enlaces de fibra OM3 de 10 Gbps, uno a cada switch del núcleo. Si se corta uno, el otro sigue.</p>
    <table><tr><th>Gabinete</th><th>Switch</th><th>Atiende</th></tr>
    <tr><td>IDF 1</td><td>CRS354-48P</td><td>L SIS 4, aula del fondo, patio</td></tr><tr><td>IDF 2</td><td>CRS328-24P</td><td>CISCO, CEISI, aula del ala oeste</td></tr>
    <tr><td>IDF 3</td><td>CRS328-24P</td><td>LLIKA, secretaría, docentes</td></tr><tr><td>IDF 4 (nuevo)</td><td>CRS328-24P</td><td>Toda la planta alta</td></tr></table>
    ${big([['2,4:1', 'sobresuscripción del IDF 1', CSS.pb], ['0,45:1', 'sobresuscripción del IDF 4', CSS.pa]])}
    <p>El IDF 4 es un gabinete mural de 9U nuevo en la planta alta, entre SIS 4 y SIS 5, con su propia UPS de 1500 VA.</p>` },
  { t: 'Wi-Fi 6 según la ocupación', cam: [[-10, 36, 26], [2, 2, -3]], era: 'new', view: 'open', wifi: true, focus: ['pa', 'pb'], apLabels: true,
    h: `<p>Los 17 MikroTik cAP ax se ubicaron según cuántos estudiantes hay en cada aula a cada hora, no repartidos por igual.</p>
    ${big([['9', 'AP en la planta alta', CSS.pa], ['8', 'AP en la planta baja', CSS.pb], ['78', 'dispositivos por AP en SIS 6 en el pico', CSS.pa], ['59', 'dispositivos por AP en SIS 5', CSS.pa]])}
    <p>Antes, el único AP de la planta alta recibía unos 408 dispositivos en el mismo horario. Con el crecimiento previsto, SIS 6 necesitaría un cuarto AP en 2031.</p>
    <p class="small">Prueba «Planta baja» arriba para ver solo esa planta.</p>` },
  { t: 'VLAN y seguridad', cam: [[-24, 28, 34], [1, 0, 0]], era: 'new', view: 'all', wifi: false,
    h: `<p>El bloque 10.30.0.0/20 se divide con VLSM en 12 VLAN. Las 12 requieren 1259 direcciones y reciben 1728 útiles (72,9 %).</p>
    <table><tr><th>VLAN</th><th>Nombre</th><th>Subred</th></tr>${VLANS.map(v => `<tr><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td></tr>`).join('')}</table>
    <p>Las listas de control del núcleo impiden, por ejemplo, que la VLAN de estudiantes llegue a la de gestión. Las cámaras solo hablan con el NVR. También se reservan prefijos IPv6 dentro de 2001:db8:ed3::/48.</p>` },
  { t: 'Simulador de fallas', cam: [[-14, 34, 40], [0, 2, 3]], era: 'new', view: 'open', wifi: false, sim: true,
    h: `<p>Los paquetes salen del AP SIS6-AP01 hacia internet. Provoca una falla y mira por dónde se va el tráfico.</p>
    <div class="acts" id="acts">
      <button data-f="fibra">Cortar la fibra de la ciudadela</button>
      <button data-f="troncal">Cortar la fibra IDF 4 → SW01</button>
      <button data-f="sw01">Apagar SW01</button>
      <button data-f="actual">La misma falla en la red actual</button>
      <button data-f="" class="ok">Restaurar</button>
    </div>
    <div id="result"></div>
    <p class="small">Los paquetes perdidos son los que se midieron en el prototipo de Packet Tracer, donde HSRP reemplaza a VRRP.</p>` },
  { t: 'Costos', cam: [[-26, 30, 37], [1, 0, 1]], era: 'new', view: 'all', wifi: false,
    h: `${big([['19 176 $us', 'inversión inicial', CSS.core], ['12 022,57 $us', 'equipos y materiales'], ['3835,20 $us', 'costo por año'], ['3,15 $us', 'por estudiante al año', CSS.pa]])}
    <p>Los precios son de referencia de diciembre de 2026, de las páginas del fabricante y tiendas en línea, sin impuestos. La importación, impuestos y transporte se estiman en un 30 %.</p>
    <p>La implementación dura cinco semanas por fases, con un piloto en L SIS 4, y se puede revertir en cada paso.</p>
    <p class="small">Proyecto de INF-3642 “A” Diseño de Redes, I Feria Tecnológica, diciembre de 2026.</p>` }
];
const SIM = {
  '': ['Red normal. SIS6-AP01 → IDF 4 → SW01 → RT01 → fibra de la ciudadela → internet.', FLOW_NEW, 0x00a862, 'var(--pa)', 'new'],
  fibra: ['Se cortó la fibra de la ciudadela. VRRP pasa la dirección virtual a RT02 y el tráfico sale por el proveedor 2. En el prototipo se perdieron 4 paquetes.', ['PA-SIS6-AP01', 'IDF4', 'SW01', 'RT02', 'ISP2', 'NET'], 0xe8731a, 'var(--edge)', 'new'],
  troncal: ['Se cortó la fibra del IDF 4 hacia SW01. El IDF 4 sigue por su segundo enlace, a SW02. En el prototipo se perdió 1 paquete.', ['PA-SIS6-AP01', 'IDF4', 'SW02', 'RT01', 'ISP1', 'NET'], 0x1f5fbf, 'var(--core)', 'new'],
  sw01: ['SW01 está apagado. SW02 toma las 12 puertas de enlace y el tráfico sigue. En el prototipo se perdieron 7 paquetes y luego 0 %.', ['PA-SIS6-AP01', 'IDF4', 'SW02', 'RT01', 'ISP1', 'NET'], 0x1f5fbf, 'var(--core)', 'new'],
  actual: ['Red actual con la fibra cortada: no hay otra salida y todo el edificio queda sin internet.', ['APo1', 'IDF1o', 'SWOLD', 'RTOLD', 'ISP1', 'NET'], 0xd32f2f, 'var(--bad)', 'old']
};
let step = 0;
const camTo = { p: null, t: null, p0: new THREE.Vector3(), t0: new THREE.Vector3(), k: 1 };
function go(i) {
  step = Math.max(0, Math.min(STEPS.length - 1, i));
  const s = STEPS[step];
  document.getElementById('card').innerHTML = `<div class="k">Paso ${step + 1} de ${STEPS.length}</div><h2>${s.t}</h2>${s.h}`;
  document.querySelectorAll('#steps button').forEach((b, j) => b.setAttribute('aria-current', j === step));
  st.era = s.era; st.fail = null; st.apLabels = !!s.apLabels;
  st.show = new Set(['net', 'edge', 'core', 'pa', 'pb']);
  st.focus = s.focus || null;
  setView(s.view); setTog('wifi', !!s.wifi);
  camTo.p = new THREE.Vector3(...s.cam[0]); camTo.t = new THREE.Vector3(...s.cam[1]); camTo.p0.copy(cam.position); camTo.t0.copy(ctl.target); camTo.k = 0;
  rebuildLinks(); applyVisibility(); dimOthers();
  if (s.flow) setFlow(s.flow[0], s.flow[1], s.era === 'old' ? null : null); else setFlow(null);
  if (s.sim) { simulate(''); document.getElementById('acts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) simulate(b.dataset.f); }); }
  document.getElementById('prev').disabled = step === 0;
  document.getElementById('next').textContent = step === STEPS.length - 1 ? 'Volver al inicio' : 'Siguiente';
  location.hash = 'paso-' + (step + 1);
}
function simulate(f) {
  const [txt, flow, color, css, era] = SIM[f];
  st.era = era; st.fail = f === 'actual' ? 'fibra' : (f || null);
  rebuildLinks(); applyVisibility();
  setFlow(flow, color, f === 'actual' ? 0.62 : null);
  const r = document.getElementById('result'); r.textContent = txt; r.style.setProperty('--c', css);
  document.querySelectorAll('#acts button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f && f !== ''));
}
function dimOthers() {
  for (const d of D) {
    const g = meshes.get(d.id); const on = !st.focus || st.focus.includes(d.l) || d.l === 'old';
    g.traverse(c => { if (c.material) { c.material.transparent = true; c.material.opacity = on ? (c.material.userData.op ?? (c.material.userData.op = c.material.opacity)) : 0.22; } });
  }
}

// ---------- Controles de la barra ----------
const $ = id => document.getElementById(id);
function setView(v) { st.view = v; for (const k of ['all', 'open', 'pb']) $('v-' + k).setAttribute('aria-pressed', k === v); applyVisibility(); }
function setTog(k, on) { st[k] = on; $({ labels: 't-lbl', cab: 't-cab', wifi: 't-wifi', edit: 't-edit' }[k]).setAttribute('aria-pressed', on); applyVisibility(); }
$('v-all').onclick = () => setView('all'); $('v-open').onclick = () => setView('open'); $('v-pb').onclick = () => setView('pb');
$('t-lbl').onclick = () => setTog('labels', !st.labels);
$('t-cab').onclick = () => setTog('cab', !st.cab);
$('t-wifi').onclick = () => setTog('wifi', !st.wifi);
$('t-edit').onclick = () => { setTog('edit', !st.edit); $('edit').style.display = st.edit ? 'block' : 'none'; dumpPos(); };
$('prev').onclick = () => go(step - 1);
$('next').onclick = () => go(step === STEPS.length - 1 ? 0 : step + 1);
addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowRight') go(step + 1); if (e.key === 'ArrowLeft') go(step - 1); });
$('steps').innerHTML = STEPS.map((s, i) => `<button role="tab" title="${s.t}" aria-label="Paso ${i + 1}: ${s.t}">${i + 1}</button>`).join('');
$('steps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go([...b.parentNode.children].indexOf(b)); });
$('info-x').onclick = () => { $('info').style.display = 'none'; };

// ---------- Selección y edición ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let drag = null, downAt = null;
function pick(e) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mouse, cam);
  const hits = ray.intersectObjects([...meshes.values()].filter(g => g.visible), true);
  return hits.length ? D.find(d => d.id === hits[0].object.userData.id) : null;
}
renderer.domElement.addEventListener('pointerdown', e => {
  downAt = [e.clientX, e.clientY];
  if (!st.edit) return;
  const d = pick(e); if (!d || d.t === 'cloud') return;
  drag = { d, plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -T(d.p).y) };
  ctl.enabled = false; renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', e => {
  if (!drag) { const d = st.edit ? pick(e) : null; renderer.domElement.style.cursor = d ? 'grab' : ''; return; }
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mouse, cam); const q = new THREE.Vector3();
  if (ray.ray.intersectPlane(drag.plane, q)) { drag.d.p = [+(q.x + CX).toFixed(2), +(-q.z + CY).toFixed(2), drag.d.p[2]]; meshes.get(drag.d.id).position.copy(T(drag.d.p)); }
});
renderer.domElement.addEventListener('pointerup', e => {
  if (drag) { drag = null; ctl.enabled = true; savePos(); rebuildLinks(); applyVisibility(); if (STEPS[step].sim) simulate(Object.keys(SIM).find(k => (k || null) === st.fail) ?? ''); else if (STEPS[step].flow) setFlow(STEPS[step].flow[0], STEPS[step].flow[1]); return; }
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const d = pick(e); if (!d) { $('info').style.display = 'none'; return; }
  showInfo(d);
});
function showInfo(d) {
  const rows = Object.entries(d.d || {}).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  const layer = { net: 'Internet y proveedores', edge: 'Borde', core: 'Núcleo', pa: 'Acceso · planta alta', pb: 'Acceso · planta baja', old: 'Red actual' }[d.l];
  $('info-b').innerHTML = `<h3>${d.n}</h3><div class="small" style="color:${CSS[d.l]};font-weight:600;margin-bottom:6px">${layer}</div><dl>${rows}</dl>`;
  $('info').style.display = 'block';
}
function savePos() { const o = {}; for (const d of D) if (d.p.join() !== d.p0.join()) o[d.id] = d.p; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} dumpPos(); }
function dumpPos() { const o = {}; for (const d of D) if (d.p.join() !== d.p0.join()) o[d.id] = d.p; $('edit-t').value = JSON.stringify(o, null, 1); $('edit-m').textContent = Object.keys(o).length + ' equipos movidos'; }
$('edit-c').onclick = async () => { try { await navigator.clipboard.writeText($('edit-t').value); $('edit-m').textContent = 'Copiado'; } catch (e) { $('edit-t').select(); $('edit-m').textContent = 'Selecciona el texto y cópialo'; } };
$('edit-r').onclick = () => { for (const d of D) { d.p = d.p0.slice(); meshes.get(d.id).position.copy(T(d.p)); } try { localStorage.removeItem(KEY); } catch (e) {} rebuildLinks(); applyVisibility(); dumpPos(); };

// ---------- Bucle ----------
const tmp = new THREE.Vector3();
function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(stage);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (camTo.k < 1 && camTo.p) {
    camTo.k = reduce ? 1 : Math.min(1, camTo.k + dt * 1.2);
    const e = 1 - Math.pow(1 - camTo.k, 3);
    cam.position.lerpVectors(camTo.p0, camTo.p, e); ctl.target.lerpVectors(camTo.t0, camTo.t, e);
  }
  ctl.update();
  for (const k of pkts) {
    const d = ((now / 1000 * 6 / Math.max(k.len, 1) + k.off) % 1) * k.len;
    k.s.position.copy(posAt(k.seg, d));
  }
  renderer.render(scene, cam);
  // etiquetas
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const L of LBL) {
    let vis = st.labels;
    if (L.ref) { const g = meshes.get(L.ref.id); vis = vis && g.visible && (L.ref.t !== 'ap' || st.apLabels || L.ref.l === 'old') && (!MDF.has(L.ref.id) || (st.focus && (st.focus.includes('edge') || st.focus.includes('core')))); }
    if (L.room !== undefined) vis = vis && !(st.view === 'pb' && L.room > PA) && !(st.view === 'pa' && L.room < PA && false);
    if (vis) {
      tmp.copy(L.ref ? meshes.get(L.ref.id).position : T(L.p)); tmp.project(cam);
      vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      if (vis) L.el.style.left = ((tmp.x + 1) / 2 * w) + 'px', L.el.style.top = ((1 - tmp.y) / 2 * h) + 'px';
    }
    L.el.style.display = vis ? '' : 'none';
  }
  requestAnimationFrame(frame);
}

const MDF = new Set(['RT01', 'RT02', 'SW01', 'SW02', 'SRV', 'RTOLD', 'SWOLD']);
const short = d => d.t === 'ap' && d.e === 'new' ? d.id.replace(/^P[AB]-/, '') : d.t === 'access' && d.e === 'new' ? 'IDF ' + d.id[3] : d.t === 'cam' ? 'Cámara ' + d.id.slice(-1) : d.id === 'SRV' ? 'Servidores' : d.n.replace('ED3-MDF-', '');
// ---------- Inicio ----------
(async () => {
  try { buildModel(await loadModel()); buildRooms(); } catch (e) { $('load').textContent = 'No se pudo cargar el modelo del edificio.'; console.error(e); return; }
  $('load').remove();
  for (const d of D) makeDev(d);
  for (const R of AMB.filter(R => R.n)) { const c = R.q.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]); addLabel(R.n, [c[0], c[1], R.z + 2.9], 'room'); LBL[LBL.length - 1].room = R.z; }
  addLabel('Patio central', [10.5, 7.6, 0.2], 'room'); LBL[LBL.length - 1].room = 0;
  for (const d of D) addLabel(short(d), null, 'dev', CSS[d.l], d);
  dumpPos();
  const h = location.hash.match(/^#paso-(\d+)$/);
  go(h ? +h[1] - 1 : 0);
  resize(); requestAnimationFrame(frame);
  setTimeout(() => { const hint = $('hint'); if (hint) hint.style.display = 'none'; }, 9000);
})();
}
