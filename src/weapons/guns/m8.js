// M8：精确射手步枪，四套独立模型里的第三套。
// 长机匣、重枪管、长护木、两脚架、圆筒瞄准镜、可调贴腮的镂空托，几何全部单独建。
// 光轴、眼距、枪口、抛壳、镭射、左右手和弹匣锚点都按这支枪自己的尺寸绑定。
// 配色：橄榄绿机匣/护木、深色枪管与镜体、亮钢口环与镜环、铜色旋钮、橙色识别条、机匣铭牌。
import { box, rbox, cyl, cylBetween, xf } from '../../gfx/geo.js';
import { ex, SIDE, rect, slant, screw, rail, RAIL_Y } from '../rifle_kit.js';
import { gunMaterials, gunFrame, aimTail, makeSight } from './kit.js';
import { markLabel } from './skin.js';

const MUZZLE = -0.70;
const SCOPE_Y = 0.0847, EYE_Z = -0.044;
const P = {
  mag: [0, -0.014, -0.1], handle: [0, 0.0182, 0], bolt: [0, 0, -0.15],
  trigger: [0, -0.0345, -0.042], selector: [0, -0.03, -0.026],
};

function body(k) {
  // 加长上机匣：橄榄绿主体、深色顶盖与导轨座、上下机匣合缝
  k.metal(rbox(0.038, 0.046, 0.255, 0.004, 2), xf(0, 0.002, -0.108));
  k.dark(rbox(0.022, 0.008, 0.25, 0.001, 1), xf(0, 0.028, -0.108));
  rail(k, -0.005, 24);
  k.black(rbox(0.0385, 0.0014, 0.25, 0.0004, 1), xf(0, -0.02, -0.108));
  // +X 抛壳口、-X 检修盖板；两侧都有亮钢压边、铭牌和橙色识别纹（第一人称看到 -X 侧）
  k.black(rbox(0.0016, 0.012, 0.05, 0.0006, 1), xf(0.0192, 0.002, -0.1));
  k.dark(rbox(0.0016, 0.016, 0.07, 0.0006, 1), xf(-0.0192, 0.002, -0.1));
  for (const s of [-1, 1]) {
    for (const y of [0.0088, -0.0048]) k.bright(rbox(0.001, 0.0016, 0.054, 0.0003, 1), xf(s * 0.0199, y, -0.1));
    for (const z of [-0.074, -0.126]) k.dark(rbox(0.0022, 0.015, 0.0035, 0.0006, 1), xf(s * 0.0198, 0.002, z));
    for (const z of [-0.03, -0.19]) screw(k, s * 0.019, -0.012, z, s * 0.0202, -0.012, z, 0.0018);
    markLabel(k, s * 0.0196, 0.016, -0.038, 0.068, 0.017);
    k.accent(rbox(0.0013, 0.0026, 0.2, 0.0004, 1), xf(s * 0.0194, -0.015, -0.11));
    k.bright(rbox(0.0012, 0.0014, 0.245, 0.0003, 1), xf(s * 0.0194, 0.0248, -0.108));
    for (let i = 0; i < 3; i++) k.accent(rbox(0.0012, 0.013, 0.0035, 0.0004, 1), xf(s * 0.0196, -0.009, -0.2 + i * 0.009));
  }
  // 下机匣：直握把、加厚弹匣井（深色唇边）、扳机护圈
  k.poly(rbox(0.034, 0.034, 0.16, 0.004, 2), xf(0, -0.035, -0.068));
  k.poly(rbox(0.032, 0.032, 0.052, 0.003, 2), xf(0, -0.047, -0.1));
  k.dark(rbox(0.033, 0.003, 0.052, 0.0008, 1), xf(0, -0.063, -0.1));
  k.poly(rbox(0.027, 0.09, 0.032, 0.005, 2), xf(0, -0.091, 0.03, 0.09, 0, 0));
  k.poly(rbox(0.026, 0.003, 0.05, 0.001, 1), xf(0, -0.074, -0.035));
  for (const z of [-0.058, -0.012]) k.poly(rbox(0.024, 0.02, 0.004, 0.001, 1), xf(0, -0.064, z));
  for (const s of [-1, 1]) k.trim(cylBetween(s * 0.0172, -0.03, -0.026, s * 0.0198, -0.03, -0.026, 0.0022, 10));
  // 重型枪管 + 制退器：深色烤蓝钢、亮钢口环、六道泄气孔
  k.dark(cylBetween(0, 0, -0.235, 0, 0, -0.70, 0.011, 28));
  k.bright(cylBetween(0, 0, -0.235, 0, 0, -0.25, 0.017, 24));
  k.dark(cylBetween(0, 0, -0.63, 0, 0, MUZZLE, 0.015, 24));
  for (let i = 0; i < 3; i++) for (const s of [-1, 1])
    k.black(rbox(0.004, 0.004, 0.008, 0.0005, 1), xf(s * 0.0145, 0, -0.645 - i * 0.016));
  k.black(cylBetween(0, 0, -0.694, 0, 0, MUZZLE, 0.005, 16));
  k.bright(cyl(0.0152, 0.0152, 0.003, 24, true), xf(0, 0, MUZZLE + 0.002, Math.PI / 2, 0, 0));
  // 长护木：橄榄绿方管、深色上下沿、侧面散热长孔、橡胶握持面、橙色距离刻度
  k.metal(rbox(0.044, 0.044, 0.36, 0.006, 3), xf(0, -0.002, -0.418));
  for (const y of [0.0195, -0.0235]) k.dark(rbox(0.045, 0.0028, 0.36, 0.0008, 1), xf(0, y, -0.418));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) k.black(rbox(0.0012, 0.008, 0.022, 0.0004, 1), xf(s * 0.0222, 0.002, -0.27 - i * 0.037));
    k.rubber(rbox(0.0016, 0.012, 0.13, 0.001, 1), xf(s * 0.0224, -0.018, -0.44));
    for (let i = 0; i < 5; i++) k.accent(rbox(0.0014, 0.004 + i * 0.0008, 0.002, 0.0003, 1), xf(s * 0.0225, 0.013, -0.3 - i * 0.05));
  }
  rail(k, -0.245, 35);
  k.poly(rbox(0.04, 0.008, 0.14, 0.002, 2), xf(0, -0.03, -0.44));
  // 两脚架：深色支架、铜色铰链、亮钢脚垫
  k.dark(rbox(0.026, 0.012, 0.024, 0.002, 1), xf(0, -0.026, -0.55));
  for (const s of [-1, 1]) {
    k.steel(cylBetween(s * 0.009, -0.03, -0.55, s * 0.055, -0.115, -0.56, 0.0026, 10));
    k.trim(cylBetween(s * 0.009, -0.03, -0.55, s * 0.011, -0.03, -0.55, 0.004, 10));
    k.black(cylBetween(s * 0.055, -0.115, -0.56, s * 0.058, -0.121, -0.56, 0.004, 10));
  }
  // 圆筒瞄准镜：深色镜筒、亮钢目镜/物镜压环、铜色高低旋钮、橙色识别环
  k.dark(cylBetween(0, SCOPE_Y, -0.07, 0, SCOPE_Y, -0.29, 0.0128, 24));
  k.dark(cylBetween(0, SCOPE_Y, -0.29, 0, SCOPE_Y, -0.345, 0.0185, 24));
  k.dark(cylBetween(0, SCOPE_Y, -0.07, 0, SCOPE_Y, EYE_Z, 0.016, 24));
  k.black(cylBetween(0, SCOPE_Y, -0.345, 0, SCOPE_Y, -0.339, 0.016, 24));
  k.black(cylBetween(0, SCOPE_Y, -0.05, 0, SCOPE_Y, EYE_Z, 0.014, 24));
  k.lens(cyl(0.013, 0.013, 0.0008, 24), xf(0, SCOPE_Y, EYE_Z + 0.0005, Math.PI / 2, 0, 0));
  k.bright(cyl(0.0162, 0.0162, 0.003, 24, true), xf(0, SCOPE_Y, EYE_Z + 0.001, Math.PI / 2, 0, 0));
  k.bright(cyl(0.0187, 0.0187, 0.003, 24, true), xf(0, SCOPE_Y, -0.344, Math.PI / 2, 0, 0));
  k.accent(cylBetween(0, SCOPE_Y, -0.108, 0, SCOPE_Y, -0.104, 0.0134, 24));
  k.accent(cylBetween(0, SCOPE_Y, -0.268, 0, SCOPE_Y, -0.264, 0.0134, 24));
  k.trim(cylBetween(0, SCOPE_Y + 0.0128, -0.15, 0, SCOPE_Y + 0.022, -0.15, 0.006, 16));
  k.trim(cylBetween(0.0132, SCOPE_Y, -0.17, 0.019, SCOPE_Y, -0.17, 0.0042, 14));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, cx = Math.cos(a) * 0.0045, cz = Math.sin(a) * 0.0045;
    k.bright(cylBetween(cx, SCOPE_Y + 0.022, -0.15 + cz, cx, SCOPE_Y + 0.023, -0.15 + cz, 0.0006, 6));
  }
  for (const z of [-0.1, -0.235]) {
    const h = SCOPE_Y - 0.013 - RAIL_Y;
    k.dark(rbox(0.014, h, 0.016, 0.002, 2), xf(0, (SCOPE_Y - 0.013 + RAIL_Y) / 2, z));
    k.bright(cylBetween(0, SCOPE_Y, z - 0.008, 0, SCOPE_Y, z + 0.008, 0.0145, 24));
  }
  // 镭射盒（+X，锚点侧）和可见侧的对称附件盒
  k.dark(rbox(0.014, 0.012, 0.04, 0.002, 2), xf(0.03, -0.008, -0.45));
  k.bright(cyl(0.0044, 0.0044, 0.0012, 16, true), xf(0.03, -0.008, -0.4715, Math.PI / 2, 0, 0));
  k.lens(cyl(0.004, 0.004, 0.001, 16), xf(0.03, -0.008, -0.471, Math.PI / 2, 0, 0));
  k.dark(rbox(0.014, 0.012, 0.04, 0.002, 2), xf(-0.03, -0.008, -0.45));
  for (const y of [-0.013, -0.003]) k.accent(rbox(0.015, 0.0012, 0.034, 0.0004, 1), xf(-0.03, y, -0.45));
  k.bright(cyl(0.0044, 0.0044, 0.0012, 16, true), xf(-0.03, -0.008, -0.4715, Math.PI / 2, 0, 0));
}

