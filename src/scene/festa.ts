import * as THREE from 'three';
import { mundo, novaPose, poseComemora, poseCorrida, type Pose } from './bonecos';

/** Desenho da taça: orelhas, vaso de alças longas, globo ou torre. São formas nossas, sem copiar troféu de verdade. */
export type FormaTaca = 'orelhas' | 'vaso' | 'globo' | 'torre';
export interface Titulo { forma: FormaTaca; metal: 'ouro' | 'prata'; texto: string }
/** 0 espera, 1 ergue a taça, 2 o time joga o craque para o alto, 3 volta olímpica, 4 retrato final. */
export type CenaFesta = 0 | 1 | 2 | 3 | 4;
/** Segundo em que cada cena começa. */
export const TEMPOS: readonly number[] = [0, 2.1, 5.6, 9.6, 14.6];
export const GENTE = 8;

interface Corpos { desenhar(i: number, p: Pose, costas?: boolean): void; cortar?(): void }
const PALCO_X = -15, PALCO_Z = 9, ALTO = 0.42;
const LUGAR: readonly [number, number][] = [[0, 0.55], [-0.82, 0.02], [0.82, 0.02], [-1.55, -0.3], [1.55, -0.3], [-0.45, -0.72], [0.45, -0.72], [0, -1.35]];
const liso = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
const V = new THREE.Vector3(), ALVO = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0);

function torno(p: [number, number][], seg = 28): THREE.BufferGeometry { const c = new THREE.SplineCurve(p.map(([r, y]) => new THREE.Vector2(r, y))); return new THREE.LatheGeometry(c.getPoints(p.length * 5).map((q) => q.setX(Math.max(0, q.x))), seg); }
function alca(x: number, r: number, alta: number, y: number): THREE.BufferGeometry { const g = new THREE.TorusGeometry(r, 0.014, 8, 20, Math.PI * 1.25); g.rotateZ(-Math.PI * 0.62); g.scale(x, alta, 1); g.translate(x * 0.125, y, 0); return g; }
/** A origem fica na altura das mãos, na base. */
function criarTaca(forma: FormaTaca, metal: THREE.Material, base: THREE.Material): THREE.Group {
  const g = new THREE.Group(), por = (q: THREE.BufferGeometry, m = metal) => { const x = new THREE.Mesh(q, m); x.castShadow = true; g.add(x); };
  const pe = new THREE.CylinderGeometry(0.1, 0.12, 0.09, 24); pe.translate(0, -0.02, 0); por(pe, base);
  if (forma === 'orelhas') { por(torno([[0.085, 0.02], [0.04, 0.06], [0.026, 0.14], [0.05, 0.2], [0.125, 0.27], [0.15, 0.38], [0.158, 0.5], [0.146, 0.5], [0.05, 0.27], [0, 0.26]])); for (const s of [-1, 1]) por(alca(s, 0.09, 1.15, 0.38)); }
  else if (forma === 'vaso') { por(torno([[0.09, 0.02], [0.045, 0.05], [0.04, 0.09], [0.12, 0.2], [0.15, 0.32], [0.105, 0.46], [0.085, 0.54], [0.12, 0.62], [0.11, 0.62], [0.06, 0.5], [0, 0.46]])); for (const s of [-1, 1]) por(alca(s, 0.115, 1.5, 0.42)); }
  else if (forma === 'globo') {
    por(torno([[0.08, 0.02], [0.055, 0.08], [0.04, 0.18], [0.06, 0.3], [0.11, 0.38], [0.06, 0.36], [0, 0.34]]));
    const b = new THREE.IcosahedronGeometry(0.135, 3); b.translate(0, 0.47, 0); por(b);
    // Fitas que sobem em espiral e seguram o globo.
    for (let i = 0; i < 3; i++) { const pts = Array.from({ length: 12 }, (_, k) => { const a = i * 2.094 + k * 0.28, r = 0.075 + Math.sin((k / 11) * Math.PI * 0.55) * 0.075; return new THREE.Vector3(Math.cos(a) * r, 0.04 + k * 0.041, Math.sin(a) * r); }); por(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.013, 6)); }
  } else { por(torno([[0.09, 0.02], [0.06, 0.05], [0.055, 0.3], [0.07, 0.34], [0.13, 0.42], [0.145, 0.53], [0.13, 0.53], [0.05, 0.4], [0, 0.39]])); for (const y of [0.12, 0.2, 0.28]) { const a = new THREE.TorusGeometry(0.06, 0.012, 8, 24); a.rotateX(Math.PI / 2); a.translate(0, y, 0); por(a, base); } }
  return g;
}
/** Céu e campo de mentira para o metal ter o que refletir. */
function reflexo(): THREE.Texture {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d')!, g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, '#dfe3ea'); g.addColorStop(0.46, '#6d6a72'); g.addColorStop(0.53, '#3a3230'); g.addColorStop(0.64, '#a89684'); g.addColorStop(1, '#fff2dc'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#fff'; for (const p of [20, 74, 128, 190, 236]) x.fillRect(p, 26, 13, 20);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function pontos(n: number, dados: Record<string, [number, (i: number) => number[]]>, uniforms: Record<string, THREE.IUniform>, vertex: string, fragment: string, soma = false): THREE.Points {
  const g = new THREE.BufferGeometry();
  for (const [k, [t, f]] of Object.entries(dados)) { const a = new Float32Array(n * t); for (let i = 0; i < n; i++) a.set(f(i), i * t); g.setAttribute(k, new THREE.BufferAttribute(a, t)); }
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, ...(soma ? { blending: THREE.AdditiveBlending } : {}) }));
  p.frustumCulled = false; p.renderOrder = 6; return p;
}
const acaso = (a: number, b: number) => a + Math.random() * (b - a);

