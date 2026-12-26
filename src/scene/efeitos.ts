import * as THREE from 'three';
import { RAIO_BOLA } from '../core/campo';

/** Bola clássica: 12 gomos escuros calculados pelos vértices do icosaedro. */
export function criarBola(): THREE.Mesh {
  const L = 256, A = 128, d = new Uint8Array(L * A * 4);
  const f = (1 + Math.sqrt(5)) / 2;
  const v: THREE.Vector3[] = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) v.push(new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a));
  v.forEach((q) => q.normalize());
  const p = new THREE.Vector3();
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const th = ((y + 0.5) / A) * Math.PI, ph = ((x + 0.5) / L) * Math.PI * 2;
    p.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
    let m1 = -1, m2 = -1;
    for (const q of v) { const c = p.dot(q); if (c > m1) { m2 = m1; m1 = c; } else if (c > m2) m2 = c; }
    const gomo = Math.acos(m1);
    const costura = m1 - m2 < 0.018 && gomo > 0.36;
    const i = ((A - 1 - y) * L + x) * 4;
    const cor = gomo < 0.34 ? [16, 30, 62] : gomo < 0.375 ? [255, 201, 31] : costura ? [176, 184, 196] : [252, 252, 248];
    d.set([cor[0]!, cor[1]!, cor[2]!, 255], i);
  }
  const t = new THREE.DataTexture(d, L, A);
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.SphereGeometry(RAIO_BOLA * 1.08, 24, 16), new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.18 }));
  m.castShadow = true;
  return m;
}

const N = 26;
/** Rastro: fita virada para a câmera, com largura proporcional à força. */
export class Rastro {
  readonly malha: THREE.Mesh;
  private pts = new Float32Array(N * 3);
  private pos = new Float32Array(N * 6);
  private n = 0;
  largura = 0.1;
  private at: THREE.BufferAttribute;
  constructor() {
    const g = new THREE.BufferGeometry();
    this.at = new THREE.BufferAttribute(this.pos, 3); this.at.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.at);
    const alfa = new Float32Array(N * 2), idx: number[] = [];
    for (let i = 0; i < N; i++) { alfa[i * 2] = alfa[i * 2 + 1] = 1 - i / (N - 1); if (i < N - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('alfa', new THREE.BufferAttribute(alfa, 1)); g.setIndex(idx);
    this.malha = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { cor: { value: new THREE.Color('#fff3c4') }, op: { value: 0.6 } },
      vertexShader: 'attribute float alfa; varying float a; void main(){ a = alfa; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 cor; uniform float op; varying float a; void main(){ gl_FragColor = vec4(cor, a*a*op); }',
    }));
    this.malha.frustumCulled = false; this.malha.visible = false; this.malha.renderOrder = 5;
  }
  limpar(): void { this.n = 0; this.malha.visible = false; }
  forca(k: number): void {
    this.largura = 0.035 + 0.085 * k;
    const u = (this.malha.material as THREE.ShaderMaterial).uniforms;
    u.op!.value = 0.3 + 0.55 * k; (u.cor!.value as THREE.Color).set(k > 0.8 ? '#ffb13d' : '#fff3c4');
  }
  empurrar(x: number, y: number, z: number, cam: THREE.Vector3): void {
    const p = this.pts;
    if (this.n && Math.hypot(p[0]! - x, p[1]! - y, p[2]! - z) < 0.03) return;
    p.copyWithin(3, 0, (N - 1) * 3); p[0] = x; p[1] = y; p[2] = z;
    this.n = Math.min(N, this.n + 1);
    if (this.n < 3) return;
    this.malha.visible = true;
    for (let i = 0; i < N; i++) {
      const a = Math.min(i, this.n - 1) * 3, b = Math.min(i + 1, this.n - 1) * 3, c = Math.max(0, Math.min(i, this.n - 1) - 1) * 3;
      // Perpendicular ao traço e à linha de visão.
      const tx = p[c]! - p[b]!, ty = p[c + 1]! - p[b + 1]!, tz = p[c + 2]! - p[b + 2]!;
      const vx = cam.x - p[a]!, vy = cam.y - p[a + 1]!, vz = cam.z - p[a + 2]!;
      let nx = ty * vz - tz * vy, ny = tz * vx - tx * vz, nz = tx * vy - ty * vx;
      const l = Math.hypot(nx, ny, nz) || 1, w = (this.largura * (1 - (i / N) * 0.8)) / l;
      nx *= w; ny *= w; nz *= w;
      const o = i * 6;
      this.pos[o] = p[a]! + nx; this.pos[o + 1] = p[a + 1]! + ny; this.pos[o + 2] = p[a + 2]! + nz;
      this.pos[o + 3] = p[a]! - nx; this.pos[o + 4] = p[a + 1]! - ny; this.pos[o + 5] = p[a + 2]! - nz;
    }
    this.at.needsUpdate = true;
  }
}