function stock(k) {
  // 更长的缓冲管 + 镂空托体 + 贴腮板 + 加厚托底板
  k.dark(cylBetween(0, 0, 0.015, 0, 0, 0.24, 0.0143, 24));
  k.bright(cylBetween(0, 0, 0.018, 0, 0, 0.028, 0.0183, 24));
  const outline = [[0.115, -0.018], [0.115, 0.022], [0.126, 0.029], [0.292, 0.029], [0.292, -0.034], [0.16, -0.034], [0.126, -0.027]];
  const holes = [slant(0.155, 0.006, 0.008, 0.002, 60), slant(0.172, 0.006, 0.008, 0.002, 60),
    rect(0.215, -0.01, 0.02, 0.012, 0.002), rect(0.258, -0.01, 0.018, 0.012, 0.002)];
  k.metal(ex(outline, 0.034, 0.0008, holes), SIDE());
  for (const z of [0.155, 0.265]) k.trim(cylBetween(0, 0.029, z, 0, 0.042, z, 0.0042, 14));
  k.dark(ex([[0.13, 0.036], [0.13, 0.043], [0.28, 0.043], [0.29, 0.036]], 0.032, 0.001), SIDE());
  k.accent(rbox(0.033, 0.0016, 0.11, 0.0004, 1), xf(0, 0.0442, 0.205));
  k.dark(rbox(0.036, 0.14, 0.004, 0.001, 1), xf(0, -0.035, 0.294));
  k.black(rbox(0.038, 0.142, 0.022, 0.004, 2), xf(0, -0.035, 0.309));
  k.metal(ex([[0.16, -0.032], [0.16, -0.098], [0.17, -0.106], [0.292, -0.106], [0.292, -0.032]], 0.016, 0.001,
    [rect(0.205, -0.068, 0.019, 0.025, 0.002), rect(0.255, -0.068, 0.019, 0.025, 0.002)]), SIDE());
  for (const z of [0.19, 0.27]) k.bright(cylBetween(0.0085, -0.032, z, 0.0085, -0.106, z, 0.0018, 8));
}