/** Festa do título: pódio, taça, papel picado, fogos, bandeira e a sequência de câmeras. */
export class Festa {
  readonly grupo = new THREE.Group();
  private taca = new THREE.Group(); private palco = new THREE.Group(); private bandeira = new THREE.Group();
  private env = reflexo();
  private placa = document.createElement('canvas'); private texto = new THREE.CanvasTexture(this.placa);
  private u = { t: { value: 0 }, escala: { value: 600 }, centro: { value: new THREE.Vector3() }, papel: { value: 0 }, fogos: { value: 0 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } };
  private pose = novaPose(); private t = 0; private cena: CenaFesta = 0;
  private tapete = new THREE.MeshLambertMaterial();

  constructor() {
    this.placa.width = 1024; this.placa.height = 128; this.texto.colorSpace = THREE.SRGBColorSpace; this.texto.anisotropy = 4;
    const caixa = (l: number, a: number, p: number, y: number, z: number, m: THREE.Material) => { const q = new THREE.Mesh(new THREE.BoxGeometry(l, a, p), m); q.position.set(0, y, z); q.receiveShadow = true; q.castShadow = true; this.palco.add(q); };
    caixa(5.4, ALTO, 3.2, ALTO / 2, -0.35, this.tapete); caixa(5.6, 0.05, 3.4, 0.025, -0.35, new THREE.MeshLambertMaterial({ color: '#ffc91f' }));
    const frente = new THREE.Mesh(new THREE.PlaneGeometry(3.36, ALTO), new THREE.MeshBasicMaterial({ map: this.texto })); frente.position.set(0, ALTO / 2 + 0.02, 1.262); this.palco.add(frente);
    this.palco.position.set(PALCO_X, 0, PALCO_Z);
    // Bandeira do time: o pano ondula no shader.
    const pano = new THREE.PlaneGeometry(1.9, 1.2, 18, 8); pano.translate(0.95, 0, 0);
    const mp = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, vertexShader: 'uniform float t; varying vec2 q; varying float s; void main(){ q = uv; vec3 p = position; float k = uv.x; p.z += sin(p.x*4.0 - t*9.0)*0.16*k; p.y += sin(p.x*3.0 - t*7.0)*0.06*k; s = cos(p.x*4.0 - t*9.0)*k; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }', fragmentShader: 'uniform vec3 c1; uniform vec3 c2; varying vec2 q; varying float s; void main(){ vec3 c = abs(q.y-0.5) < 0.17 ? c2 : c1; gl_FragColor = vec4(c*(0.86+0.2*s), 1.0);\n#include <colorspace_fragment>\n}' });
    const m = new THREE.Mesh(pano, mp); m.position.y = 1.35; const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.2, 6), new THREE.MeshLambertMaterial({ color: '#f1e2bd' })); mastro.position.y = 0.85; this.bandeira.add(m, mastro);
    // Papel picado: cai sem parar em volta de quem está em cena.
    const cor = 'uniform vec3 c1; uniform vec3 c2;', gira = 'float c=cos(gira),s=sin(gira); vec2 q=mat2(c,-s,s,c)*(gl_PointCoord-0.5);';
    const papel = pontos(520, { position: [3, () => [acaso(-5, 5), acaso(0, 8), acaso(-5, 4)]], v: [2, () => [acaso(0.9, 1.9), Math.random()]] }, this.u,
      `attribute vec2 v; uniform float t; uniform float escala; uniform float papel; uniform vec3 centro; ${cor} varying vec3 vc; varying float gira; varying float a; void main(){ float y = mod(position.y - t*v.x, 8.0); vec3 p = vec3(position.x + sin(t*1.7+v.y*30.0)*0.35, y, position.z + cos(t*1.3+v.y*20.0)*0.25) + centro; vc = v.y < 0.4 ? c1 : v.y < 0.7 ? c2 : vec3(1.0,0.6,0.02); vc *= 0.8+0.3*sin(t*11.0+v.y*50.0); gira = t*5.0+v.y*20.0; a = papel*step(fract(v.y*7.0), papel)*smoothstep(0.0,0.4,y); vec4 m = viewMatrix*vec4(p,1.0); gl_PointSize = min(26.0, 0.085*escala/-m.z); gl_Position = projectionMatrix*m; }`,
      `varying vec3 vc; varying float gira; varying float a; void main(){ ${gira} if(abs(q.x)>0.36||abs(q.y)>0.2||a<0.02) discard; gl_FragColor = vec4(vc,a);\n#include <colorspace_fragment>\n}`);
    // Fogos: seis bombas que se revezam atrás da arquibancada.
    const bombas = Array.from({ length: 6 }, (_, i) => [acaso(-6, 6), acaso(16, 21), -29, i * 0.55]);
    const fogos = pontos(6 * 70, { position: [3, (i) => { const b = bombas[Math.floor(i / 70)]!; return [b[0]!, b[1]!, b[2]!]; }], dir: [3, () => V.set(acaso(-1, 1), acaso(-1, 1), acaso(-1, 1)).normalize().multiplyScalar(acaso(3.2, 4.4)).toArray()], q: [2, (i) => [bombas[Math.floor(i / 70)]![3]!, Math.floor(i / 70) % 3]] }, this.u,
      `attribute vec3 dir; attribute vec2 q; uniform float t; uniform float escala; uniform float fogos; uniform vec3 centro; ${cor} varying vec3 vc; varying float a; void main(){ float k = mod(t - q.x, 3.3), e = 1.0-exp(-3.0*k); vec3 p = position + dir*e; p.x += centro.x; p.y -= k*k*0.9; vc = q.y < 0.5 ? mix(c1, vec3(1.0), 0.35) : q.y < 1.5 ? vec3(1.0,0.6,0.1) : mix(c2, vec3(1.0), 0.35); a = fogos*smoothstep(1.7,0.2,k); vec4 m = viewMatrix*vec4(p,1.0); gl_PointSize = 0.34*escala/-m.z*(0.5+a); gl_Position = projectionMatrix*m; }`,
      'varying vec3 vc; varying float a; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5||a<0.01) discard; gl_FragColor = vec4(vc, a*smoothstep(0.5,0.05,d));\n#include <colorspace_fragment>\n}', true);
    // Flashes na arquibancada.
    const flash = pontos(90, { position: [3, () => { const i = Math.floor(acaso(0, 16)); return [acaso(-30, 30), 2.2 + i * 0.52, -8.3 - i * 0.85]; }], q: [1, () => [Math.random()]] }, this.u,
      'attribute float q; uniform float t; uniform float escala; varying float a; void main(){ a = step(0.955, fract(sin(floor(t*9.0+q*9.0)*12.9898+q*78.233)*43758.5453)); vec4 m = viewMatrix*vec4(position,1.0); gl_PointSize = 0.9*escala/-m.z; gl_Position = projectionMatrix*m; }',
      'varying float a; void main(){ float d = length(gl_PointCoord-0.5); if(a<0.5||d>0.5) discard; gl_FragColor = vec4(1.0,1.0,1.0,smoothstep(0.5,0.0,d)); }', true);
    this.grupo.add(this.palco, this.taca, this.bandeira, papel, fogos, flash); this.grupo.visible = false;
  }

  comecar(q: Titulo, c1: string, c2: string): void {
    this.t = 0; this.cena = 0; this.grupo.visible = true; this.taca.clear();
    const metal = new THREE.MeshStandardMaterial({ color: q.metal === 'ouro' ? '#ffc53d' : '#e6ecf5', metalness: 1, roughness: 0.2, envMap: this.env, envMapIntensity: 1.5 }), base = new THREE.MeshStandardMaterial({ color: q.metal === 'ouro' ? '#0a6f64' : '#1c2a4a', metalness: 0.3, roughness: 0.4, envMap: this.env });
    this.taca.add(criarTaca(q.forma, metal, base));
    this.u.c1.value.set(c1); this.u.c2.value.set(c2); this.tapete.color.set('#14315a');
    const x = this.placa.getContext('2d')!; x.fillStyle = '#0b1f3a'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#ffc91f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = "800 92px 'Barlow Condensed', 'Arial Narrow', sans-serif"; x.fillText(q.texto.toUpperCase(), 512, 68, 970); this.texto.needsUpdate = true;
  }
  parar(): void { this.grupo.visible = false; }
  /** Vai direto ao retrato final. */
  pular(): void { this.t = Math.max(this.t, TEMPOS[4]!); }
  /** Onde a sombra e o papel picado se concentram. */
  get foco(): THREE.Vector3 { return this.u.centro.value; }

  /** Põe todo mundo e a câmera no lugar. Devolve a cena quando ela muda. */
  passo(dt: number, e: Corpos, cam: THREE.PerspectiveCamera, altura: number, calmo: boolean): CenaFesta | null {
    this.t += dt; const u = this.u;
    if (calmo && this.t > TEMPOS[2]! && this.t < TEMPOS[4]!) this.t = TEMPOS[4]!;
    const t = this.t; let c = TEMPOS.findLastIndex((x) => t >= x) as CenaFesta; if (c < 0) c = 0;
    const mudou = c !== this.cena; this.cena = c; if (mudou && c > 1) e.cortar?.();
    u.t.value = t; u.papel.value = c === 0 ? 0 : Math.min(1, (t - TEMPOS[1]!) * 1.5); u.fogos.value = c === 0 ? 0 : 1;
    this.bandeira.visible = c >= 2; this.palco.visible = c !== 2 && c !== 3;
    if (c === 2) this.alto(t - TEMPOS[2]!, e, cam, calmo); else if (c === 3) this.volta(t - TEMPOS[3]!, e, cam); else this.podio(t, c, e, cam, calmo);
    cam.lookAt(ALVO); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    u.escala.value = altura / (2 * Math.tan((cam.fov * Math.PI) / 360));
    return mudou ? c : null;
  }

  /** De frente para `giro`, pulando. `maos`: quanto os braços sobem, de 0 a 1. */
  private pula(p: Pose, x: number, y: number, z: number, giro: number, t: number, forca: number, maos: number): number {
    const s = Math.sin(t), h = Math.max(0, s) * forca, a = Math.max(0, -s) * 0.1 * (forca > 0 ? 1 : 0), b = Math.sin(t * 0.5) * 0.05, sobe = 0.98 + 0.95 * maos;
    p.pelve.set(b, 0.92 + h - a, 0); p.peito.set(b * 1.4, 1.41 + h - a, -0.04); p.cabeca.set(b * 1.6, 1.75 + h - a, -0.06 + maos * 0.03);
    p.peE.set(-0.14, 0.07 + h * 0.86, 0.03 + h * 0.35); p.peD.set(0.14, 0.07 + h * 0.86, 0.03 + h * 0.25);
    p.maoE.set(-0.3 - 0.1 * maos + b, sobe + h - a + s * 0.03, -0.18 + 0.1 * maos); p.maoD.set(0.3 + 0.1 * maos + b, sobe + h - a - s * 0.03, -0.18 + 0.1 * maos);
    mundo(p, x, y, z, giro); p.gesto = null; return h - a;
  }
  /** Duas mãos na base da taça, que fica em (0, y, z) à frente do corpo. */
  private segura(p: Pose, y: number, z: number, giro: number): void {
    V.set(0, y, z).applyAxisAngle(CIMA, giro); const x0 = p.pelve.x + V.x, z0 = p.pelve.z + V.z, l = Math.cos(giro) * 0.125, m = -Math.sin(giro) * 0.125;
    p.maoE.set(x0 - l, p.pelve.y + V.y, z0 - m); p.maoD.set(x0 + l, p.pelve.y + V.y, z0 + m);
    this.taca.position.set(x0, p.pelve.y + V.y, z0); this.taca.rotation.set(0, giro, 0);
  }

  private podio(t: number, c: CenaFesta, e: Corpos, cam: THREE.PerspectiveCamera, calmo: boolean): void {
    const p = this.pose, final = c === 4, k = final ? 1 : liso((t - TEMPOS[1]! + 0.32) / 0.4), passou = Math.max(0, t - TEMPOS[1]!), espera = Math.min(1, t / 1.6);
    for (let i = GENTE - 1; i >= 0; i--) {
      const [x, z] = LUGAR[i]!, gx = PALCO_X + x, gz = PALCO_Z + z;
      if (i === 0) {
        // Balança a taça embaixo, agacha e sobe de uma vez.
        const agacha = (1 - k) * (0.06 + 0.12 * liso((t - 1.1) / 0.6)), h = this.pula(p, gx, ALTO, gz, Math.PI, passou * 7.5, final ? 0.05 : 0.16 * k * Math.min(1, passou), 0.4);
        p.pelve.y -= agacha; p.peito.y -= agacha; p.cabeca.y -= agacha; void h;
        this.segura(p, -0.02 + 1.12 * k + Math.sin(passou * 7.5) * 0.04 * k + (1 - k) * Math.sin(t * 9) * 0.035 * espera, -0.36 + 0.26 * k, Math.PI);
      } else this.pula(p, gx, ALTO, gz, Math.PI + x * -0.12, k < 0.5 ? t * 14 + i : passou * (8.5 + (i % 3) * 0.7) + i * 1.3, k < 0.5 ? 0.02 : 0.24, k < 0.5 ? 0.06 + 0.2 * espera : 0.85 + (i % 2) * 0.15);
      e.desenhar(i, p, false);
    }
    this.bandeira.position.set(PALCO_X - 2.15, ALTO + 0.5, PALCO_Z - 0.9); this.bandeira.rotation.set(0, 0, Math.sin(t * 2.4) * 0.16); this.u.centro.value.set(PALCO_X, 0, PALCO_Z);
    if (final) { const q = t - TEMPOS[4]!, a = calmo ? 0 : Math.sin(q * 0.45) * 0.3, d = 5.6; cam.position.set(PALCO_X + Math.sin(a) * d, 1.55, PALCO_Z + 0.4 + Math.cos(a) * d); ALVO.set(PALCO_X, 1.35, PALCO_Z); cam.fov = 48; }
    else if (c === 0) { const q = calmo ? 1 : liso(t / TEMPOS[1]!); cam.position.set(PALCO_X + 1.1 - q * 0.9, 1.5, PALCO_Z + 5.2 - q * 1.5); ALVO.set(PALCO_X, 1.5, PALCO_Z + 0.3); cam.fov = 42; }
    else { const q = calmo ? 0.6 : 1 - Math.exp(-passou * 1.5), a = calmo ? 0 : -0.1 + passou * 0.13; cam.position.set(PALCO_X + Math.sin(a) * (4.3 + q * 4), 0.75 + q * 0.35, PALCO_Z + Math.cos(a) * (4.3 + q * 4)); ALVO.set(PALCO_X, 2 + q * 0.75, PALCO_Z); cam.fov = 48; }
  }

  /** O craque vai para o alto três vezes. */
  private alto(t: number, e: Corpos, cam: THREE.PerspectiveCamera, calmo: boolean): void {
    const p = this.pose, x0 = PALCO_X, z0 = PALCO_Z, volta = 1.28, k = (t % volta) / volta, voa = Math.max(0, (k - 0.16) / 0.84), h = 1.5 + 4 * voa * (1 - voa) * 1.7 - (k < 0.16 ? Math.sin((k / 0.16) * Math.PI) * 0.25 : 0), giro = 0.25;
    // Deitado de costas, braços abertos, olhando para o céu.
    p.pelve.set(0, h, 0); p.peito.set(-0.49, h + 0.05, 0); p.cabeca.set(-0.83, h + 0.12, 0); const b = Math.sin(t * 8) * 0.12;
    p.maoE.set(-0.62, h + 0.2 + b, 0.72); p.maoD.set(-0.62, h + 0.2 - b, -0.72); p.peE.set(0.82, h - 0.05 + b, 0.2); p.peD.set(0.82, h - 0.05 - b, -0.2);
    mundo(p, x0, 0, z0, giro); p.frente.set(0, 1, 0); p.gesto = null; e.desenhar(0, p);
    const sobe = k < 0.16 ? 0.45 : k > 0.9 ? 0.8 : 1;
    for (let i = 1; i < GENTE; i++) {
      // Roda aberta para a câmera, e um deles com a taça.
      const a = -2.55 + ((i - 1) / (GENTE - 2)) * 5.1 + Math.PI, r = i === 1 ? 1.35 : 1.08, x = x0 + Math.sin(a) * r * 1.12, z = z0 + Math.cos(a) * r * 0.95, g = Math.atan2(x - x0, z - z0);
      this.pula(p, x, 0, z, g, (k < 0.16 ? -1 : 1) * (0.6 + i * 0.05), k < 0.16 ? 0 : 0.05, sobe);
      if (i === 1) this.segura(p, 0.98 + Math.sin(t * 7) * 0.05, -0.05, g);
      e.desenhar(i, p);
    }
    this.bandeira.position.set(x0 - 2.1, 0.4, z0 - 1.5); this.bandeira.rotation.set(0, 0, Math.sin(t * 2.6) * 0.25); this.u.centro.value.set(x0, 0, z0);
    const a = calmo ? 0 : 0.35 - t * 0.16; cam.position.set(x0 + Math.sin(a) * 7.6, 0.8, z0 + Math.cos(a) * 7.6); ALVO.set(x0, 2.15, z0); cam.fov = 50;
  }

  /** Volta olímpica: o craque puxa a fila com a taça no alto. */
  private volta(t: number, e: Corpos, cam: THREE.PerspectiveCamera): void {
    const p = this.pose, x0 = -17 + t * 4.3, z0 = 3.4, giro = -Math.PI / 2;
    for (let i = 0; i < GENTE; i++) {
      const x = x0 - (i ? 0.75 + Math.ceil(i / 2) * 0.95 : 0), z = z0 + (i ? (i % 2 ? -0.62 : 0.5) + Math.sin(i * 2.3) * 0.18 : 0), f = t * 10.5 + i * 1.1;
      if (i === 0) { poseCorrida(p, x, z, giro + 0.18, f, 0.75); const y = 2.02 + Math.abs(Math.sin(f)) * 0.05; this.taca.position.set(x + 0.06, y, z); this.taca.rotation.set(0, giro, 0.06); p.maoE.set(x + 0.06, y, z - 0.125); p.maoD.set(x + 0.06, y, z + 0.125); p.gesto!.ergue = { x: x + 0.06, y, z, giro }; }
      else poseComemora(p, x, z, giro + (i % 2 ? 0.1 : 0.3), t + i * 0.4);
      if (i === 3) this.bandeira.position.set(x + 0.1, 1.55, z);
      e.desenhar(i, p);
    }
    this.bandeira.rotation.set(0, Math.PI, Math.sin(t * 3) * 0.12); this.u.centro.value.set(x0, 0, z0);
    cam.position.set(x0 + 3.4 - t * 0.35, 1.25, z0 + 6.2); ALVO.set(x0 - 0.75, 1.45, z0); cam.fov = 48;
  }
  /** Para os testes: em que cena está. */
  get atual(): CenaFesta { return this.cena; }
}