/** Confete: a posição é toda calculada na placa de vídeo. */
export class Confete {
  readonly pontos: THREE.Points;
  private u = { t: { value: 99 }, origem: { value: new THREE.Vector3() }, escala: { value: 400 } };
  constructor(n = 260) {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), v = new Float32Array(n * 3), c = new Float32Array(n * 3);
    const cores = ['#ffc91f', '#ff5a36', '#14b8a6', '#fff6e0', '#3b7bff'].map((q) => new THREE.Color(q));
    for (let i = 0; i < n; i++) {
      p.set([(Math.random() - 0.5) * 9, Math.random() * 1.5, (Math.random() - 0.5) * 3], i * 3);
      v.set([(Math.random() - 0.5) * 5, 5 + Math.random() * 5, (Math.random() - 0.3) * 5], i * 3);
      cores[i % cores.length]!.toArray(c, i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('vel', new THREE.BufferAttribute(v, 3)); g.setAttribute('cor', new THREE.BufferAttribute(c, 3));
    this.pontos = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute vec3 vel; attribute vec3 cor; uniform float t; uniform vec3 origem; uniform float escala; varying vec3 vc; varying float gira; varying float a;
        void main(){ float k = (1.0 - exp(-1.6*t))/1.6; vec3 p = position + origem + vel*k; p.y += -1.5*t*t*0.55; p.x += sin(t*5.0+position.x*9.0)*0.15;
        vc = cor*(0.75+0.25*sin(t*14.0+position.z*20.0)); gira = t*6.0+position.x*10.0; a = smoothstep(3.2,2.2,t)*step(0.0,p.y);
        vec4 m = viewMatrix*vec4(p,1.0); gl_PointSize = 0.15*escala/ -m.z; gl_Position = projectionMatrix*m; }`,
      fragmentShader: `varying vec3 vc; varying float gira; varying float a; void main(){ vec2 q = gl_PointCoord-0.5; float c=cos(gira),s=sin(gira); q=mat2(c,-s,s,c)*q; if(abs(q.x)>0.34||abs(q.y)>0.2) discard; gl_FragColor = vec4(vc,a); }`,
    }));
    this.pontos.frustumCulled = false; this.pontos.visible = false; this.pontos.renderOrder = 6;
  }
  soltar(x: number, y: number, z: number, escala: number): void { this.u.origem.value.set(x, y, z); this.u.t.value = 0; this.u.escala.value = escala; this.pontos.visible = true; }
  atualizar(dt: number): void { if (!this.pontos.visible) return; this.u.t.value += dt; if (this.u.t.value > 3.3) this.pontos.visible = false; }
}

/** Anel de tempo: o externo fecha até encostar no fixo. */
export class Anel {
  readonly grupo = new THREE.Group();
  private fixo: THREE.Mesh; private movel: THREE.Mesh;
  private mFixo: THREE.MeshBasicMaterial; private mMovel: THREE.MeshBasicMaterial;
  constructor() {
    const mat = (cor: string) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthTest: false, depthWrite: false });
    this.mFixo = mat('#fff6e0'); this.mMovel = mat('#ffc91f');
    this.fixo = new THREE.Mesh(new THREE.RingGeometry(0.205, 0.235, 48), this.mFixo);
    this.movel = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.0, 64), this.mMovel);
    this.grupo.add(this.fixo, this.movel); this.grupo.renderOrder = 9; this.fixo.renderOrder = 9; this.movel.renderOrder = 9;
    this.grupo.visible = false;
  }
  /** falta: segundos até o ideal (negativo depois). */
  atualizar(falta: number, duracao: number, perfeito: number, bom: number, cam: THREE.Camera): void {
    this.grupo.quaternion.copy(cam.quaternion);
    const k = Math.max(0, falta / duracao);
    const r = falta >= 0 ? 0.24 + k * 0.62 : 0.24 + Math.min(0.1, -falta * 0.1);
    this.movel.scale.setScalar(r);
    const a = Math.abs(falta);
    this.mMovel.color.set(a < perfeito ? '#3ef0c8' : a < bom ? '#ffc91f' : falta < 0 ? '#ff5a36' : '#fff6e0');
    this.mMovel.opacity = falta >= 0 ? 0.55 + 0.45 * (1 - k) : Math.max(0.35, 1 + falta * 0.5);
    this.fixo.scale.setScalar(a < perfeito ? 1.12 : 1);
  }
}

const BOLINHAS = 18;
/** Prévia: só o começo da trajetória, sumindo aos poucos. */
export class Previa {
  readonly malha: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  constructor(private quantas = BOLINHAS) {
    this.malha = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, color: '#fff6e0', opacity: 0.9, depthTest: false }), quantas);
    this.malha.frustumCulled = false; this.malha.visible = false; this.malha.renderOrder = 8;
  }
  /** `pts` traz n pontos xyz igualmente espaçados. */
  mostrar(pts: Float32Array, n: number): void {
    this.malha.visible = n > 1;
    if (!this.malha.visible) return;
    for (let i = 0; i < this.quantas; i++) {
      const k = i / (this.quantas - 1), j = Math.min(n - 1, Math.floor(k * (n - 1)));
      const e = i === 0 ? 0 : 1 - k * 0.55;
      this.m.makeScale(e, e, e).setPosition(pts[j * 3]!, pts[j * 3 + 1]!, pts[j * 3 + 2]!);
      this.malha.setMatrixAt(i, this.m);
    }
    this.malha.instanceMatrix.needsUpdate = true;
  }
}

/** Linha contínua e fina, com a mesma grossura na tela de perto e de longe, que some no fim. */
export class LinhaFina {
  readonly malha: THREE.Mesh;
  private pos: Float32Array;
  private at: THREE.BufferAttribute;
  private u = { cor: { value: new THREE.Color() } };
  constructor(private cor: string, private grossura = 0.0013, private quantos = 48) {
    const g = new THREE.BufferGeometry(), alfa = new Float32Array(quantos * 2), idx: number[] = [];
    this.pos = new Float32Array(quantos * 6); this.at = new THREE.BufferAttribute(this.pos, 3); this.at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.at);
    for (let i = 0; i < quantos; i++) { alfa[i * 2] = alfa[i * 2 + 1] = Math.min(1, (1 - i / (quantos - 1)) * 2.5); if (i < quantos - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('alfa', new THREE.BufferAttribute(alfa, 1)); g.setIndex(idx);
    this.malha = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: 'attribute float alfa; varying float a; void main(){ a = alfa; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 cor; varying float a; void main(){ gl_FragColor = vec4(cor, a*0.9); }',
    }));
    this.malha.frustumCulled = false; this.malha.visible = false; this.malha.renderOrder = 8;
  }
  /** `pts` traz n pontos xyz. Se o caminho `bate` em alguém, fica vermelha. */
  mostrar(pts: Float32Array, n: number, bate: boolean, olho: THREE.Vector3): void {
    this.malha.visible = n > 2;
    if (!this.malha.visible) return;
    this.u.cor.value.set(bate ? '#ff3b1f' : this.cor);
    for (let i = 0; i < this.quantos; i++) {
      const j = Math.round((i / (this.quantos - 1)) * (n - 1)), a = j * 3, b = Math.min(n - 1, j + 1) * 3, c = Math.max(0, j - 1) * 3;
      const tx = pts[b]! - pts[c]!, ty = pts[b + 1]! - pts[c + 1]!, tz = pts[b + 2]! - pts[c + 2]!, vx = olho.x - pts[a]!, vy = olho.y - pts[a + 1]!, vz = olho.z - pts[a + 2]!;
      const nx = ty * vz - tz * vy, ny = tz * vx - tx * vz, nz = tx * vy - ty * vx, w = (Math.hypot(vx, vy, vz) * this.grossura) / (Math.hypot(nx, ny, nz) || 1);
      for (const [k, l] of [[0, w], [3, -w]] as const) { const o = i * 6 + k; this.pos[o] = pts[a]! + nx * l; this.pos[o + 1] = pts[a + 1]! + ny * l; this.pos[o + 2] = pts[a + 2]! + nz * l; }
    }
    this.at.needsUpdate = true;
  }
}

/** Setas no gramado, dos dois lados da bola: esperam apagadas e, no bote, só o lado livre acende. */
export class Setas {
  readonly grupo = new THREE.Group();
  private lados: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
  constructor() {
    const f = new THREE.Shape();
    for (const x of [0, 0.42]) { f.moveTo(x, 0.42); f.lineTo(x + 0.2, 0.42); f.lineTo(x + 0.5, 0); f.lineTo(x + 0.2, -0.42); f.lineTo(x, -0.42); f.lineTo(x + 0.3, 0); f.closePath(); }
    const g = new THREE.ShapeGeometry(f);
    this.lados = [-1, 1].map((l) => {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.set(-Math.PI / 2, 0, l < 0 ? Math.PI : 0); m.renderOrder = 3; this.grupo.add(m);
      return m;
    });
    this.grupo.visible = false;
  }
  /** `livre`: 0 antes do bote; depois, o lado para onde sair. */
  atualizar(ver: boolean, x: number, z: number, livre: 1 | -1 | 0, t: number): void {
    this.grupo.visible = ver;
    if (!ver) return;
    this.grupo.position.set(x, 0.03, z);
    this.lados.forEach((m, i) => {
      const l = i ? 1 : -1, on = livre === l;
      m.visible = !livre || on; m.position.x = l * (0.68 + (on ? 0.14 * (0.5 + 0.5 * Math.sin(t * 16)) : 0));
      m.scale.setScalar(on ? 1.1 : 0.85); m.material.color.set(on ? '#ffc91f' : '#ffffff'); m.material.opacity = on ? 0.95 : 0.32;
    });
  }
}
