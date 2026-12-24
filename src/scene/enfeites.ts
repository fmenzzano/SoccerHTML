import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CORES_CABELO, type Aparencia } from '../data/aparencia';

/**
 * O que só o seu jogador usa: cortes especiais, barba, brinco, faixa e camisa para fora.
 * Fica fora das malhas instanciadas porque é um atleta só. Espaço da cabeça: frente é -z.
 */
export class Enfeites {
  readonly cabeca = new THREE.Group();
  readonly corpo = new THREE.Group();
  private cabelo: THREE.MeshToonMaterial;
  private camisa: THREE.MeshToonMaterial;
  private pecas: Record<string, THREE.Object3D> = {};
  private vestido = false;

  constructor(degrade: THREE.Texture) {
    const mat = (cor: string) => new THREE.MeshToonMaterial({ color: cor, gradientMap: degrade, side: THREE.DoubleSide });
    this.cabelo = mat('#17110e'); this.camisa = mat('#ffffff');
    const por = (nome: string, g: THREE.BufferGeometry, m: THREE.Material, onde = this.cabeca) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.frustumCulled = false; onde.add(x); this.pecas[nome] = x; };
    const touca = () => { const g = new THREE.SphereGeometry(0.163, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.52); g.rotateX(0.38); g.translate(0, 0.02, 0.012); return g; };
    const mecha = (ang: number, comp: number) => { const g = new THREE.CapsuleGeometry(0.021, comp, 3, 7); g.rotateX(0.16); g.translate(0, 0.045 - comp / 2, 0.155); g.rotateY(ang); return g; };
    por('dreads', mergeGeometries([touca(), ...Array.from({ length: 13 }, (_, i) => mecha((i - 6) * 0.3, i % 2 ? 0.2 : 0.25))])!, this.cabelo);
    const bola = new THREE.SphereGeometry(0.066, 12, 10); bola.translate(0, 0.165, 0.09);
    por('coque', mergeGeometries([touca(), bola])!, this.cabelo);
    const cortina = new THREE.CylinderGeometry(0.163, 0.178, 0.29, 18, 1, true, -1.85, 3.7); cortina.translate(0, -0.085, 0.006);
    por('longo', mergeGeometries([touca(), cortina])!, this.cabelo);
    // Barbas: pedaços de uma casca um pouco maior que a cabeça.
    const casca = (meio: number, de: number, ate: number) => { const g = new THREE.SphereGeometry(0.16, 16, 8, Math.PI * 1.5 - meio, meio * 2, Math.PI * de, Math.PI * (ate - de)); g.scale(0.95, 1.08, 1); return g; };
    por('cheia', casca(1.35, 0.6, 0.93), this.cabelo); por('cavanhaque', casca(0.42, 0.61, 0.9), this.cabelo); por('bigode', casca(0.5, 0.585, 0.635), this.cabelo);
    const par = (f: (x: number) => THREE.BufferGeometry) => mergeGeometries([f(-1), f(1)])!;
    por('argola', par((s) => { const g = new THREE.TorusGeometry(0.023, 0.007, 6, 12); g.rotateY(Math.PI / 2); g.translate(s * 0.162, -0.052, 0.01); return g; }), mat('#ffc91f'));
    por('brilhante', par((s) => { const g = new THREE.OctahedronGeometry(0.019); g.translate(s * 0.166, -0.032, 0.01); return g; }), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    const fita = () => { const g = new THREE.CylinderGeometry(0.18, 0.184, 0.064, 28, 1, true); g.rotateX(0.14); g.translate(0, 0.066, 0.004); return g; };
    por('faixa', fita(), mat('#ffffff')); por('jesus', fita(), new THREE.MeshBasicMaterial({ map: letreiro('100% JESUS'), side: THREE.DoubleSide }));
    const pano = new THREE.SphereGeometry(0.18, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.46); pano.rotateX(0.22); pano.translate(0, 0.022, 0.006);
    const ponta = (s: number) => { const g = new THREE.ConeGeometry(0.03, 0.13, 6); g.scale(1, 1, 0.4); g.rotateZ(s * 0.5); g.translate(s * 0.035, -0.03, 0.182); return g; };
    por('bandana', mergeGeometries([pano, ponta(-1), ponta(1)])!, mat('#d92b2b'));
    // Barra solta por cima do calção.
    const barra = new THREE.LatheGeometry([[0.168, 0.17], [0.2, 0.05], [0.244, -0.07], [0.254, -0.125], [0.244, -0.13]].map(([r, y]) => new THREE.Vector2(r, y)), 20); barra.scale(1, 1, 0.76); barra.computeVertexNormals();
    por('fora', barra, this.camisa, this.corpo);
    for (const g of [this.cabeca, this.corpo]) { g.matrixAutoUpdate = false; g.visible = false; }
  }

  vestir(a: Aparencia | null, camisa = '#ffffff'): void {
    this.vestido = !!a;
    if (!a) { this.esconder(); return; }
    this.cabelo.color.set(CORES_CABELO[a.cor]![1]); this.camisa.color.set(camisa);
    const usa = new Set<string>([a.corte, a.barba, a.cabeca, a.brinco, a.camisa]);
    for (const [k, x] of Object.entries(this.pecas)) x.visible = usa.has(k);
    // Faixa por cima do black power precisa dar a volta nele.
    const black = a.corte === 'black', volume = black ? 1.27 : a.corte === 'dreads' ? 1.08 : 1;
    for (const k of ['faixa', 'jesus', 'bandana']) { const x = this.pecas[k]!; x.scale.set(volume, black && k === 'bandana' ? 1.42 : 1, volume); x.position.z = black ? 0.03 : 0; }
  }
  esconder(): void { this.cabeca.visible = this.corpo.visible = false; }
  posicionar(cabeca: THREE.Matrix4 | null, corpo?: THREE.Matrix4): void {
    if (!this.vestido) return;
    if (cabeca) { this.cabeca.matrix.copy(cabeca); this.cabeca.visible = true; }
    if (corpo) { this.corpo.matrix.copy(corpo); this.corpo.visible = true; }
  }
}

/** Texto na testa e na nuca, porque a câmera do chute fica atrás. */
function letreiro(texto: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 56;
  const x = c.getContext('2d')!;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1024, 56);
  x.fillStyle = '#101a2b'; x.font = "800 50px 'Barlow Condensed', 'Arial Narrow', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const onde of [0, 512, 1024]) x.fillText(texto, onde, 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return t;
}
