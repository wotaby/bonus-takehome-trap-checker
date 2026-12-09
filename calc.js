(function (root) {
  'use strict';
  function roundHalfUp(x) { return Math.sign(x) * Math.round(Math.abs(x)); }
  // 令和8年分 賞与算出率表（甲欄）: [率(‰換算:%*1000), 0〜7人以上の「前月給与 未満上限(千円)」]
  var KOU = [
    [0, [82,107,143,181,218,251,284,317]], [2042, [94,250,276,300,300,304,343,383]],
    [4084, [260,289,321,354,387,412,438,463]], [6126, [309,346,377,405,431,457,483,508]],
    [8168, [342,373,400,424,452,479,505,529]], [10210, [372,401,426,452,477,503,527,552]],
    [12252, [402,430,457,484,509,531,553,578]], [14294, [433,463,492,517,540,564,589,614]],
    [16336, [520,520,525,550,577,604,630,657]], [18378, [605,621,636,651,666,681,697,708]],
    [20420, [684,705,728,751,774,798,821,845]], [22462, [715,739,764,788,813,838,862,887]],
    [24504, [752,778,804,830,856,881,907,933]], [26546, [795,821,848,876,903,930,957,985]],
    [28588, [854,882,910,938,966,994,1022,1051]], [30630, [922,952,983,1013,1044,1074,1104,1135]],
    [32672, [1318,1342,1367,1391,1416,1440,1464,1489]], [35735, [1521,1526,1526,1538,1555,1555,1555,1583]],
    [38798, [2621,2645,2669,2693,2716,2740,2764,2788]], [41861, [3495,3527,3559,3590,3622,3654,3685,3717]]
  ];
  var LAST_RATE = 45945;
  var OTSU = [[10210, 224], [20420, 295], [30630, 527], [38798, 1118]];
  function lookupRate(prevSalary, deps, column) { // returns rate in 1/1000 %
    var k = prevSalary / 1000, i;
    if (column === 'otsu') { for (i = 0; i < OTSU.length; i++) if (k < OTSU[i][1]) return OTSU[i][0]; return LAST_RATE; }
    var d = Math.max(0, Math.min(7, Math.floor(deps)));
    for (i = 0; i < KOU.length; i++) if (k < KOU[i][1][d]) return KOU[i][0];
    return LAST_RATE;
  }
  // pct は 9.85 のような%値。整数化して割り算の誤差を避ける
  function share(std, pct) { return roundHalfUp(std * Math.round(pct * 1000) / 200000); }
  function calc(p) {
    var r = {};
    r.stdBase = Math.floor(p.bonus / 1000) * 1000;
    r.stdHealth = Math.min(r.stdBase, Math.max(0, 5730000 - p.prevBonusYtd));
    r.stdPension = Math.min(r.stdBase, 1500000);
    var exempt = !!p.midMonthResign;
    r.health = exempt ? 0 : share(r.stdHealth, p.healthRate);
    r.child = exempt ? 0 : share(r.stdHealth, p.childRate);
    r.care = (exempt || !p.isCare) ? 0 : share(r.stdHealth, p.careRate);
    r.pension = exempt ? 0 : share(r.stdPension, p.pensionRate);
    r.emp = roundHalfUp(p.bonus * Math.round(p.empRate * 1000) / 100000);
    r.totalSocial = r.health + r.child + r.care + r.pension + r.emp;
    r.taxable = Math.max(0, p.bonus - r.totalSocial);
    r.tenTimesAlert = (p.prevTaxableSalary <= 0) || (r.taxable > p.prevTaxableSalary * 10);
    r.rate1000 = lookupRate(p.prevTaxableSalary, p.deps, p.column);
    r.rate = r.rate1000 / 1000;
    r.withholding = Math.floor(r.taxable * r.rate1000 / 100000);
    r.net = p.bonus - r.totalSocial - r.withholding;
    r.residentEst = roundHalfUp(r.taxable * 0.10);
    r.effective = p.bonus > 0 ? (p.bonus - r.net) / p.bonus * 100 : 0;
    return r;
  }
  function compare(p) {
    var a = calc(Object.assign({}, p, { midMonthResign: false })), b = calc(Object.assign({}, p, { midMonthResign: true }));
    return { A: a, B: b, diff: b.net - a.net };
  }
  var api = { roundHalfUp: roundHalfUp, lookupRate: lookupRate, calc: calc, compare: compare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
