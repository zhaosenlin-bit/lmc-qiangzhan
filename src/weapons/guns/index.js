// 四套独立枪模的注册表。每套自带 root / parts / anchors / sight / setAim，
// 商店换枪时由 rifle_model.js 的管理壳整组替换，再由 Rifle 重新绑定手臂、镭射、红点和掉弹匣。
import { buildKr7 } from './kr7.js';
import { buildVx9 } from './vx9.js';
import { buildM8 } from './m8.js';
import { buildB12 } from './b12.js';

const BUILDERS = { kr7: buildKr7, vx9: buildVx9, m8: buildM8, b12: buildB12 };
export const GUN_IDS = Object.keys(BUILDERS);

export function buildGun(id, gear, mats) {
  const build = BUILDERS[id];
  if (!build) throw new Error('没有这套枪模: ' + id);
  return build(gear, mats);
}
