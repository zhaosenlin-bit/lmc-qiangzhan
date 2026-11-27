// 第一人称枪模的管理壳（方案 B：四套独立建模 + 各自绑定锚点）。
// 外层 root 的身份始终不变：手臂、视图模型层、相机挂点都挂在它下面，换枪不会丢。
// 四套枪模各自是 root 下的一整棵子树，自带 parts / anchors / sight / setAim；
// setLook() 只切可见的那棵，坐标和部件都换成新枪自己的，然后由 Rifle.applyLook() 重新绑定
// 手臂握点（rig.rebind）、镭射出光口（laser.rebind）、红点窗口和掉在地上的弹匣外形。
// 坐标约定（每套模型都遵守）：枪口朝 -Z，+Y 向上，+X 是抛壳口一侧，原点在枪管轴线上、上机匣后端面，单位米。
import * as THREE from 'three';
import { buildGun } from './guns/index.js';
import { GUN_BY_ID, DEFAULT_GUN } from './gun_specs.js';

export function buildRifle(gear, mats) {
  const root = new THREE.Group();
  root.name = 'rifle';
  const guns = new Map();
  let current = null, currentId = null;

  // 懒加载：默认只建 KR-7，另外三套在商店第一次换到那把枪时才生成，启动开销不变
  const getGun = (id) => {
    if (!guns.has(id)) {
      const gun = buildGun(id, gear, mats);
      gun.root.visible = false;
      root.add(gun.root);
      guns.set(id, gun);
    }
    return guns.get(id);
  };

  const setLook = (id) => {
    if (!GUN_BY_ID[id] || id === currentId) return false;
    if (current) current.root.visible = false;
    current = getGun(id);
    current.root.visible = true;
    currentId = id;
    return true;
  };

  setLook(DEFAULT_GUN.id);

  return {
    root,
    get parts() { return current.parts; },
    get anchors() { return current.anchors; },
    get sight() { return current.sight; },
    get magMaterials() { return current.magMaterials; },
    get tune() { return current.tune; },
    get lookId() { return currentId; },
    get gun() { return current; },
    setAim: (v) => current.setAim(v),
    setLook,
  };
}
