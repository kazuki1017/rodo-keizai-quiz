/* ---------- 図（数値モデルから描く簡易グラフ） ---------- */
const COL = { k: "#1A1A1A", b: "#0017C1", r: "#CE0000", o: "#D85A30", g: "#888780", gr: "#197A4B" };
function fig(o) {
  const W = 340, H = 250, x0 = 40, y0 = 214, x1 = 322, y1 = 18;
  const X = v => x0 + (v / o.xmax) * (x1 - x0), Y = v => y0 - (v / o.ymax) * (y0 - y1);
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (o.alt || "") + '" font-family="Noto Sans JP, sans-serif">';
  (o.items || []).forEach(it => {
    if (it.t === "fill") s += '<polygon points="' + it.pts.map(p => X(p[0]) + "," + Y(p[1])).join(" ") + '" fill="' + COL[it.c || "b"] + '" opacity="' + (it.o || .2) + '"/>';
  });
  s += '<path d="M' + x0 + ' ' + (y1 - 6) + ' V' + y0 + ' H' + (x1 + 8) + '" fill="none" stroke="' + COL.k + '" stroke-width="1"/>';
  s += '<text x="' + (x1 + 6) + '" y="' + (y0 + 16) + '" font-size="12" text-anchor="end">' + o.xl + '</text>';
  s += '<text x="' + (x0 - 6) + '" y="' + (y1 - 8) + '" font-size="12" text-anchor="end">' + o.yl + '</text>';
  s += '<text x="' + (x0 - 6) + '" y="' + (y0 + 14) + '" font-size="11" text-anchor="end">O</text>';
  (o.items || []).forEach(it => {
    const c = COL[it.c || "k"], w = it.w || 1.5, d = it.d ? ' stroke-dasharray="5 4"' : "";
    if (it.t === "line") s += '<line x1="' + X(it.a[0]) + '" y1="' + Y(it.a[1]) + '" x2="' + X(it.b[0]) + '" y2="' + Y(it.b[1]) + '" stroke="' + c + '" stroke-width="' + w + '"' + d + '/>';
    if (it.t === "poly") s += '<polyline fill="none" points="' + it.pts.map(p => X(p[0]) + "," + Y(p[1])).join(" ") + '" stroke="' + c + '" stroke-width="' + w + '"' + d + '/>';
    if (it.t === "hyp") {
      const pts = []; const a = Math.max(it.k / o.ymax, it.from || 0.01), b = it.to || o.xmax;
      for (let i = 0; i <= 60; i++) { const x = a + (b - a) * i / 60; const y = it.k / x; if (y <= o.ymax) pts.push(X(x) + "," + Y(y)); }
      s += '<polyline fill="none" points="' + pts.join(" ") + '" stroke="' + c + '" stroke-width="' + w + '"' + d + '/>';
      if (it.lab) { const lx = b * 0.97; s += '<text x="' + X(lx) + '" y="' + (Y(it.k / lx) - 5) + '" font-size="11" text-anchor="end" fill="' + c + '">' + it.lab + '</text>'; }
    }
    if (it.t === "pt") {
      s += '<line x1="' + X(it.p[0]) + '" y1="' + Y(it.p[1]) + '" x2="' + X(it.p[0]) + '" y2="' + y0 + '" stroke="' + COL.g + '" stroke-width=".6" stroke-dasharray="3 3"/>';
      s += '<circle cx="' + X(it.p[0]) + '" cy="' + Y(it.p[1]) + '" r="4" fill="' + c + '"/>';
      s += '<text x="' + (X(it.p[0]) + (it.dx || 6)) + '" y="' + (Y(it.p[1]) + (it.dy || -6)) + '" font-size="12" font-weight="700" fill="' + c + '"' + (it.dx < 0 ? ' text-anchor="end"' : "") + '>' + it.lab + '</text>';
    }
    if (it.t === "tx") s += '<text x="' + X(it.p[0]) + '" y="' + Y(it.p[1]) + '" font-size="11" fill="' + c + '"' + (it.end ? ' text-anchor="end"' : "") + '>' + it.s + '</text>';
  });
  return s + '</svg>';
}
const FIG = {
  // 第3回の基本：予算線と無差別曲線の接点
  basic: { xmax: 30, ymax: 55, xl: "余暇 l", yl: "c", alt: "予算線と無差別曲線の接点", cap: "u = c×l、T = 24、w = 1,000、p = 500。接点 E（l* = 12、c* = 24）で MRS = w/p = 2。労働 L* = T − l* = 12", items: [
    { t: "fill", pts: [[0, 48], [24, 0], [0, 0]], c: "b", o: .08 },
    { t: "line", a: [0, 48], b: [24, 0], c: "b" },
    { t: "hyp", k: 288, c: "g", w: 1.2, lab: "U*" }, { t: "hyp", k: 160, c: "g", w: 1, d: 1, lab: "U_L" }, { t: "hyp", k: 450, c: "g", w: 1, d: 1, lab: "U_H" },
    { t: "pt", p: [12, 24], lab: "E", c: "b" }, { t: "tx", p: [24.4, 2], s: "B（T）" }, { t: "tx", p: [0.6, 50], s: "A（wT/p）" }] },
  // 個人の労働供給曲線（後方屈曲）
  lsc: { xmax: 14, ymax: 110, xl: "労働時間 L", yl: "w", alt: "後方屈曲する労働供給曲線", cap: "賃金が低いうちは代替効果＞所得効果で右上がり。ある賃金を超えると所得効果＞代替効果で左に曲がる（後方屈曲）。w_r より下では働かない", items: [
    { t: "poly", pts: [[0, 15], [0, 20], [4, 30], [7.5, 45], [9.8, 62], [10.6, 75], [10.3, 88], [9, 100]], c: "b", w: 2.5 },
    { t: "line", a: [0, 20], b: [14, 20], c: "g", d: 1, w: .8 }, { t: "line", a: [0, 75], b: [14, 75], c: "g", d: 1, w: .8 },
    { t: "tx", p: [0.3, 23], s: "w_r（留保賃金）" }, { t: "tx", p: [11, 78], s: "ここから後方屈曲" }, { t: "tx", p: [5.2, 50], s: "代替効果＞所得効果", c: "b", end: 1 }, { t: "tx", p: [8.8, 96], s: "所得効果＞代替効果", c: "r", end: 1 }] },
  // 賃金上昇の分解（u=c×l、T=24、p=500、M=6000、w 1000→1500）
  wage: { xmax: 30, ymax: 90, xl: "余暇 l", yl: "c", alt: "賃金上昇の代替効果と所得効果", cap: "E₁→E′：代替効果（余暇↓）、E′→E₂：所得効果（余暇↑）。この図は代替効果が大きく労働↑。小テスト問1は所得効果が大きい逆のケース", items: [
    { t: "line", a: [0, 60], b: [24, 12] }, { t: "line", a: [0, 84], b: [24, 12], c: "b" }, { t: "line", a: [24, 12], b: [24, 0] },
    { t: "line", a: [0, 73.5], b: [24.5, 0], c: "r", d: 1, w: 1.2 },
    { t: "hyp", k: 450, c: "g", w: 1.2, lab: "U₁" }, { t: "hyp", k: 588, c: "g", w: 1.2, lab: "U₂" },
    { t: "pt", p: [15, 30], lab: "E₁", dy: 14 }, { t: "pt", p: [12.25, 36.74], lab: "E′", c: "r", dx: -6 }, { t: "pt", p: [14, 42], lab: "E₂", c: "b" },
    { t: "tx", p: [24.6, 13], s: "B′" }] },
  // 物価上昇（p 500→600）
  price: { xmax: 30, ymax: 70, xl: "余暇 l", yl: "c", alt: "物価上昇による予算線の変化", cap: "B′が M/p→M/p′ に下がり、傾きが w/p→w/p′ にゆるやかに。低い無差別曲線上の E₂ へ（効用↓）", items: [
    { t: "line", a: [0, 60], b: [24, 12] }, { t: "line", a: [0, 50], b: [24, 10], c: "o" }, { t: "line", a: [24, 12], b: [24, 0] },
    { t: "hyp", k: 450, c: "g", w: 1.2, lab: "U₁" }, { t: "hyp", k: 375, c: "g", w: 1.2, lab: "U₂" },
    { t: "pt", p: [15, 30], lab: "E₁" }, { t: "pt", p: [15, 25], lab: "E₂", c: "o", dy: 16 },
    { t: "tx", p: [24.6, 13], s: "M/p" }, { t: "tx", p: [24.6, 7], s: "M/p′" }] },
  // 非労働所得の増加（平行移動）
  nonlabor: { xmax: 30, ymax: 70, xl: "余暇 l", yl: "c", alt: "非労働所得による予算線の平行移動", cap: "傾き w/p は同じで M/p だけ上に平行移動。E₀→E₁ で余暇↑・消費↑・労働↓（所得効果のみ）", items: [
    { t: "line", a: [0, 48], b: [24, 0], c: "g" }, { t: "line", a: [0, 60], b: [24, 12], c: "b" }, { t: "line", a: [24, 12], b: [24, 0], c: "b" },
    { t: "hyp", k: 288, c: "g", w: 1.2, lab: "U₀" }, { t: "hyp", k: 450, c: "g", w: 1.2, lab: "U₁" },
    { t: "pt", p: [12, 24], lab: "E₀", dx: -6 }, { t: "pt", p: [15, 30], lab: "E₁", c: "b" }, { t: "tx", p: [24.6, 13], s: "B′（M/p）" }] },
  // 留保賃金と端点解
  reserve: { xmax: 32, ymax: 30, xl: "余暇 l", yl: "c", alt: "働かない端点と留保賃金", cap: "B′（l = T）で無差別曲線の傾き（点線＝w_r/p）が予算線の傾き w/p より急 → 働かない。市場賃金 < 留保賃金", items: [
    { t: "line", a: [0, 21.6], b: [24, 12], c: "b" }, { t: "line", a: [24, 12], b: [24, 0], c: "b" },
    { t: "hyp", k: 288, c: "g", w: 1.2, lab: "U" }, { t: "line", a: [14, 17], b: [31, 8.5], c: "r", d: 1, w: 1.2 },
    { t: "pt", p: [24, 12], lab: "E（＝B′）", c: "r", dx: -6, dy: -8 }, { t: "tx", p: [2, 23], s: "予算線（傾き w/p）", c: "b" }, { t: "tx", p: [31.5, 6], s: "傾き w_r/p", c: "r", end: 1 }] },
  // 生活保護
  welfare: { xmax: 30, ymax: 55, xl: "余暇 l", yl: "c", alt: "生活保護で予算線に水平部分ができる", cap: "労働所得が g 未満の範囲は給付で c = g/p（水平）。元の E より働かない E′ の効用が高ければ働くのをやめる", items: [
    { t: "line", a: [0, 48], b: [16, 16], c: "b" }, { t: "line", a: [16, 16], b: [24, 0], c: "g", d: 1, w: 1 }, { t: "line", a: [16, 16], b: [24, 16], c: "b", w: 3 }, { t: "line", a: [24, 16], b: [24, 0], c: "b" },
    { t: "hyp", k: 288, c: "g", w: 1.2, lab: "u=288" }, { t: "hyp", k: 384, c: "o", w: 1.2, lab: "u=384" },
    { t: "pt", p: [12, 24], lab: "E", dx: -6 }, { t: "pt", p: [24, 16], lab: "E′", c: "o", dy: -8 }, { t: "tx", p: [16.5, 18], s: "c = g/p" }] },
  // 短期の労働需要と操業停止点
  shortrun: { xmax: 6, ymax: 330, xl: "L", yl: "w, AR", alt: "限界収入曲線と平均収入曲線", cap: "MR_L と AR_L の交点が操業停止点。そこより下の MR_L（青い太線）が短期の労働需要曲線。賃金がそれより高いと w > AR_L で赤字", items: [
    { t: "poly", pts: [[1, 100], [2, 150], [3, 200], [4, 200], [5, 180]], c: "g" }, { t: "poly", pts: [[1, 100], [2, 200], [3, 300], [4, 200]] },
    { t: "line", a: [4, 200], b: [5, 100], c: "b", w: 3.5 }, { t: "line", a: [0, 250], b: [6, 250], c: "r", d: 1, w: 1 },
    { t: "pt", p: [4, 200], lab: "操業停止点", c: "o", dy: -8 }, { t: "tx", p: [5.1, 184], s: "AR_L" }, { t: "tx", p: [3.05, 305], s: "MR_L" }, { t: "tx", p: [0.2, 258], s: "高すぎる賃金（生産しない）", c: "r" }] },
  // 長期：賃金上昇の分解（資本が減るケース）
  isoA: { xmax: 30, ymax: 130, xl: "L", yl: "K", alt: "代替効果と規模効果", cap: "E₁→E′：代替効果（労働↓・資本↑）、E′→E₂：規模効果（労働↓・資本↓）。この図は規模効果が大きく、資本は 40→30 と差し引きで減る", items: [
    { t: "line", a: [0, 80], b: [20, 0] }, { t: "line", a: [0, 120], b: [13.33, 0], c: "r", d: 1, w: 1.2 }, { t: "line", a: [0, 60], b: [6.67, 0], c: "b" },
    { t: "hyp", k: 400, c: "g", w: 1.2, lab: "I₁" }, { t: "hyp", k: 100, c: "g", w: 1.2, lab: "I₂", to: 26 },
    { t: "pt", p: [10, 40], lab: "E₁" }, { t: "pt", p: [6.67, 60], lab: "E′", c: "r" }, { t: "pt", p: [3.33, 30], lab: "E₂", c: "b", dx: -6 }] },
  // 長期：通常の分解（資本が増えるケース）
  iso: { xmax: 30, ymax: 130, xl: "L", yl: "K", alt: "賃金上昇の代替効果と規模効果", cap: "労働は 10→6.7→5 と両方の効果で減る（長期の労働需要曲線は右下がり）。資本はこの図では 40→60→45 と増える", items: [
    { t: "line", a: [0, 80], b: [20, 0] }, { t: "line", a: [0, 120], b: [13.33, 0], c: "r", d: 1, w: 1.2 }, { t: "line", a: [0, 90], b: [10, 0], c: "b" },
    { t: "hyp", k: 400, c: "g", w: 1.2, lab: "I₁" }, { t: "hyp", k: 225, c: "g", w: 1.2, lab: "I₂", to: 28 },
    { t: "pt", p: [10, 40], lab: "E₁" }, { t: "pt", p: [6.67, 60], lab: "E′", c: "r" }, { t: "pt", p: [5, 45], lab: "E₂", c: "b", dx: -6 }] },
  // 均衡と余剰
  eq: { xmax: 105, ymax: 105, xl: "L", yl: "w", alt: "労働市場の均衡と余剰", cap: "青＝生産者余剰、緑＝労働者余剰。賃金が w̄ に固定されると雇用は L₁ になり、赤い△CDE の分だけ総余剰が減る", items: [
    { t: "fill", pts: [[0, 100], [50, 50], [0, 50]], c: "b" }, { t: "fill", pts: [[0, 50], [50, 50], [0, 0]], c: "gr" }, { t: "fill", pts: [[40, 60], [40, 40], [50, 50]], c: "r", o: .5 },
    { t: "line", a: [0, 100], b: [100, 0] }, { t: "line", a: [0, 0], b: [100, 100] }, { t: "line", a: [0, 60], b: [60, 60], c: "r", d: 1, w: 1 },
    { t: "pt", p: [50, 50], lab: "E" }, { t: "tx", p: [36, 63], s: "C" }, { t: "tx", p: [36, 34], s: "D" }, { t: "tx", p: [92, 12], s: "L_D" }, { t: "tx", p: [92, 96], s: "L_S" }, { t: "tx", p: [61, 62], s: "w̄", c: "r" }] },
  // 労働需要のシフト（製品需要の減少）
  dshift: { xmax: 125, ymax: 125, xl: "L", yl: "w", alt: "労働需要曲線の左シフト", cap: "製品需要が減ると規模効果で L_D が左へ。E₁→E₂ で賃金↓・雇用↓、総余剰（△）も小さくなる。需要増加ならこの逆", items: [
    { t: "line", a: [0, 120], b: [120, 0], c: "g" }, { t: "line", a: [0, 100], b: [100, 0], c: "b" }, { t: "line", a: [0, 0], b: [115, 115] },
    { t: "pt", p: [60, 60], lab: "E₁" }, { t: "pt", p: [50, 50], lab: "E₂", c: "b", dx: -6, dy: 16 }, { t: "tx", p: [104, 22], s: "L_D¹" }, { t: "tx", p: [78, 30], s: "L_D²", c: "b" }, { t: "tx", p: [108, 112], s: "L_S", end: 1 }] },
  // 外国人労働者の流入
  immig: { xmax: 105, ymax: 105, xl: "L", yl: "w", alt: "労働供給曲線の右シフト", cap: "L_S¹→L_S²（外国人の流入）。賃金 60→50、雇用 40→50。総余剰は増えるが、国内労働者の雇用は L′=30 に減る", items: [
    { t: "line", a: [0, 100], b: [100, 0] }, { t: "line", a: [0, 20], b: [80, 100], c: "g" }, { t: "line", a: [0, 0], b: [100, 100], c: "b" },
    { t: "line", a: [0, 50], b: [50, 50], c: "g", d: 1, w: .8 },
    { t: "pt", p: [40, 60], lab: "E₁", dx: -6 }, { t: "pt", p: [50, 50], lab: "E₂", c: "b", dy: 16 }, { t: "pt", p: [30, 50], lab: "L′", c: "o", dx: -6, dy: -8 },
    { t: "tx", p: [70, 96], s: "L_S¹" }, { t: "tx", p: [96, 88], s: "L_S²", c: "b", end: 1 }, { t: "tx", p: [92, 14], s: "L_D" }] },
  // 無差別曲線が交わると仮定した図
  cross: { xmax: 10, ymax: 10, xl: "余暇 l", yl: "c", alt: "無差別曲線が交わると仮定した図", cap: "交点 A と、同じ余暇で上下に並ぶ B（U₁上）と C（U₂上）。C は B の右上方なので u(C) > u(B)。でも u(B) = u(A) = u(C) で矛盾", items: [
    { t: "poly", pts: [[1, 9.5], [2, 6], [3, 4.6], [4.5, 3.6], [6.5, 2.9], [9.5, 2.3]], c: "g" }, { t: "poly", pts: [[1.7, 9.5], [2.4, 6.4], [3, 4.6], [4, 3.2], [6, 2.2], [9.5, 1.4]], c: "o" },
    { t: "pt", p: [3, 4.6], lab: "A" }, { t: "pt", p: [2.3, 6.8], lab: "C", c: "o", dx: -6 }, { t: "pt", p: [2.3, 5.6], lab: "B", c: "g", dx: -6, dy: 14 },
    { t: "tx", p: [9.6, 2.6], s: "U₁", end: 1 }, { t: "tx", p: [9.6, 0.9], s: "U₂", end: 1 }] }
};