export function buildM8(gear, mats) {
  const { gear: g, extras } = gunMaterials('m8', gear, mats);
  const f = gunFrame('m8', g, extras);
  f.group('body', body);
  const rear = f.group('stock', stock);

  f.part('mag', P.mag, (k) => {
    k.poly(rbox(0.028, 0.12, 0.034, 0.003, 2), xf(0, -0.06, 0));
    for (const s of [-1, 1]) k.poly(rbox(0.002, 0.096, 0.036, 0.0008, 1), xf(s * 0.0138, -0.06, 0));
    k.dark(rbox(0.031, 0.006, 0.038, 0.0015, 1), xf(0, -0.123, 0));
    k.dark(rbox(0.018, 0.003, 0.028, 0.0008, 1), xf(0, -0.0015, 0));
    k.brass(cyl(0.0032, 0.0032, 0.046, 14), xf(0, 0.024, 0.011, -Math.PI / 2, 0, 0));
    for (const s of [-1, 1]) {
      k.accent(rbox(0.0012, 0.072, 0.003, 0.0004, 1), xf(s * 0.0148, -0.068, 0.012));
      for (let i = 0; i < 3; i++) k.bright(cyl(0.0016, 0.0016, 0.0008, 8), xf(s * 0.0149, -0.03 - i * 0.026, -0.008, 0, 0, Math.PI / 2));
    }
  });
  f.part('chargingHandle', P.handle, (k) => {
    // 两侧各一个拉机柄：第一人称看到的是 -X 侧，每发后拉一大截的动作才看得见
    for (const s of [-1, 1]) {
      k.dark(rbox(0.028, 0.007, 0.016, 0.0015, 1), xf(s * 0.016, 0, 0));
      k.bright(cylBetween(s * 0.016, 0, 0, s * 0.033, 0, 0, 0.003, 10));
      k.black(rbox(0.004, 0.009, 0.012, 0.001, 1), xf(s * 0.034, 0, 0));
      k.trim(rbox(0.003, 0.005, 0.008, 0.0008, 1), xf(s * 0.036, 0, 0));
    }
  });
  f.part('bolt', P.bolt, (k) => {
    k.steel(cylBetween(0, 0, 0, 0, 0, -0.085, 0.0102, 24));
    for (const z of [-0.02, -0.05, -0.08]) k.black(cylBetween(0, 0, z, 0, 0, z - 0.0015, 0.0104, 24));
  });
  f.part('trigger', P.trigger, (k) => k.steel(rbox(0.004, 0.019, 0.006, 0.001, 1), xf(0, -0.009, 0)));
  f.part('selector', P.selector, (k) => {
    k.dark(cylBetween(-0.018, 0, 0, 0.018, 0, 0, 0.0042, 12));
    k.trim(rbox(0.003, 0.005, 0.015, 0.001, 1), xf(0.02, 0, -0.0065));
  });

  f.anchor('muzzle', [0, 0, MUZZLE]);
  f.anchor('eject', [0.019, 0.002, -0.1]);
  f.anchor('sight', [0, SCOPE_Y, EYE_Z]);
  f.anchor('laser', [0.03, -0.008, -0.471]);
  f.anchor('gripR', [0, -0.047, 0.032]);
  f.anchor('gripL', [0, -0.05, -0.44]);
  f.anchor('magHold', [0, -0.06, -0.012], f.parts.mag, [0, 0, 0]);
  f.anchor('boltCatch', [-0.019, -0.012, -0.07], f.root, [0, -Math.PI / 2, -0.35]);

  return {
    id: 'm8', root: f.root, parts: f.parts, anchors: f.anchors,
    sight: makeSight([0, SCOPE_Y, EYE_Z],
      { w: 0.0115, up: 0.0115, down: 0.0115, r: 0.004, postX: 0.013, postY: -0.02 }, 0.16),
    magMaterials: [g.polymer, g.black, extras.dark.mat],
    tune: { gripR: [-0.3, 0, 0], gripL: [0, -0.35, 0] },
    setAim: aimTail(rear, 0.2),
  };
}
