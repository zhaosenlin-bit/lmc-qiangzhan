// KR-7：原版 5.56 卡宾枪，方案 B 里作为四套独立模型中的第一套。
// 几何沿用仓库原本那一套精细零件（机匣、浮置护木、开放式红点、骨架枪托），
// 但它和另外三把枪一样，自己拥有一整套 root / parts / anchors 和自己的绑定表。
import { gunMaterials, gunFrame, aimTail } from './kit.js';
import { buildReceiver, buildChargingHandle, buildBolt, buildTrigger, buildSelector, PORT, PIVOT } from '../rifle_receiver.js';
import { buildFront, MUZZLE_Z, FOREGRIP } from '../rifle_front.js';
import { buildFurniture, buildMag, GRIP_WEB, MAG_TOP, MAG_HOLD } from '../rifle_furniture.js';
import { buildIrons, SIGHT, EYE_RELIEF } from '../rifle_optics.js';
import { buildLowerRiser, buildUpperRiser } from '../rifle_risers.js';
import { buildSight } from '../rifle_sight.js';
import { buildLaser, LASER } from '../rifle_lasermod.js';
import { buildStock } from '../rifle_stock.js';

export function buildKr7(gear, mats) {
  const { gear: g, extras } = gunMaterials('kr7', gear, mats);
  const f = gunFrame('kr7', g, extras);

  f.group('body', (k) => {
    buildReceiver(k);
    buildFront(k);
    buildFurniture(k);
    buildIrons(k);
    buildLowerRiser(k);
    buildUpperRiser(k);
    buildLaser(k);
    buildSight(k);
  });
  const rear = f.group('stock', buildStock);

  f.part('mag', MAG_TOP, buildMag);
  f.part('chargingHandle', PIVOT.handle, buildChargingHandle);
  f.part('bolt', PIVOT.bolt, buildBolt);
  f.part('trigger', PIVOT.trigger, buildTrigger);
  f.part('selector', PIVOT.selector, buildSelector);

  f.anchor('muzzle', [0, 0, MUZZLE_Z]);
  f.anchor('eject', [0.0142, (PORT.yb + PORT.yt) / 2, (PORT.z0 + PORT.z1) / 2]);
  f.anchor('sight', SIGHT.pos);
  f.anchor('laser', LASER);
  f.anchor('gripR', GRIP_WEB);
  f.anchor('gripL', FOREGRIP);
  f.anchor('magHold', MAG_HOLD.pos, f.parts.mag, MAG_HOLD.rot);
  f.anchor('boltCatch', [-0.0172, -0.012, -0.066], f.root, [0, -Math.PI / 2, -0.35]);

  return {
    id: 'kr7', root: f.root, parts: f.parts, anchors: f.anchors,
    sight: { ...SIGHT, eyeRelief: EYE_RELIEF, reticle: true },
    magMaterials: [g.polymer, g.black],
    tune: null,
    setAim: aimTail(rear, 0.14),
  };
}
