import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 地图里的实体补给站：热可可摊模型（public/assets/models/hot-cocoa-stand.glb，来源见 public/assets/README.md）。
// 走近按 F 才开商店（距离在 game.js 的 openShop 里查）。摆在出生点左后方，避开练习场视线扇面。
// 碰撞盒标 playerOnly：人撞不进去，但子弹和 target_layout.js 的视线审计都不被它挡住。
const X = -11.8, Z = 16.8;
export const STATION = {
  x: X,
  z: Z,
  // 模型的 +Z 是卷帘窗、可可壶和棉花糖罐那面；转向出生点 (-9,16)，玩家一走过来就看见摊位正面
  yaw: Math.atan2(-9 - X, 16 - Z),
  reach: 2.6,
  // 原始模型 4 × 5.98 × 4 单位，缩到 2.4 × 3.59 × 2.4 米：柜台的台面约 0.7 米，檐口约 2 米
  scale: 0.6,
};

const MODEL_URL = `${import.meta.env?.BASE_URL || '/'}assets/models/hot-cocoa-stand.glb`;

// GLB 加载失败时的占位：一个小机柜，保证补给站不会凭空消失（项目的敌人模型也是这套兜底思路）
function buildFallback(group, mats) {
  const shell = mats.paint(0x26464c, { wear: 0.22, dirt: 0.35, rough: 0.55 });
  const trim = mats.paint(0x16272c, { wear: 0.18, dirt: 0.3, rough: 0.75 });
  const screen = mats.emissive(0x39d8c6, 2.6);
  const lamp = mats.emissive(0xffb347, 5);
  const box = (w, h, d, x, y, z, mat, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    group.add(m);
  };
  box(1.5, 0.16, 0.95, 0, 0.08, 0, trim);
  box(1.2, 1.55, 0.68, 0, 0.94, 0, shell);
  box(1.26, 0.1, 0.74, 0, 1.77, 0, lamp, false);
  box(1.03, 0.79, 0.05, 0, 1.27, 0.355, trim);
  box(0.9, 0.66, 0.02, 0, 1.27, 0.385, screen, false);
}

export function createShopStation({ scene, mats, phys }) {
  const group = new THREE.Group();
  group.position.set(STATION.x, 0, STATION.z);
  group.rotation.y = STATION.yaw;
  scene.add(group);

  // 地面光圈画出交互范围；不加进 group，免得跟着摊位一起转。暖琥珀色配可可摊，也和商店里「已装备」的高亮同色
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(STATION.reach - 0.18, STATION.reach - 0.06, 48),
    new THREE.MeshBasicMaterial({ color: 0xffc06a, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(STATION.x, 0.02, STATION.z);
  scene.add(ring);

  // 缩放后的摊位占地约 2.4 × 2.4 米，柜台朝外凸出一点；盒子只挡玩家，不挡子弹和靶场视线审计
  phys.addBox(STATION.x, 1.5, STATION.z, 1.15, 1.5, 1.05, STATION.yaw, 'metal').playerOnly = true;

  const state = { model: null, mixer: null, modelReady: false, error: null };
  // 异步加载：游戏照常开局，模型到了再挂进场景。ready 是给调试和自动化验收用的 Promise
  const ready = new Promise((resolve) => {
    new GLTFLoader().load(MODEL_URL, (gltf) => {
      const model = gltf.scene;
      model.scale.setScalar(STATION.scale);
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = !o.material?.transparent;
        o.receiveShadow = true;
        // 蒸汽是半透明顶点色材质，别写深度，免得在摊位前切出硬边
        if (o.material?.transparent) o.material.depthWrite = false;
      });
      group.add(model);
      // 模型自带 3 秒的 tick 动画：三团蒸汽缓缓升起来再淡出，循环播放
      if (gltf.animations?.length) {
        state.mixer = new THREE.AnimationMixer(model);
        state.mixer.clipAction(gltf.animations[0]).play();
      }
      state.model = model;
      state.modelReady = true;
      resolve(true);
    }, undefined, (e) => {
      state.error = e?.message || String(e);
      console.warn('[shop] 热可可摊模型没加载成，退回程序化机柜', e);
      buildFallback(group, mats);
      resolve(false);
    });
  });

  let t = 0;
  return {
    position: new THREE.Vector3(STATION.x, 0, STATION.z),
    facing: STATION.yaw, // 摊位正面朝向，调试机位站到这边才看得见卷帘窗
    ready,
    get model() { return state.model; },
    get modelReady() { return state.modelReady; },
    get error() { return state.error; },
    inRange(p) {
      const dx = p.x - STATION.x, dz = p.z - STATION.z;
      return dx * dx + dz * dz <= STATION.reach * STATION.reach;
    },
    update(dt) {
      t += dt;
      // 商店面板打开时 worldDt = 0，蒸汽和光圈一起停住，和整个世界保持同步
      state.mixer?.update(dt);
      ring.material.opacity = 0.18 + 0.08 * (0.5 + 0.5 * Math.sin(t * 2));
    },
  };
}
