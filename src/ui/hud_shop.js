// 补给站面板：三栏商品卡片，点一下买一件。数据由 game/shop.js 的 catalog() 给，
// 这里只读目录、只调 buy()，不碰武器、玩家或钱以外的游戏状态。
const GROUPS = [
  ['guns', '主武器', '买下就替换当前主武器并补满弹药，1 / 滚轮仍切枪刀'],
  ['supplies', '补给', '一次性消耗品，买了立刻生效'],
  ['upgrades', '本局强化', '跟着主武器走，换枪也保留，重开一局清零'],
];

export class ShopView {
  constructor(hud) {
    this.hud = hud;
    this.root = hud.el.shop;
    this.shop = null;
    this.status = '';
    this.root.innerHTML = `
      <div class="hud-shop-head">
        <div class="hud-shop-wallet"><span>可用补给点</span><b data-shop="credits">0</b></div>
        <p class="hud-shop-status" data-shop="status" role="status"></p>
      </div>
      ${GROUPS.map(([key, label, hint]) => `
        <section class="hud-shop-group">
          <h2>${label}<small>${hint}</small></h2>
          <div class="hud-shop-grid" data-shop="${key}"></div>
        </section>`).join('')}`;
    this.creditsEl = this.root.querySelector('[data-shop="credits"]');
    this.statusEl = this.root.querySelector('[data-shop="status"]');
    this.grids = {};
    for (const [key] of GROUPS) this.grids[key] = this.root.querySelector(`[data-shop="${key}"]`);
    this.root.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-buy]');
      if (!btn || btn.disabled || !this.shop) return;
      const result = this.shop.buy(btn.dataset.buy);
      this.status = result.text;
      this.hud.setCredits(this.shop.credits);
      this.render();
    });
  }

  bind(shop) {
    this.shop = shop;
    this.status = '';
  }

  setCredits(value) {
    this.creditsEl.textContent = this.hud.number.format(value);
  }

  render() {
    if (!this.shop) return;
    const catalog = this.shop.catalog(), credits = this.shop.credits;
    this.setCredits(credits);
    this.statusEl.textContent = this.status || '击倒敌人和肃清区域赚补给点 · F 或 Esc 返回战场';
    this.statusEl.toggleAttribute('data-fail', !!this.status && !this.status.startsWith('已'));
    for (const [key] of GROUPS) this.grids[key].innerHTML = catalog[key].map((item) => this.card(item, credits, key)).join('');
  }

  card(item, credits, group) {
    const poor = item.price > credits;
    const label = group === 'upgrades'
      ? `${item.name} · ${item.level}/2 级`
      : `${item.name}${item.type ? ` · ${item.type}` : ''}`;
    const action = item.equipped ? '已装备' : item.maxed ? '已升满' : `${item.price} 补给点`;
    return `<article class="hud-shop-card"${item.equipped ? ' data-equipped' : ''}${poor ? ' data-poor' : ''}>
      <div class="hud-shop-card-head"><b>${label}</b></div>
      <p class="hud-shop-desc">${item.desc}</p>
      ${item.stats ? `<p class="hud-shop-stats">${item.stats}</p>` : ''}
      <button type="button" data-buy="${item.id}"${item.equipped || item.maxed ? ' disabled' : ''}>${action}</button>
    </article>`;
  }
}
