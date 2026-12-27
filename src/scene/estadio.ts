import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CAMPO } from '../core/campo';
import { Rng } from '../core/rng';

export type Clima = 'dia' | 'tarde' | 'noite';

const CLIMAS: Record<Clima, { ceu: [string, string]; hemi: [string, string, number]; sol: [string, number]; pos: [number, number, number]; refletor: number; grama: string }> = {
  dia: { ceu: ['#2f8fe0', '#bfe6f5'], hemi: ['#e6f4ff', '#6f9a55', 1.7], sol: ['#fff3d6', 2.1], pos: [-9, 17, 9], refletor: 0, grama: '#ffffff' },
  tarde: { ceu: ['#3f63b8', '#ffbf85'], hemi: ['#ffeedd', '#7d8a5e', 1.6], sol: ['#ffd49a', 2.1], pos: [15, 11, 7], refletor: 0.35, grama: '#fff6e2' },
  noite: { ceu: ['#050b1c', '#1a3568'], hemi: ['#b9d0ff', '#2f5a3c', 1.25], sol: ['#f2f6ff', 2.3], pos: [-10, 19, 12], refletor: 1, grama: '#dff0ea' },
};

function tela(l: number, a: number, f: (x: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = l; c.height = a;
  f(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Estadio {
  readonly grupo = new THREE.Group();
  readonly sol = new THREE.DirectionalLight('#fff', 2);
  private hemi = new THREE.HemisphereLight('#fff', '#5a8', 1.5);
  private uTorcida = { uTempo: { value: 0 }, uAnimo: { value: 0.15 } };
  private uRede = { uBola: { value: new THREE.Vector3(0, 1, -2) }, uEstica: { value: 0 }, uBate: { value: 0 } };
  private torcida: THREE.InstancedMesh;
  private grama: THREE.MeshLambertMaterial;
  private refletores: THREE.Sprite[] = [];
  private ceu = tela(4, 256, () => undefined);
  private desdeImpacto = 9;
  animo = 0.15;

  constructor(cena: THREE.Scene, anis: number) {
    cena.add(this.grupo, this.hemi, this.sol, this.sol.target);
    const s = this.sol.shadow;
    this.sol.castShadow = true;
    s.mapSize.set(1024, 1024);
    s.camera.left = -11; s.camera.right = 11; s.camera.top = 16; s.camera.bottom = -16;
    s.camera.near = 2; s.camera.far = 60;
    s.bias = -0.002; s.normalBias = 0.03;

    this.grama = this.criarGrama(anis);
    this.criarLinhas();
    this.criarGol();
    this.criarRede(anis);
    this.criarArquibancada();
    this.torcida = this.criarTorcida();
    this.criarPlacas(anis);
    this.criarRefletores();
    cena.background = this.ceu;
    this.clima('dia');
  }

  clima(c: Clima): void {
    const k = CLIMAS[c];
    const x = (this.ceu.image as HTMLCanvasElement).getContext('2d')!;
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, k.ceu[0]); g.addColorStop(0.55, k.ceu[1]); g.addColorStop(1, k.ceu[1]);
    x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    this.ceu.needsUpdate = true;
    this.hemi.color.set(k.hemi[0]); this.hemi.groundColor.set(k.hemi[1]); this.hemi.intensity = k.hemi[2];
    this.sol.color.set(k.sol[0]); this.sol.intensity = k.sol[1];
    this.sol.userData.pos = k.pos;
    this.grama.color.set(k.grama);
    for (const r of this.refletores) { r.material.opacity = k.refletor; r.visible = k.refletor > 0; }
  }

  /** Tudo o que fica atrás do gol. */
  private fundo = new THREE.Group();
  /** Para quem olha de trás do gol, a mesma arquibancada passa para o outro lado do campo. */
  olharDoGol(sim: boolean): void { this.fundo.rotation.y = sim ? Math.PI : 0; this.fundo.position.z = sim ? 58 : 0; }

  /** Centraliza a sombra entre a bola e o gol. */
  mirarSombra(x: number, z: number): void {
    const p = this.sol.userData.pos as [number, number, number];
    this.sol.target.position.set(x * 0.6, 0, z * 0.52);
    this.sol.position.set(x * 0.6 + p[0], p[1], z * 0.52 + p[2]);
  }

  cores(a: string, b: string, seed: number): void {
    const rng = new Rng(seed);
    const ca = new THREE.Color(a), cb = new THREE.Color(b), br = new THREE.Color('#f4efe2'), c = new THREE.Color();
    for (let i = 0; i < this.torcida.count; i++) {
      const r = rng.next();
      c.copy(r < 0.55 ? ca : r < 0.8 ? cb : br).multiplyScalar(rng.entre(0.78, 1.12));
      this.torcida.setColorAt(i, c);
    }
    this.torcida.instanceColor!.needsUpdate = true;
  }

  esvaziar(): void { this.torcida.visible = false; }
  impactoRede(): void { this.desdeImpacto = 0; }

  atualizar(dt: number, bx: number, by: number, bz: number, estica: number): void {
    const u = this.uTorcida;
    u.uTempo.value = (u.uTempo.value + dt) % 1000;
    u.uAnimo.value += (this.animo - u.uAnimo.value) * Math.min(1, dt * 4);
    this.desdeImpacto += dt;
    const r = this.uRede;
    if (estica > 0.001) r.uBola.value.set(bx, by, bz);
    r.uEstica.value += (estica - r.uEstica.value) * Math.min(1, dt * 40);
    r.uBate.value = Math.sin(this.desdeImpacto * 22) * Math.exp(-this.desdeImpacto * 3.2) * 0.16;
  }

  private criarGrama(anis: number): THREE.MeshLambertMaterial {
    const rng = new Rng(5);
    const t = tela(1024, 1024, (x) => {
      x.fillStyle = '#3f9d3c'; x.fillRect(0, 0, 1024, 512);
      x.fillStyle = '#358c35'; x.fillRect(0, 512, 1024, 512);
      for (let i = 0; i < 26000; i++) {
        const y = rng.next() * 1024;
        x.strokeStyle = rng.next() < 0.5 ? 'rgba(20,70,22,0.16)' : 'rgba(170,225,110,0.14)';
        const px = rng.next() * 1024;
        x.beginPath(); x.moveTo(px, y); x.lineTo(px + rng.entre(-3, 3), y - rng.entre(3, 9)); x.stroke();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(120 / 11, 90 / 11);
    t.anisotropy = anis;
    const m = new THREE.MeshLambertMaterial({ map: t });
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), m);
    chao.rotation.x = -Math.PI / 2;
    chao.position.set(0, 0, 45 - 28);
    chao.receiveShadow = true;
    this.grupo.add(chao);
    // Desgaste na boca do gol e na marca do pênalti.
    const gasto = tela(128, 128, (x) => {
      const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, 'rgba(150,128,72,0.55)'); g.addColorStop(0.6, 'rgba(140,130,70,0.22)'); g.addColorStop(1, 'rgba(140,130,70,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    });
    const placa = (l: number, p: number, z: number) => { const q = new THREE.PlaneGeometry(l, p); q.rotateX(-Math.PI / 2); q.translate(0, 0.006, z); return q; };
    const d = new THREE.Mesh(mergeGeometries([placa(8, 3.4, 0.9), placa(2.6, 2.2, 11), placa(1.6, 1.6, 9.8)])!, new THREE.MeshLambertMaterial({ map: gasto, transparent: true, depthWrite: false }));
    d.renderOrder = 1; d.receiveShadow = true;
    this.grupo.add(d);
    return m;
  }

  private criarLinhas(): void {
    const L = 0.12, gs: THREE.BufferGeometry[] = [];
    const faixa = (x: number, z: number, l: number, p: number) => { const g = new THREE.PlaneGeometry(l, p); g.rotateX(-Math.PI / 2); g.translate(x, 0, z); gs.push(g); };
    const caixa = (larg: number, prof: number) => {
      faixa(-larg / 2, prof / 2, L, prof); faixa(larg / 2, prof / 2, L, prof); faixa(0, prof, larg + L, L);
    };
    faixa(0, 0, CAMPO.largura, L);
    faixa(-CAMPO.largura / 2, 26, L, 52); faixa(CAMPO.largura / 2, 26, L, 52);
    faixa(0, CAMPO.comprimento / 2, CAMPO.largura, L);
    caixa(CAMPO.areaLargura, CAMPO.areaProf); caixa(CAMPO.pequenaLargura, CAMPO.pequenaProf);
    const ponto = new THREE.CircleGeometry(0.13, 16); ponto.rotateX(-Math.PI / 2); ponto.translate(0, 0, CAMPO.penalti); gs.push(ponto);
    const a = Math.acos((CAMPO.areaProf - CAMPO.penalti) / 9.15);
    const arco = new THREE.RingGeometry(9.15 - L / 2, 9.15 + L / 2, 48, 1, -Math.PI / 2 - a, a * 2);
    arco.rotateX(-Math.PI / 2); arco.translate(0, 0, CAMPO.penalti); gs.push(arco);
    const centro = new THREE.RingGeometry(9.15 - L / 2, 9.15 + L / 2, 48); centro.rotateX(-Math.PI / 2); centro.translate(0, 0, CAMPO.comprimento / 2); gs.push(centro);
    const m = new THREE.Mesh(mergeGeometries(gs)!, new THREE.MeshLambertMaterial({ color: '#f3f8ea', transparent: true, opacity: 0.92, depthWrite: false }));
    m.position.y = 0.012; m.receiveShadow = true; m.renderOrder = 2;
    this.grupo.add(m);
  }

  private criarGol(): void {
    const r = CAMPO.raioTrave, x = CAMPO.meiaLargura + r, y = CAMPO.golAltura + r;
    const tubo = (a: THREE.Vector3, b: THREE.Vector3, raio: number) => {
      const g = new THREE.CylinderGeometry(raio, raio, a.distanceTo(b), 12);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      return g;
    };
    const V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
    const m = new THREE.Mesh(mergeGeometries([
      tubo(V(-x, 0, 0), V(-x, y + r, 0), r), tubo(V(x, 0, 0), V(x, y + r, 0), r), tubo(V(-x - r, y, 0), V(x + r, y, 0), r),
    ])!, new THREE.MeshToonMaterial({ color: '#ffffff', emissive: '#556', emissiveIntensity: 0.5 }));
    m.castShadow = true;
    const zt = -CAMPO.redeFundoTopo, zb = -CAMPO.redeFundoBase;
    const f = new THREE.Mesh(mergeGeometries([-x, x].flatMap((px) => [
      tubo(V(px, y, 0), V(px, y, zt), 0.022), tubo(V(px, y, zt), V(px, 0, zb), 0.022), tubo(V(px, 0.02, 0), V(px, 0.02, zb), 0.022),
    ]).concat([tubo(V(-x, 0.02, zb), V(x, 0.02, zb), 0.022)]))!, new THREE.MeshLambertMaterial({ color: '#c9d2dc' }));
    this.grupo.add(m, f);
  }

  private criarRede(anis: number): void {
    const x = CAMPO.meiaLargura + 0.04, y = CAMPO.golAltura + 0.04, zt = CAMPO.redeFundoTopo, zb = CAMPO.redeFundoBase, c = 0.16;
    const gs: THREE.BufferGeometry[] = [];
    /** Painel a partir de uma função (u,v) → posição; `fora` é para onde estica. */
    const painel = (nu: number, nv: number, lu: number, lv: number, f: (u: number, v: number) => [number, number, number], fora: [number, number, number]) => {
      const g = new THREE.PlaneGeometry(1, 1, nu, nv);
      const p = g.attributes.position!, uv = g.attributes.uv!;
      const o = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const u = uv.getX(i), v = uv.getY(i);
        p.setXYZ(i, ...f(u, v)); uv.setXY(i, (u * lu) / c, (v * lv) / c); o.set(fora, i * 3);
      }
      g.setAttribute('fora', new THREE.BufferAttribute(o, 3));
      gs.push(g);
    };
    const prof = (v: number) => zb + (zt - zb) * v;
    painel(40, 14, x * 2, 2.7, (u, v) => [(u * 2 - 1) * x, v * y, -prof(v)], [0, 0, -1]);
    painel(40, 6, x * 2, zt, (u, v) => [(u * 2 - 1) * x, y, -v * zt], [0, 1, 0]);
    for (const s of [-1, 1]) painel(10, 14, zb, 2.44, (u, v) => [s * x, v * y, -u * prof(v)], [s, 0, 0]);
    const t = tela(64, 64, (q) => {
      q.strokeStyle = '#fff'; q.lineWidth = 9; q.strokeRect(0, 0, 64, 64);
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = anis;
    const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.85 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uRede);
      s.vertexShader = `attribute vec3 fora; uniform vec3 uBola; uniform float uEstica; uniform float uBate;\n${s.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float dR = distance(transformed, uBola);
        transformed += fora * (uEstica * exp(-dR * dR / 0.5) + uBate * exp(-dR * dR / 4.0));`,
      );
    };
    const rede = new THREE.Mesh(mergeGeometries(gs)!, m);
    rede.renderOrder = 3; rede.frustumCulled = false;
    this.grupo.add(rede);
  }

  private criarArquibancada(): void {
    const gs: THREE.BufferGeometry[] = [];
    const cx = (l: number, a: number, p: number, x: number, y: number, z: number) => { const g = new THREE.BoxGeometry(l, a, p); g.translate(x, y, z); gs.push(g); };
    for (let i = 0; i < 16; i++) cx(78, 1.3 + i * 0.52, 0.85, 0, (1.3 + i * 0.52) / 2, -8.6 - i * 0.85);
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) cx(0.95, 1.3 + i * 0.52, 90, s * (39.5 + i * 0.95), (1.3 + i * 0.52) / 2, 34);
    const m = new THREE.Mesh(mergeGeometries(gs)!, new THREE.MeshLambertMaterial({ color: '#3b4a66' }));
    const teto = new THREE.Mesh(mergeGeometries([
      (() => { const g = new THREE.BoxGeometry(78, 0.5, 10); g.rotateX(0.09); g.translate(0, 13.2, -20); return g; })(),
      ...[-30, -18, -6, 6, 18, 30].map((x) => { const g = new THREE.BoxGeometry(0.4, 5, 0.4); g.translate(x, 11, -22.6); return g; }),
    ])!, new THREE.MeshBasicMaterial({ color: '#22345a' }));
    this.fundo.add(m, teto); this.grupo.add(this.fundo);
  }

  private criarTorcida(): THREE.InstancedMesh {
    const corpo = new THREE.CylinderGeometry(0.17, 0.2, 0.62, 6); corpo.translate(0, 0.31, 0);
    const braco = (x: number) => { const g = new THREE.CylinderGeometry(0.05, 0.05, 0.42, 4); g.rotateZ(-x * 1.9); g.translate(x * 1.25, 0.66, 0); return g; };
    const cabeca = new THREE.SphereGeometry(0.135, 7, 5);
    cabeca.translate(0, 0.8, 0);
    const partes = [corpo, braco(-0.2), braco(0.2), cabeca].map((g, i) => {
      const n = g.index ? g.toNonIndexed() : g;
      n.setAttribute('pele', new THREE.BufferAttribute(new Float32Array(n.attributes.position!.count).fill(i === 3 ? 1 : i ? 0.5 : 0), 1));
      return n;
    });
    const geo = mergeGeometries(partes)!;
    const m = new THREE.MeshLambertMaterial();
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uTorcida);
      s.vertexShader = `attribute float pele; attribute float fase; uniform float uTempo; uniform float uAnimo;\n${s.vertexShader}`
        .replace('#include <color_vertex>', `#include <color_vertex>
          if (pele > 0.5) vColor.rgb = mix(vec3(0.86,0.6,0.42), vec3(0.24,0.13,0.08), fract(fase * 3.7));`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float pulo = abs(sin(uTempo * (4.0 + fract(fase) * 3.0) + fase * 6.28));
          // Braços: poucos erguidos na calma, quase todos no gol.
          if (pele > 0.4 && pele < 0.6 && fract(fase * 7.0) > uAnimo * 0.85) transformed.y -= 0.36;
          transformed.y += pulo * uAnimo * 0.42;
          transformed.x += sin(uTempo * 2.0 + fase * 20.0) * 0.03;`);
    };
    const pos: [number, number, number][] = [];
    const rng = new Rng(11);
    for (let i = 0; i < 16; i++) for (let x = -30; x <= 30; x += 0.62) if (rng.next() < 0.9) pos.push([x + rng.entre(-0.1, 0.1), 1.3 + i * 0.52, -8.6 - i * 0.85]);
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) for (let z = -6; z < 40; z += 0.95) if (rng.next() < 0.8) pos.push([s * (39.5 + i * 0.95), 1.3 + i * 0.52, z]);
    const inst = new THREE.InstancedMesh(geo, m, pos.length);
    const M = new THREE.Matrix4(), fase = new Float32Array(pos.length);
    pos.forEach(([x, y, z], i) => {
      M.makeRotationY(Math.abs(x) > 38 ? -Math.sign(x) * Math.PI / 2 : 0);
      M.setPosition(x, y, z);
      inst.setMatrixAt(i, M);
      fase[i] = rng.next();
    });
    geo.setAttribute('fase', new THREE.InstancedBufferAttribute(fase, 1));
    inst.setColorAt(0, new THREE.Color());
    inst.frustumCulled = false;
    this.fundo.add(inst);
    return inst;
  }

  private criarPlacas(anis: number): void {
    // Marcas inventadas.
    const marcas: [string, string, string][] = [['GUARANÁ TRIBO', '#0b7a3b', '#fff6e0'], ['PÃO DO ZÉ', '#ffc91f', '#101a2b'], ['RÁDIO GERAL', '#c5341a', '#fff6e0'], ['TINTAS ARARA', '#123c8c', '#ffc91f']];
    const t = tela(2048, 128, (x) => marcas.forEach(([n, f, c], i) => {
      x.fillStyle = f; x.fillRect(i * 512, 0, 512, 128);
      x.fillStyle = c; x.font = "800 92px 'Barlow Condensed', 'Arial Narrow', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(n, i * 512 + 256, 70, 470);
    }));
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = anis;
    const placa = (x: number, z: number, giro: number, comp: number) => {
      const g = new THREE.PlaneGeometry(comp, 0.95);
      const uv = g.attributes.uv!;
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * comp) / 17 + 0.12);
      g.rotateX(-0.12); g.rotateY(giro); g.translate(x, 0.48, z);
      return g;
    };
    const m = new THREE.Mesh(mergeGeometries([placa(0, -5.4, 0, 68), placa(-37.4, 28, Math.PI / 2, 68), placa(37.4, 28, -Math.PI / 2, 68)])!, new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 }));
    this.grupo.add(m);
  }

  private criarRefletores(): void {
    const t = tela(128, 128, (x) => {
      const g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(235,245,255,0.75)'); g.addColorStop(0.5, 'rgba(170,205,255,0.16)'); g.addColorStop(1, 'rgba(160,200,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    });
    for (const [x, y, z] of [[-9, 12.7, -15.5], [0, 12.7, -15.5], [9, 12.7, -15.5], [-18, 12.7, -15.5], [18, 12.7, -15.5]] as const) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.position.set(x, y, z); s.scale.setScalar(5.5);
      this.refletores.push(s); this.fundo.add(s);
    }
  }
}
