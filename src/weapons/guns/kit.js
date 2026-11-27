// 四套独立枪模共用的「底层工具」，不是共用骨架。
// 每把枪用 gunFrame() 新建自己的 root / parts / anchors，锚点坐标、活动件原点、
// 瞄具参数、开镜收枪托的行程全部由各自的模型文件给出，互不共享。
import * as THREE from 'three';
import { makeKit } from '../rifle_kit.js';
import { makeMarkings } from '../rifle_marks.js';
import { lensMaterials } from '../rifle_sight.js';
import { GUN_BY_ID } from '../gun_specs.js';
import { GUN_SKIN, makeGunLabel } from './skin.js';

// 涂装不能 clone 材质：枪材质带第一人称投影、室内光照等 shader 补丁，clone 会丢。
// 每把枪单独走一遍 mats.gear(true) 生成全新的一整套材质再改底色；没有 mats（开发预览页）就沿用原材质。
// 原枪金属 albedo 很暗（0.05~0.42），乘色几乎看不出来，所以涂装件的底色贴图去掉、保留法线和粗糙度，
// 金属度调高一点，让喷涂层有明确的高光，不再像一整块哑光塑料。
export function gunMaterials(id, gear, mats) {
  const paint = GUN_BY_ID[id]?.look?.paint;
  const skin = GUN_SKIN[id] || GUN_SKIN.kr7;
  const g = paint && mats ? mats.gear(true) : gear;
  if (g !== gear) for (const [key, hex] of Object.entries(paint)) {
    const m = g[key];
    if (!m) continue;
    m.color.setHex(hex);
    if (key === 'metal' || key === 'polymer' || key === 'steel') {
      m.map = null;
      m.metalnessMap = null;
      m.metalness = key === 'steel' ? 0.85 : 0.42;
      m.roughness = key === 'steel' ? 0.34 : 0.46;
      m.needsUpdate = true;
    }
  }

  // 分层件同样要带第一人称投影补丁，所以再建一套 gear 取里面的材质改色，而不是 clone 主枪材质。
  // dark 深色阳极氧化金属 / bright 亮钢 / trim 铜件 / accent 品牌识别色 / label 专属铭牌。
  const d = paint && mats ? mats.gear(true) : null;
  const layer = (slot, hex, metal, rough, pure, tile) => {
    if (!d) return { mat: gear[slot] || gear.brass, tile }; // 开发预览页没有 mats，沿用原材质
    const m = d[slot];
    if (pure) { m.map = null; m.metalnessMap = null; }
    m.color.setHex(hex);
    m.metalness = metal;
    m.roughness = rough;
    if (slot === 'polymer') { m.emissive.setHex(hex); m.emissiveIntensity = 0.14; }
    m.needsUpdate = true;
    return { mat: m, tile };
  };
  const extras = {
    decal: g.decal(makeMarkings()),
    ledR: g.glow(0xff3a22, 3),
    ...lensMaterials(g),
    dark: layer('metal', skin.dark, 0.9, 0.42, false, 0.1),
    bright: layer('steel', skin.bright, 0.95, 0.3, false, 0.12),
    trim: layer('brass', skin.trim, 1, 0.28, true),
    accent: layer('polymer', skin.accent, 0.25, 0.4, true),
    label: paint ? g.decal(makeGunLabel(skin)) : g.decal(makeMarkings()),
  };
  return { gear: g, extras };
}

// 一把枪的空白骨架。group() 建静态组，part() 建活动件组，anchor() 建绑定锚点。
// 活动件和锚点的名字沿用 rifle.*，这样检视、换弹、抛壳、掉落弹匣的旧代码还能找到它们。
export function gunFrame(id, gear, extras) {
  const root = new THREE.Group();
  root.name = 'gun.' + id;
  const parts = {}, anchors = {};

  const group = (name, build, origin = [0, 0, 0]) => {
    const k = makeKit(gear, origin, extras);
    build(k);
    const out = k.finish('rifle.' + name);
    root.add(out);
    return out;
  };
  const part = (name, origin, build) => {
    const out = group(name, build, origin);
    parts[name] = out;
    return out;
  };
  const anchor = (name, pos, parent = root, rot = null) => {
    const o = new THREE.Object3D();
    o.name = 'rifle.' + name;
    o.position.set(pos[0], pos[1], pos[2]);
    if (rot) o.rotation.set(rot[0], rot[1], rot[2], 'YXZ');
    parent.add(o);
    anchors[name] = o;
    return o;
  };
  return { root, parts, anchors, group, part, anchor, gear };
}

// 开镜到位前的最后一小段把枪托一组顺着枪轴往后收，到位后不画，后坐力顶枪时也露不出来。
// 每把枪的行程自己给：短托收得少、长托收得多。
export function aimTail(rear, back) {
  return (ads) => {
    const t = Math.min(1, Math.max(0, (ads - 0.7) / 0.28)), s = t * t * (3 - 2 * t);
    if (!rear) return;
    rear.position.z = back * s;
    rear.visible = s < 1;
  };
}

// 瞄具参数。pos 是光轴穿过镜片的点，其余是红点通光口尺寸（都相对光轴）。
// eyeRelief 是开镜时眼睛到镜片的距离；reticle:false 表示这把枪是机械照门，不画红点。
export function makeSight(pos, win, eyeRelief, reticle = true) {
  return { pos, w: win.w, up: win.up, down: win.down, r: win.r, postX: win.postX, postY: win.postY, eyeRelief, reticle };
}
