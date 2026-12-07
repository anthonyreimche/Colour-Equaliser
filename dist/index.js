//#region src/ucs.ts
function e(e, t) {
	return [
		e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
		e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
		e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
	];
}
function t(e, t) {
	let n = [];
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n.push(e[r * 3] * t[i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i]);
	return n;
}
function n(e) {
	let [t, n, r, i, a, o, s, c, l] = e, u = t * (a * l - o * c) - n * (i * l - o * s) + r * (i * c - a * s);
	return [
		(a * l - o * c) / u,
		(r * c - n * l) / u,
		(n * o - r * a) / u,
		(o * s - i * l) / u,
		(t * l - r * s) / u,
		(r * i - t * o) / u,
		(i * c - a * s) / u,
		(n * s - t * c) / u,
		(t * a - n * i) / u
	];
}
var r = [
	.4360747,
	.3850649,
	.1430804,
	.2225045,
	.7168786,
	.0606169,
	.0139322,
	.0971045,
	.7141733
], i = [
	3.1338561,
	-1.6168667,
	-.4906146,
	-.9787684,
	1.9161415,
	.033454,
	.0719453,
	-.2289914,
	1.4052427
], a = [
	1.01085433,
	.0407086103,
	-.0341445825,
	.00542814201,
	.993581926,
	.00115592039,
	.000250722468,
	-.0114918759,
	.767964947
], o = [
	.989466254,
	-.0400304626,
	.0440530317,
	-.00540518733,
	1.00666069,
	-.00175551955,
	-.000403920992,
	.015076803,
	1.30210211
], s = [
	[.708, .292],
	[.17, .797],
	[.131, .046]
], c = [.312700492, .329000939], l = [
	.8951,
	.2664,
	-.1614,
	-.7502,
	1.7135,
	.0367,
	.0389,
	-.0685,
	1.0296
], u = [
	.9642,
	1,
	.8249
];
function d(r, i) {
	let [[a, o], [s, c], [d, f]] = r, p = [
		a / o,
		s / c,
		d / f,
		1,
		1,
		1,
		(1 - a - o) / o,
		(1 - s - c) / c,
		(1 - d - f) / f
	], m = [
		i[0] / i[1],
		1,
		(1 - i[0] - i[1]) / i[1]
	], h = e(n(p), m), g = p.map((e, t) => e * h[t % 3]), _ = e(l, m), v = e(l, u), y = l.map((e, t) => v[Math.floor(t / 3)] / _[Math.floor(t / 3)] * e);
	return t(t(n(l), y), g);
}
var f = d(s, c), p = n(f), m = t(p, r), h = t(i, f), g = {
	a: .17883277,
	b: .28466892,
	c: .55991073
};
function _(e) {
	return e <= 0 ? 0 : e <= 1 / 12 ? Math.sqrt(3 * e) : g.a * Math.log(12 * e - g.b) + g.c;
}
var v = 2.098883786377, y = .631651345306265, ee = 1.12426773749357, b = 1.5831518565279648, te = 15.932993652962535, x = .6523997524738018, ne = .6007557017508491, re = .8322850678616855, S = 1.33654221029386, ie = [
	-.783941002840055,
	.745273540913283,
	.318707282433486
], ae = [
	.277512987809202,
	-.205375866083878,
	2.16743692732158
], oe = [
	.153836578598858,
	-.165478376301988,
	.291320554395942
], C = [1.39656225667, 1.4513954287], w = [1.49217352929, 1.52488637914], T = [
	-1.124983854323892,
	-.980483721769325,
	1.86323315098672,
	1.971853092390862
], E = [
	-5.037522385190711,
	-2.504856328185843,
	4.760029407436461,
	2.874012963239247
], se = [
	.167171472114775,
	-.150959086409163,
	.940254742367256
], ce = [
	.141299802443708,
	-.155185060382272,
	1
], le = [
	-.00801531300850582,
	-.00843312433578007,
	-.0256325967652889
], ue = 1.1920929e-7, D = 117549435e-46;
function de(e) {
	let t = e ** +y;
	return v * t / (t + ee);
}
function fe(e) {
	return (ee * e / (v - e)) ** +b;
}
var O = de(1);
function pe(e) {
	let t = e[0] + e[1] + e[2];
	return [
		e[0] / t,
		e[1] / t,
		e[1]
	];
}
function me(e) {
	let [t, n, r] = e;
	return n === 0 ? [
		0,
		0,
		0
	] : [
		r * t / n,
		r,
		r * (1 - t - n) / n
	];
}
function he(e) {
	return e >= 0 ? Math.max(D, e) : Math.min(-117549435e-46, e);
}
function ge(e) {
	let t = [
		0,
		0,
		0
	];
	for (let n = 0; n < 3; n++) t[n] = ie[n] * e[0] + ae[n] * e[1] + oe[n];
	let n = he(t[2]), r = t[0] / n, i = t[1] / n, a = C[0] * r / (Math.abs(r) + w[0]), o = C[1] * i / (Math.abs(i) + w[1]), s = T[0] * a + T[1] * o, c = T[2] * a + T[3] * o, l = de(e[2]), u = s * s + c * c;
	return [
		l / O,
		te * l ** +x * u ** +ne / O,
		Math.atan2(c, s)
	];
}
function _e(e) {
	let t = e[0] * O, n = t > 0 ? (e[1] * O / (te * t ** +x)) ** re : 0, r = n * Math.cos(e[2]), i = n * Math.sin(e[2]), a = E[0] * r + E[1] * i, o = E[2] * r + E[3] * i, s = -w[0] * a / (Math.abs(a) - C[0]), c = -w[1] * o / (Math.abs(o) - C[1]), l = [
		0,
		0,
		0
	];
	for (let e = 0; e < 3; e++) l[e] = se[e] * s + ce[e] * c + le[e];
	let u = he(l[2]);
	return [
		l[0] / u,
		l[1] / u,
		t > 0 ? fe(t) : 0
	];
}
function ve(e) {
	let t = e[0] * (e[1] ** +S + 1);
	return [
		e[2],
		t > 0 ? e[1] / t : 0,
		t
	];
}
function ye(e) {
	let t = e[1] * e[2];
	return [
		e[2] / (t ** +S + 1),
		t,
		e[0]
	];
}
function be(e) {
	return me(_e(ye(e)));
}
function xe(t) {
	return e(a, t);
}
function Se(t) {
	let n = e(p, xe(be(t)));
	return [
		_(n[0]),
		_(n[1]),
		_(n[2])
	];
}
function k(e) {
	return e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055;
}
function Ce(t) {
	let n = e(i, xe(be(t)));
	return [
		k(n[0]),
		k(n[1]),
		k(n[2])
	];
}
function we(t) {
	let n = e(i, xe(be(t))), r = Math.max(n[0], n[1], n[2]);
	(n[0] > 1 || n[1] > 1 || n[2] > 1) && (n = [
		n[0] / r,
		n[1] / r,
		n[2] / r
	]);
	let a = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
	return [
		a(k(n[0])),
		a(k(n[1])),
		a(k(n[2]))
	];
}
function Te(t) {
	let n = e(o, e(r, t)), i = [
		Math.max(n[0], 0),
		Math.max(n[1], 0),
		Math.max(n[2], 0)
	];
	return i[0] + i[1] + i[2] <= 1e-6 ? [
		0,
		0,
		0
	] : ge(pe(i));
}
function Ee(e) {
	return ve(Te(e));
}
function De(e) {
	return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function Oe(e) {
	return e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055;
}
//#endregion
//#region src/curve.ts
var A = [
	"saturation",
	"brightness",
	"hue"
], ke = {
	saturation: "Saturation",
	brightness: "Brightness",
	hue: "Hue"
}, Ae = .01, je = .999, Me = 2 * Math.PI / 128, j = 2 * Math.PI;
function Ne() {
	return Array.from({ length: 8 }, (e, t) => ({
		x: t / 8,
		y: .5
	}));
}
function Pe(e) {
	return e.map((e) => ({
		x: e.x - Math.floor(e.x),
		y: e.y
	})).sort((e, t) => e.x - t.x);
}
function Fe(e, t) {
	if (e.length < 2) return .5;
	let n = Pe(e), r = n.length, i = Array(r);
	for (let e = 0; e < r - 1; e++) i[e] = (n[e + 1].y - n[e].y) / (n[e + 1].x - n[e].x);
	i[r - 1] = (n[0].y - n[r - 1].y) / (n[0].x - n[r - 1].x + 1);
	let a = Array(r);
	a[0] = i[r - 1] * i[0] <= 0 ? 0 : (i[r - 1] + i[0]) / 2;
	for (let e = 1; e < r; e++) a[e] = i[e - 1] * i[e] <= 0 ? 0 : (i[e - 1] + i[e]) / 2;
	for (let e = 0; e < r; e++) {
		let t = e + 1 < r ? e + 1 : 0;
		if (Math.abs(i[e]) < 1.1920929e-7) a[e] = 0, a[t] = 0;
		else {
			let n = a[e] / i[e], r = a[t] / i[e], o = n * n + r * r;
			o > 9 && (a[e] = 3 * n * i[e] / Math.sqrt(o), a[t] = 3 * r * i[e] / Math.sqrt(o));
		}
	}
	let o = t - Math.floor(t);
	o < n[0].x && (o += 1);
	let s = r - 1;
	for (let e = 0; e < r; e++) if (n[e].x > o) {
		s = e - 1;
		break;
	}
	let c = s + 1 < r ? s + 1 : 0, l = c > s ? n[c].x - n[s].x : n[c].x - (n[s].x - 1), u = (o - n[s].x) / l, d = u * u, f = d * u, p = f - 2 * d + u, m = -2 * f + 3 * d, h = f - d;
	return n[s].y + (n[c].y - n[s].y) * m + l * (a[s] * p + a[c] * h);
}
function M(e, t) {
	if (e === "hue") return (t - .5) * j;
	let n = t * 2;
	return n < 0 ? 0 : n > 2 ? 2 : n;
}
function Ie(e, t) {
	let n = e === "hue" ? t / j + .5 : t * .5;
	return n < 0 ? 0 : n > 1 ? 1 : n;
}
function Le(e) {
	for (; e < 0;) e += j;
	for (; e >= j;) e -= j;
	return e;
}
function Re(e) {
	return Le(e + Math.PI) - Math.PI;
}
function ze(e) {
	return Re((360 * e + 20) * Math.PI / 180);
}
function N(e) {
	return Le(e - 20 * Math.PI / 180) / j;
}
function Be(e, t) {
	let n = Math.abs(e - t);
	return Math.min(n, 1 - n);
}
function Ve(e, t, n) {
	if (e.length >= 20) return null;
	let r = e.length;
	if (e[0].x > t) r = 0;
	else for (let n = 1; n < e.length; n++) if (e[n].x > t) {
		r = n;
		break;
	}
	let i = r > 0 ? e[r - 1].x : e[e.length - 1].x - 1, a = r < e.length ? e[r].x : e[0].x + 1;
	if (t - i <= .01 || a - t <= .01) return null;
	let o = [...e];
	return o.splice(r, 0, {
		x: t,
		y: n
	}), {
		nodes: o,
		index: r
	};
}
function He(e, t) {
	return e === "hue" ? (t === "coarse" ? 10 : t === "fine" ? 1 : 5) * Math.PI / 180 : t === "coarse" ? .1 : t === "fine" ? .02 : .05;
}
function Ue(e, t, n, r, i) {
	let a = He(t, i) * r, o = 2 * Me * Me;
	return e.map((e) => {
		let r = Be(e.x, n), i = Math.exp(-(r * r) / o), s = M(t, e.y) + a * i;
		return s = t === "hue" ? s < -Math.PI ? -Math.PI : s > Math.PI ? Math.PI : s : s < 0 ? 0 : s > 2 ? 2 : s, {
			x: e.x,
			y: Ie(t, s)
		};
	});
}
//#endregion
//#region src/rings.ts
var P = [
	"shadows",
	"midtones",
	"highlights"
], We = {
	shadows: "Shadows",
	midtones: "Midtones",
	highlights: "Highlights"
}, F = {
	shadows: .15,
	midtones: .45,
	highlights: .75
}, Ge = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function Ke(e) {
	let t = 0, n = 1;
	for (let r = 0; r < 18; r++) {
		let r = .5 * (t + n), i = !0;
		for (let t = 0; t < 64; t++) {
			let n = Ce([
				ze(t / 64),
				r,
				e
			]);
			if (n[0] < 0 || n[0] > 1 || n[1] < 0 || n[1] > 1 || n[2] < 0 || n[2] > 1) {
				i = !1;
				break;
			}
		}
		i ? t = r : n = r;
	}
	return t;
}
var qe = {
	shadows: Ke(F.shadows),
	midtones: Ke(F.midtones),
	highlights: Ke(F.highlights)
};
function Je(e) {
	let t = Se([
		0,
		0,
		Ge(e)
	]);
	return Ge((t[0] + t[1] + t[2]) / 3);
}
var Ye = .7, Xe = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function Ze(e, t, n, r, i) {
	let a = ze(t);
	switch (e) {
		case "hue": return [
			Re(a + M(e, n)),
			i,
			r
		];
		case "brightness": return [
			a,
			i,
			Xe(r * M(e, n))
		];
		default: return [
			a,
			Xe(i * M(e, n)),
			r
		];
	}
}
function Qe(e, t) {
	let n = qe[t];
	return e === "hue" ? n : Xe(n * 1.35);
}
var $e = /* @__PURE__ */ new Map();
function et(e, t) {
	let n = `${e}/${t}`, r = $e.get(n);
	if (r) return r;
	let i = /* @__PURE__ */ new Uint8ClampedArray(69120), a = F[e], o = Qe(t, e);
	for (let e = 0; e < 48; e++) {
		let n = (48 - e) / 48;
		for (let r = 0; r < 360; r++) {
			let s = we(Ze(t, r / 359, n, a, o)), c = (e * 360 + r) * 4;
			i[c] = Math.round(s[0] * 255), i[c + 1] = Math.round(s[1] * 255), i[c + 2] = Math.round(s[2] * 255), i[c + 3] = 255;
		}
	}
	let s = {
		width: 360,
		height: 48,
		data: i
	};
	return $e.set(n, s), s;
}
function tt(e, t) {
	let n = F[e], r = Qe(t, e);
	return (e) => we([
		ze(e),
		r,
		n
	]);
}
//#endregion
//#region src/history.ts
function nt(e, t) {
	return `${We[e]} ${ke[t].toLowerCase()}`;
}
function rt(e, t) {
	return `${e ? "Mask " : ""}Colour Equalizer ${t}`;
}
//#endregion
//#region src/field.ts
var it = [
	"Tetrahedral",
	"Trilinear",
	"Pyramid"
], at = [
	"tetrahedral",
	"trilinear",
	"pyramid"
];
//#endregion
//#region src/model.ts
function ot() {
	let e = {};
	for (let t of P) {
		e[t] = {};
		for (let n of A) e[t][n] = Ne();
	}
	return e;
}
var I = {
	curves: ot(),
	whiteLevel: 1,
	sigmaL: 50,
	sigmaRho: 1,
	sigmaTheta: .4,
	neutralProtection: .05,
	interpolation: 0
};
function st(e) {
	for (let t of P) for (let n of A) if (e.curves[t][n].some((e) => e.y !== .5)) return !0;
	return !1;
}
//#endregion
//#region src/params.ts
var ct = "colour-equaliser";
function lt(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = (t << 5) - t + e.charCodeAt(n) | 0;
	return (t >>> 0).toString(36).slice(0, 4);
}
function ut(e, t) {
	let n = e;
	for (let r = 1; t.has(lt(n)) && r < 1e3; r++) n = `${e}-${r}`;
	return n;
}
var L = ut(`${ct}.rings`, /* @__PURE__ */ new Set()), R = {
	saturation: "Saturation",
	brightness: "Brightness",
	hue: "Hue"
};
function dt(e, t, n) {
	return `${L}.${e}${R[t]}${n}`;
}
function ft(e, t) {
	return `${L}.${e}${R[t]}Count`;
}
var z = Object.fromEntries([
	"whiteLevel",
	"sigmaL",
	"sigmaRho",
	"sigmaTheta",
	"neutralProtection",
	"interpolation",
	"on"
].map((e) => [e, `${L}.${e}`]));
function pt() {
	let e = [];
	for (let t of P) for (let n of A) {
		for (let r = 0; r < 10; r++) e.push(dt(t, n, r));
		e.push(ft(t, n));
	}
	return e;
}
function mt(e) {
	let t = Pe(e), n = [];
	for (let e = 0; e < 10; e++) {
		let r = t[2 * e], i = t[2 * e + 1];
		n.push([
			r?.x ?? 0,
			r?.y ?? 0,
			i?.x ?? 0,
			i?.y ?? 0
		]);
	}
	return {
		chunks: n,
		count: t.length
	};
}
var ht = (e) => typeof e == "number" && Number.isFinite(e), gt = (e) => Array.isArray(e) && e.length === 4 && e.every(ht);
function _t(e, t) {
	let n = [];
	for (let r = 0; r < t; r++) {
		let t = e[r >> 1], i = (r & 1) * 2;
		n.push({
			x: t[i],
			y: t[i + 1]
		});
	}
	let r = Pe(n), i = [];
	for (let e of r) i.length > 0 && Math.abs(e.x - i[i.length - 1].x) < 1e-6 || i.push(e);
	return i;
}
function vt(e, t, n) {
	let r = e[ft(t, n)];
	if (!ht(r) || r < 2 || r > 20 || r !== Math.floor(r)) return null;
	let i = [];
	for (let a = 0; a < Math.ceil(r / 2); a++) {
		let r = e[dt(t, n, a)];
		if (!gt(r)) return null;
		i.push(r);
	}
	let a = _t(i, r);
	return a.length >= 2 ? a : null;
}
function B(e, t, n) {
	let r = e[t];
	return ht(r) ? r : n;
}
function V(e) {
	let t = ot(), n = {};
	for (let r of P) {
		n[r] = {};
		for (let i of A) n[r][i] = vt(e, r, i) ?? t[r][i];
	}
	let r = Math.round(B(e, z.interpolation, I.interpolation));
	return {
		curves: n,
		whiteLevel: B(e, z.whiteLevel, I.whiteLevel),
		sigmaL: B(e, z.sigmaL, I.sigmaL),
		sigmaRho: B(e, z.sigmaRho, I.sigmaRho),
		sigmaTheta: B(e, z.sigmaTheta, I.sigmaTheta),
		neutralProtection: B(e, z.neutralProtection, I.neutralProtection),
		interpolation: r < 0 ? 0 : r > 2 ? 2 : r
	};
}
function H(e) {
	let t = {};
	for (let n of P) for (let r of A) {
		let { chunks: i, count: a } = mt(e.curves[n][r]);
		i.forEach((e, i) => {
			t[dt(n, r, i)] = e;
		}), t[ft(n, r)] = a;
	}
	return t[z.whiteLevel] = e.whiteLevel, t[z.sigmaL] = e.sigmaL, t[z.sigmaRho] = e.sigmaRho, t[z.sigmaTheta] = e.sigmaTheta, t[z.neutralProtection] = e.neutralProtection, t[z.interpolation] = e.interpolation, t[z.on] = +!!st(e), t;
}
function yt() {
	return H(I);
}
function bt(e) {
	if (!pt().some((t) => t in e)) {
		let t = e[z.on];
		return t === void 0 || t === 0 ? null : { [z.on]: 0 };
	}
	let t = H(V(e));
	return e[z.on] === t[z.on] ? null : t;
}
//#endregion
//#region src/runtime.ts
var xt = null;
function St(e) {
	xt = e;
}
function U() {
	if (!xt) throw Error("[colour-equaliser] api() called before activate()");
	return xt;
}
function W(e, t, ...n) {
	return U().react.createElement(e, t, ...n);
}
//#endregion
//#region src/store.ts
var Ct = null;
function wt() {
	Ct = U().stores.create((e) => ({
		mode: null,
		view: null,
		samples: {
			input: null,
			output: null,
			view: null
		},
		cursor: null,
		picker: null,
		setMode: (t) => e({
			mode: t,
			cursor: null
		}),
		setView: (t) => e({ view: t }),
		setSamples: (t) => e({ samples: t }),
		setCursor: (t) => e({ cursor: t }),
		setPicker: (t) => e({ picker: t })
	}));
}
function G() {
	if (!Ct) throw Error("[colour-equaliser] store() called before activate()");
	return Ct;
}
//#endregion
//#region src/sample.ts
var Tt = 1e3, K = /* @__PURE__ */ new Float32Array(256);
for (let e = 0; e < 256; e++) K[e] = De(e / 255);
var q = null;
function Et(e) {
	let { width: t, height: n } = e;
	if (t < 2 || n < 2) return null;
	q ||= new OffscreenCanvas(t, n), q.width !== t && (q.width = t), q.height !== n && (q.height = n);
	let r = q.getContext("2d", { willReadFrequently: !0 });
	return r ? (r.drawImage(e, 0, 0), {
		data: r.getImageData(0, 0, t, n).data,
		width: t,
		height: n
	}) : null;
}
function Dt(e, t, n) {
	if (t < 0 || t > 1 || n < 0 || n > 1) return null;
	let { data: r, width: i, height: a } = e, o = Math.min(i - 1, Math.floor(t * i)), s = Math.min(a - 1, Math.floor(n * a)), c = 0, l = 0, u = 0, d = 0;
	for (let e = Math.max(0, s - 2); e <= Math.min(a - 1, s + 2); e++) for (let t = Math.max(0, o - 2); t <= Math.min(i - 1, o + 2); t++) {
		let n = (e * i + t) * 4;
		c += K[r[n]], l += K[r[n + 1]], u += K[r[n + 2]], d++;
	}
	return d === 0 ? null : [
		c / d,
		l / d,
		u / d
	];
}
function J(e) {
	let t = (e) => Math.round(Oe(e < 0 ? 0 : e > 1 ? 1 : e) * 255);
	return `rgb(${t(e[0])}, ${t(e[1])}, ${t(e[2])})`;
}
function Ot(e) {
	let t = (e) => Math.min(100, Math.max(0, Math.round((1 - e) * 100)));
	if (e <= .15) return "100% shadows";
	if (e < .45) {
		let n = t((e - .15) / .3);
		return `${n}% shadows, ${100 - n}% midtones`;
	}
	if (e < .75) {
		let n = t((e - .45) / .3);
		return `${n}% midtones, ${100 - n}% highlights`;
	}
	return "100% highlights";
}
function kt(e) {
	let t = e.throttleMs ?? 150, n = !1, r = !1, i = !1, a = null, o = null, s = -Infinity, c = () => {
		o !== null || n || (o = setTimeout(() => {
			o = null, u();
		}, Tt));
	}, l = () => {
		a = null;
		let t = e.develop.getState(), o = e.view.getState().view;
		if (n || !t.photoId || !o) return;
		r = !0, s = Date.now();
		let l = t.previewParams ?? t.params;
		Promise.allSettled([e.capture(l), e.capture(l, { [z.on]: 0 })]).then(([t, r]) => {
			let i = (t) => {
				if (t.status === "rejected") return null;
				let r = n ? null : e.readback(t.value);
				return t.value.close?.(), r;
			}, a = i(t), s = i(r);
			if (!n) {
				if (a && s) {
					e.publish({
						output: a,
						input: s,
						view: o.rect
					});
					return;
				}
				e.publish({
					input: null,
					output: null,
					view: null
				}), c();
			}
		}).finally(() => {
			r = !1, i && !n && (i = !1, u());
		});
	}, u = () => {
		if (!n) {
			if (r) {
				i = !0;
				return;
			}
			a === null && (a = setTimeout(l, Math.max(0, t - (Date.now() - s))));
		}
	}, d = e.develop.subscribe((t, n) => {
		if (t.photoId !== n.photoId && !t.photoId) {
			i = !1, a !== null && (clearTimeout(a), a = null), e.publish({
				input: null,
				output: null,
				view: null
			});
			return;
		}
		t.photoId && (t.histogram !== n.histogram || t.photoId !== n.photoId || t.paramBag !== n.paramBag) && u();
	}), f = e.view.subscribe((e, t) => {
		e.view !== t.view && e.view && u();
	});
	return u(), () => {
		n = !0, d(), f(), a !== null && clearTimeout(a), o !== null && clearTimeout(o), a = null, o = null;
	};
}
function At() {
	let e = U();
	return kt({
		develop: e.stores.useDevelopStore,
		view: G(),
		capture: (t, n) => e.develop.captureFrame(t, n && { paramBag: n }),
		readback: Et,
		publish: (e) => G().getState().setSamples(e)
	});
}
//#endregion
//#region src/Graph.ts
var jt = /* @__PURE__ */ new Map();
function Mt(e, t) {
	let n = `${e}/${t}`, r = jt.get(n);
	if (r) return r;
	let i = et(e, t), a = document.createElement("canvas");
	a.width = i.width, a.height = i.height;
	let o = a.getContext("2d");
	return o && o.putImageData(new ImageData(i.data, i.width, i.height), 0, 0), jt.set(n, a), a;
}
function Nt(e, t, n) {
	let r = M(e, Fe(t, N(n))), i = e === "hue" ? r / Math.PI : r - 1;
	return i < -1 ? -1 : i > 1 ? 1 : i;
}
var Pt = {
	add: "add node",
	move: "curve",
	remove: "remove node",
	flatten: "reset node"
};
function Ft(e, t, n, r, i) {
	e.lineWidth = r, e.strokeStyle = i, e.beginPath(), e.moveTo(n, t.top), e.lineTo(n, t.top + t.height), e.stroke();
}
function It(e, t, n, r) {
	if (n) {
		let r = t.x(N(n.hue));
		Ft(e, t, r, 3, "rgba(0, 0, 0, 0.75)"), Ft(e, t, r, 1.5, "rgba(255, 255, 255, 0.95)");
	}
	if (r) {
		let n = t.x(N(r.hue));
		Ft(e, t, n, 2.5, "rgba(0, 0, 0, 0.75)"), Ft(e, t, n, 1.25, J(r.outputRgb));
	}
}
function Lt(e, t, n, r, i) {
	if (!i) return;
	let a = J(i.inputRgb), o = J(i.outputRgb), s = Nt(n, r, i.hue), c = N(i.hue), l = t.x(c), u = t.y(Fe(r, c));
	if (e.save(), e.beginPath(), e.rect(t.left, t.top, t.width, t.height), e.clip(), e.lineWidth = 1.25, e.strokeStyle = "rgba(0, 0, 0, 0.4)", e.beginPath(), e.arc(l, u, 11, 0, 2 * Math.PI), e.stroke(), Math.abs(s) > 1e-4) {
		e.lineWidth = 2.25, e.strokeStyle = o, e.beginPath();
		let t = 2 * Math.PI * Math.abs(s);
		e.arc(l, u, 11, -Math.PI / 2, -Math.PI / 2 + (s > 0 ? t : -t), s < 0), e.stroke();
	}
	e.beginPath(), e.arc(l, u, 7, 0, 2 * Math.PI), e.fillStyle = o, e.fill(), e.strokeStyle = "rgba(0, 0, 0, 0.9)", e.stroke(), e.beginPath(), e.arc(l, u, 4, 0, 2 * Math.PI), e.fillStyle = a, e.fill(), e.strokeStyle = "rgba(255, 255, 255, 0.8)", e.stroke(), e.restore();
}
var Rt = 37;
function zt({ ring: e, channel: t }) {
	let { NodeCurveEditor: n } = U().components, r = U().develop.useParamScope(), i = r.maskId !== null, a = G()((e) => i ? null : e.cursor), o = G()((e) => i ? null : e.picker), s = V(r.getParams()).curves[e][t], c = (n) => {
		let i = V(r.getParams()), a = n.map((e) => ({
			x: Math.min(e.x, je),
			y: e.y
		}));
		r.setParams(H({
			...i,
			curves: {
				...i.curves,
				[e]: {
					...i.curves[e],
					[t]: a
				}
			}
		}));
	}, l = (n) => r.commit(rt(i, n), { detail: nt(e, t) });
	return W(n, {
		label: `${ke[t]} curve`,
		nodes: s,
		evaluate: (e) => Fe(s, e),
		baseline: .5,
		periodic: !0,
		minGap: Ae,
		minNodes: 2,
		maxNodes: 20,
		aspect: Ye,
		axisGradient: U().ui.gradients.sample(tt(e, t), Rt),
		paintBackground: (n, r) => {
			r.decorativeColour && n.drawImage(Mt(e, t), r.left, r.top, r.width, r.height), It(n, r, o, a);
		},
		paintOverlay: (e, n) => Lt(e, n, t, s, a),
		onChange: c,
		onCommit: (e) => l(Pt[e]),
		onReset: () => {
			c(Ne()), l("reset curve");
		}
	});
}
//#endregion
//#region src/FitTabs.ts
var Bt = .5;
function Vt({ value: e, options: t, onChange: n }) {
	let { useLayoutEffect: r, useRef: i, useState: a } = U().react, { SegmentedControl: o } = U().ui, s = i(null), c = i(null), [l, u] = a(!1);
	r(() => {
		let e = s.current, t = c.current;
		if (!e || !t) return;
		let n = () => u(t.getBoundingClientRect().width > e.getBoundingClientRect().width + Bt);
		n();
		let r = new ResizeObserver(n);
		return r.observe(e), r.observe(t), () => r.disconnect();
	}, []);
	let d = t.map(({ value: e, label: t }) => ({
		value: e,
		label: t
	})), f = l ? t.map(({ value: e, label: t, short: n }) => ({
		value: e,
		label: n,
		title: t
	})) : d;
	return W("div", {
		ref: s,
		style: {
			position: "relative",
			overflow: "hidden",
			minWidth: 0
		}
	}, W(o, {
		value: e,
		size: "sm",
		options: f,
		onChange: n
	}), W("div", {
		ref: c,
		"aria-hidden": !0,
		style: {
			position: "absolute",
			top: 0,
			left: 0,
			width: "max-content",
			visibility: "hidden",
			pointerEvents: "none"
		}
	}, W(o, {
		value: e,
		size: "sm",
		options: d,
		onChange: n
	})));
}
//#endregion
//#region src/Panel.ts
var Y = {
	ring: "ring",
	channel: "channel",
	maskOptionsOpen: "maskOptionsOpen"
}, Ht = [{
	key: "whiteLevel",
	label: "White level",
	name: "white level",
	title: "White level, in EV: the scene brightness the colour table reaches up to",
	min: -2,
	max: 8,
	step: .01
}, {
	key: "neutralProtection",
	label: "Neutrals",
	name: "neutral protection",
	title: "Neutral protection: how strongly greys and near-greys are kept out of the edit",
	min: 0,
	max: 2,
	step: .01
}], Ut = [
	{
		key: "sigmaL",
		label: "Brightness",
		name: "brightness smoothing",
		title: "Brightness smoothing, in %: how far an edit spreads to brighter and darker colours",
		min: 1,
		max: 100,
		step: 1
	},
	{
		key: "sigmaRho",
		label: "Saturation",
		name: "saturation smoothing",
		title: "Saturation smoothing: how far an edit spreads to more and less saturated colours",
		min: .01,
		max: 2,
		step: .01
	},
	{
		key: "sigmaTheta",
		label: "Hue",
		name: "hue smoothing",
		title: "Hue smoothing, in radians: how far an edit spreads to neighbouring hues",
		min: .01,
		max: 6.28,
		step: .01
	}
], Wt = (e, t) => {
	let n = Math.max(0, -Math.floor(Math.log10(t)));
	return Number((Math.round(e / t) * t).toFixed(n));
}, Gt = {
	shadows: "Shadows",
	midtones: "Mids",
	highlights: "Highs"
}, Kt = {
	saturation: "Sat",
	brightness: "Bright",
	hue: "Hue"
}, qt = 11;
function Jt() {
	let e = U().settings.get(Y.ring, "shadows");
	return P.includes(e) ? e : "shadows";
}
function Yt() {
	let e = U().settings.get(Y.channel, "saturation");
	return A.includes(e) ? e : "saturation";
}
function Xt() {
	let { useEffect: e, useState: t } = U().react, { Panel: n, Slider: r } = U().components, { Button: i, PickerButton: a, Field: o, Section: s, Select: c, Row: l, Stack: u, tokens: d } = U().ui, f = U().develop.useParamScope(), p = f.maskId !== null, m = G()((e) => e.mode), h = G()((e) => e.picker), g = U().develop.usePickDragHeld(), _ = U().develop.useCanvasToolHeld(), v = U().stores.useDevelopStore((e) => e.photoId), [y, ee] = t(Jt), [b, te] = t(Yt), [x, ne] = t(() => U().settings.get(Y.maskOptionsOpen, !1));
	e(() => p ? void 0 : () => G().getState().setMode(null), [p]), e(() => {
		p || U().develop.prewarmStages();
	}, [p, v]), e(() => {
		p || (m === "pick" && !g || m === "adjust" && !_) && G().getState().setMode(null);
	}, [
		p,
		m,
		g,
		_
	]);
	let re = V(f.getParams()), S = () => V(f.getParams()), ie = (e) => f.setParams(H(e)), ae = (e) => f.commit(rt(p, e)), oe = ({ key: e, label: t, name: n, title: i, min: a, max: o, step: s }) => W(r, {
		key: e,
		label: t,
		title: i,
		value: Wt(re[e], s),
		min: a,
		max: o,
		step: s,
		defaultValue: I[e],
		onChange: (t) => ie({
			...S(),
			[e]: t
		}),
		onCommit: () => ae(n)
	}), C = W(Vt, {
		key: "rings",
		value: y,
		options: P.map((e) => ({
			value: e,
			label: We[e],
			short: Gt[e]
		})),
		onChange: (e) => {
			ee(e), U().settings.set(Y.ring, e);
		}
	}), w = W(u, { gap: 6 }, W(u, {
		key: "general",
		gap: 2
	}, ...Ht.map(oe)), W(s, {
		key: "smoothing",
		title: "Smoothing"
	}, W("div", {
		role: "group",
		"aria-label": "Smoothing"
	}, W(u, { gap: 2 }, ...Ut.map(oe)))), W(o, {
		key: "interpolation",
		label: "Interpolation"
	}, W(c, {
		value: String(re.interpolation),
		ariaLabel: "Interpolation",
		options: at.map((e, t) => ({
			value: String(t),
			label: it[t]
		})),
		onChange: (e) => {
			ie({
				...S(),
				interpolation: Number(e)
			}), ae("interpolation");
		}
	}))), T = p ? W(s, {
		key: "options",
		title: "Options",
		collapsible: !0,
		open: x,
		onOpenChange: (e) => {
			ne(e), U().settings.set(Y.maskOptionsOpen, e);
		}
	}, w) : W(n, {
		key: "options",
		title: "Options",
		defaultOpen: !1
	}, w), E = W(Vt, {
		key: "channels",
		value: b,
		options: A.map((e) => ({
			value: e,
			label: ke[e],
			short: Kt[e]
		})),
		onChange: (e) => {
			te(e), U().settings.set(Y.channel, e);
		}
	}), se = (e) => G().getState().setMode(m === e ? null : e), ce = h ? Ot(h.brightness) : "No sample", le = W(u, {
		key: "tools",
		gap: 4
	}, W(l, { gap: 6 }, W(a, {
		active: m === "pick",
		title: "Mark a colour from the image on the graphs (Esc cancels)",
		onClick: () => se("pick")
	}), W(i, {
		size: "sm",
		active: m === "adjust",
		"aria-pressed": m === "adjust",
		title: "Adjust the active curve from the image: hover to mark its hue, scroll to shape the curve there (Shift coarse, Alt fine), right-click to add a node (Esc ends)",
		style: { whiteSpace: "nowrap" },
		onClick: () => se("adjust")
	}, W(l, {
		gap: 4,
		align: "center",
		style: { minHeight: qt }
	}, "Adjust on image"))), W("span", {
		title: ce,
		style: {
			minWidth: 0,
			fontSize: d.textXs,
			color: d.textMuted,
			overflow: "hidden",
			textOverflow: "ellipsis",
			whiteSpace: "nowrap"
		}
	}, ce));
	return W("div", { style: {
		display: "flex",
		flexDirection: "column"
	} }, W(u, {
		key: "curves",
		gap: 6,
		...p ? {} : { style: { padding: "6px 8px 8px" } }
	}, C, E, W(zt, {
		key: `${y}/${b}`,
		ring: y,
		channel: b
	}), p ? null : le), T);
}
//#endregion
//#region src/picker.ts
function Zt(e) {
	let [t, , n] = Ee(e);
	return Number.isFinite(t) ? {
		hue: Re(t),
		brightness: n < 0 ? 0 : n > 1 ? 1 : n
	} : null;
}
async function Qt(e) {
	try {
		let t = await U().develop.sampleView(e, { [z.on]: 0 }), n = t && Zt([
			De(t[0]),
			De(t[1]),
			De(t[2])
		]);
		if (!n || G().getState().mode !== "pick") return;
		G().getState().setPicker(n), G().getState().setMode(null);
	} catch (e) {
		console.warn("[colour-equaliser] pick failed:", e);
	}
}
var $t = { onPress: (e) => void Qt(e) };
function en() {
	return G().subscribe((e, t) => {
		e.mode === "pick" != (t.mode === "pick") && U().develop.setPickDrag(e.mode === "pick" ? $t : null);
	});
}
//#endregion
//#region src/Overlay.ts
var tn = 300, nn = 14;
function rn(e, t) {
	if (!t || t.w <= 0 || t.h <= 0) return null;
	let n = (e.x - t.x) / t.w, r = (e.y - t.y) / t.h;
	return n < 0 || n > 1 || r < 0 || r > 1 ? null : {
		x: n,
		y: r
	};
}
function an() {
	return {
		ring: Jt(),
		channel: Yt()
	};
}
function on(e, t, n, r) {
	return {
		...e,
		curves: {
			...e.curves,
			[t]: {
				...e.curves[t],
				[n]: r
			}
		}
	};
}
function sn(e) {
	return e.shiftKey ? "coarse" : e.altKey ? "fine" : "normal";
}
function cn(e, t) {
	let { input: n, output: r, view: i } = e, a = rn(t, i);
	if (!n || !a) return null;
	let o = Dt(n, a.x, a.y);
	if (!o) return null;
	let s = (r && Dt(r, a.x, a.y)) ?? o, c = Zt(o);
	return c && {
		hue: c.hue,
		inputRgb: o,
		outputRgb: s
	};
}
function ln() {
	let { useEffect: e, useRef: t } = U().react, n = U().stores.useDevelopStore, { rect: r, nonce: i } = U().develop.useDevelopOverlay(), a = n((e) => e.paramBag), o = G()((e) => e.mode), s = G()((e) => e.cursor), c = t(null), l = t(null), u = t(""), d = () => void n.getState().commitEdit("Colour Equalizer scroll", { detail: u.current }), f = (e) => {
		u.current = e, l.current !== null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
			l.current = null, d();
		}, tn);
	};
	if (e(() => () => {
		l.current !== null && (window.clearTimeout(l.current), l.current = null, d());
	}, []), e(() => G().getState().setView(r && {
		rect: r,
		nonce: i
	}), [r, i]), e(() => {
		let e = At();
		return () => {
			e(), G().getState().setView(null), G().getState().setSamples({
				input: null,
				output: null,
				view: null
			});
		};
	}, []), e(() => {
		let e = c.current;
		if (!e || o !== "adjust") return;
		let t = (e) => {
			if (e.ctrlKey || e.metaKey) return;
			let t = G().getState().cursor;
			if (!t || e.deltaY === 0) return;
			e.preventDefault(), e.stopPropagation();
			let { ring: r, channel: i } = an(), a = V(n.getState().paramBag), o = Ue(a.curves[r][i], i, N(t.hue), e.deltaY < 0 ? 1 : -1, sn(e));
			n.getState().setDynParams(H(on(a, r, i, o))), f(nt(r, i));
		};
		return e.addEventListener("wheel", t, { passive: !1 }), () => e.removeEventListener("wheel", t);
	}, [o]), o !== "adjust") return null;
	let p = (e) => {
		let t = c.current;
		if (!t) return;
		let n = U().develop.framePoint(t, e.clientX, e.clientY), r = cn(G().getState().samples, n);
		G().getState().setCursor(r && {
			...r,
			local: n
		});
	}, m = (e) => {
		e.preventDefault();
		let t = G().getState().cursor;
		if (!t) return;
		let { ring: r, channel: i } = an(), a = V(n.getState().paramBag), o = a.curves[r][i], s = N(t.hue), c = Ve(o, s, Fe(o, s));
		c && (n.getState().setDynParams(H(on(a, r, i, c.nodes))), n.getState().commitEdit("Colour Equalizer add node", { detail: nt(r, i) }));
	}, h = {
		position: "absolute",
		inset: 0,
		cursor: s ? "none" : U().cursors.resolve("crosshair")
	}, g = null;
	if (s) {
		let { ring: e, channel: t } = an();
		g = fn(s, Nt(t, V(a).curves[e][t], s.hue));
	}
	return W("div", {
		ref: c,
		style: h,
		onPointerMove: p,
		onContextMenu: m,
		onPointerLeave: () => G().getState().setCursor(null)
	}, g);
}
var un = {
	overlay: ln,
	zoomable: !0,
	onEscape: () => G().getState().setMode(null)
};
function dn() {
	return G().subscribe((e, t) => {
		e.mode === "adjust" != (t.mode === "adjust") && U().develop.setCanvasTool(e.mode === "adjust" ? un : null);
	});
}
function fn(e, t) {
	let n = nn, r = n * .55, i = n * 1.55, a = 26.7, o = 57.4, s = o / 2, c = J(e.outputRgb), l = J(e.inputRgb), u = 2 * Math.PI * Math.abs(t), d = -Math.PI / 2 + (t > 0 ? u : -u), f = Math.abs(t) > 1e-4 ? W("path", {
		key: "arc",
		d: `M ${s} 7 A ${i} ${i} 0 ${+(u > Math.PI)} ${+(t > 0)} ${s + i * Math.cos(d)} ${s + i * Math.sin(d)}`,
		fill: "none",
		stroke: c,
		strokeWidth: 3
	}) : null, p = (e, t, n, r, i) => W("line", {
		key: i,
		x1: s + e,
		y1: s + t,
		x2: s + n,
		y2: s + r,
		stroke: "rgba(255, 255, 255, 0.6)",
		strokeWidth: 1.25
	});
	return W("svg", {
		width: o,
		height: o,
		style: {
			position: "absolute",
			left: e.local.x - s,
			top: e.local.y - s,
			pointerEvents: "none",
			overflow: "visible"
		}
	}, W("circle", {
		key: "intensity",
		cx: s,
		cy: s,
		r: i,
		fill: "none",
		stroke: "rgba(0, 0, 0, 0.35)",
		strokeWidth: 1.5
	}), f, p(-26.7, 0, -17.5, 0, "l"), p(17.5, 0, a, 0, "r"), p(0, -26.7, 0, -17.5, "t"), p(0, 17.5, 0, a, "b"), W("circle", {
		key: "outer",
		cx: s,
		cy: s,
		r: n,
		fill: c,
		stroke: "rgba(0, 0, 0, 0.9)",
		strokeWidth: 1.25
	}), W("circle", {
		key: "inner",
		cx: s,
		cy: s,
		r,
		fill: l,
		stroke: "rgba(255, 255, 255, 0.8)",
		strokeWidth: 1.25
	}));
}
//#endregion
//#region src/glsl.ts
function pn(e) {
	let t = e.toPrecision(10);
	if (!t.includes("e")) return t.includes(".") ? t : `${t}.0`;
	let [n, r] = t.split("e");
	return `${n.includes(".") ? n : `${n}.0`}e${r}`;
}
var X = pn, mn = (e) => `vec2(${e.map(X).join(", ")})`, hn = (e) => `vec3(${e.map(X).join(", ")})`, Z = (e) => `mat3(${[
	0,
	3,
	6,
	1,
	4,
	7,
	2,
	5,
	8
].map((t) => X(e[t])).join(", ")})`, gn = X(Math.PI), Q = X(2 * Math.PI), _n = `
float ceYOfLStar(float L) {
  return pow(${X(ee)} * L / (${X(v)} - L), ${X(b)});
}
float ceSafeDiv(float d) { return d >= 0.0 ? max(${X(D)}, d) : min(-${X(D)}, d); }
float ceWrap2Pi(float h) { return h - ${Q} * floor(h / ${Q}); }
float ceWrapHuePi(float h) { return ceWrap2Pi(h + ${gn}) - ${gn}; }
float ceWrapPi(float x) { return x - ${Q} * floor((x + ${gn}) / ${Q}); }
// (J, C, H radians) -> xyY D65; black stays black rather than 0/0.
vec3 ceJchToXyY(vec3 jch) {
  float L = jch.x * ${X(O)};
  float M = L > 0.0
    ? pow(jch.y * ${X(O)} / (${X(te)} * pow(L, ${X(x)})), ${X(re)})
    : 0.0;
  vec2 p = M * vec2(cos(jch.z), sin(jch.z));
  vec2 uvs = vec2(${X(E[0])} * p.x + ${X(E[1])} * p.y,
                  ${X(E[2])} * p.x + ${X(E[3])} * p.y);
  vec2 uv = -${mn(w)} * uvs / (abs(uvs) - ${mn(C)});
  vec3 xyD = ${hn(se)} * uv.x + ${hn(ce)} * uv.y + ${hn(le)};
  return vec3(xyD.xy / ceSafeDiv(xyD.z), L > 0.0 ? ceYOfLStar(L) : 0.0);
}
vec3 ceXyYToXyz(vec3 xyY) {
  if (xyY.y == 0.0) return vec3(0.0);
  return vec3(xyY.z * xyY.x / xyY.y, xyY.z, xyY.z * (1.0 - xyY.x - xyY.y) / xyY.y);
}
// (H radians, S, B) -> XYZ D65 at the graph white.
vec3 ceHsbToXyz(vec3 hsb) {
  float C = hsb.y * hsb.z;
  return ceXyYToXyz(ceJchToXyY(vec3(hsb.z / (pow(C, ${X(S)}) + 1.0), C, hsb.x)));
}
float ceHlgOetf1(float E) {
  if (E <= 0.0) return 0.0;
  if (E <= ${X(1 / 12)}) return sqrt(3.0 * E);
  return ${X(g.a)} * log(12.0 * E - ${X(g.b)}) + ${X(g.c)};
}
vec3 ceHlgOetf(vec3 E) { return vec3(ceHlgOetf1(E.x), ceHlgOetf1(E.y), ceHlgOetf1(E.z)); }
float ceHlgEotf1(float e) {
  if (e <= 0.0) return 0.0;
  if (e <= 0.5) return e * e / 3.0;
  return (exp((e - ${X(g.c)}) / ${X(g.a)}) + ${X(g.b)}) / 12.0;
}
vec3 ceHlgEotf(vec3 e) { return vec3(ceHlgEotf1(e.x), ceHlgEotf1(e.y), ceHlgEotf1(e.z)); }
// XYZ D65 -> the table's code values: CAT16 to D50, the profile's matrix, HLG.
vec3 ceXyzToLutRgb(vec3 xyz) {
  const mat3 cat16 = ${Z(a)};
  const mat3 toRec2020 = ${Z(p)};
  return ceHlgOetf(toRec2020 * (cat16 * xyz));
}
vec3 ceHsbToLutRgb(vec3 hsb) { return ceXyzToLutRgb(ceHsbToXyz(hsb)); }
// The grey-cylindrical frame: (L along the diagonal, rho, theta).
vec3 ceGrayCyl(vec3 rgb) {
  float L = (rgb.r + rgb.g + rgb.b) * ${X(.5773502691896258)};
  float u = (rgb.r - rgb.g) * ${X(.7071067811865475)};
  float v = (rgb.r + rgb.g) * ${X(.408248290463863)} + rgb.b * ${X(-.816496580927726)};
  return vec3(L, sqrt(u * u + v * v), atan(v, u));
}
vec3 ceGrayToRgb(float L, float u, float v) {
  float grey = L * ${X(.5773502691896258)};
  float du = u * ${X(.7071067811865475)};
  float dv = v * ${X(.408248290463863)};
  return vec3(grey + du + dv, grey - du + dv, grey + v * ${X(-.816496580927726)});
}
float ceShellDistance(vec3 axis, vec3 dir) {
  float distance = 1.0e30;
  for (int c = 0; c < 3; c++) {
    if (abs(dir[c]) < 1e-6) continue;
    float bound = dir[c] > 0.0 ? 1.0 : 0.0;
    float candidate = (bound - axis[c]) / dir[c];
    if (candidate > 0.0 && candidate < distance) distance = candidate;
  }
  return distance >= 1.0e30 ? 0.0 : distance;
}
// Keep a colour inside the unit cube along the ray from a grey on the diagonal.
vec3 ceShell(vec3 axis, vec3 rgb) {
  vec3 v = rgb - axis;
  if (length(v) < 1e-6) return rgb;
  float s = ceShellDistance(axis, v);
  if (s < 1.0) rgb = axis + s * v;
  return clamp(rgb, 0.0, 1.0);
}
float ceWendland(float d) {
  if (d >= 1.0) return 0.0;
  float t = 1.0 - d;
  return t * t * t * t * (4.0 * d + 1.0);
}
`, vn = (e, t) => `float ${e}(int ring) { return ring == 0 ? ${X(t[0])} : (ring == 1 ? ${X(t[1])} : ${X(t[2])}); }`, yn = `
${vn("ceRingBrightness", P.map((e) => F[e]))}
${vn("ceRefSat", P.map((e) => qe[e]))}
${vn("ceAxisRgb", P.map((e) => Je(F[e])))}
float ceCurveXToHue(float x) { return ceWrapHuePi((360.0 * x + ${X(20)}) * ${gn} / 180.0); }
// Channel 2 (hue) reads a shift in radians; 0 and 1 (saturation, brightness) a gain in [0, 2].
float ceChannelValue(int channel, float y) {
  return channel == 2 ? (y - 0.5) * ${Q} : clamp(y * 2.0, 0.0, 2.0);
}
`, bn = P.flatMap((e) => A.map((t) => `${e}${R[t]}`)), xn = (e) => `vec4[10](${Array.from({ length: 10 }, (t, n) => `${e}${n}`).join(", ")})`, Sn = bn.map((e, t) => `${t === 0 ? "if" : "else if"} (curve == ${t}) { n = ${xn(e)}; count = ${e}Count; }`).join("\n  "), Cn = `
// Node k of a curve packed two per vec4.
vec2 ceNode(vec4 n[10], int k) {
  vec4 c = n[k / 2];
  return (k - 2 * (k / 2)) == 0 ? c.xy : c.zw;
}
// Ansel's periodic monotone Hermite spline (period 1) over sorted nodes.
float ceHermite(vec4 n[10], int count, float x) {
  float px[20];
  float py[20];
  float D[20];
  float dy[20];
  for (int k = 0; k < 20; k++) {
    if (k >= count) break;
    vec2 p = ceNode(n, k);
    px[k] = p.x;
    py[k] = p.y;
  }
  for (int k = 0; k < 20; k++) {
    if (k >= count - 1) break;
    D[k] = (py[k + 1] - py[k]) / (px[k + 1] - px[k]);
  }
  D[count - 1] = (py[0] - py[count - 1]) / (px[0] - px[count - 1] + 1.0);
  dy[0] = D[count - 1] * D[0] <= 0.0 ? 0.0 : (D[count - 1] + D[0]) * 0.5;
  for (int k = 1; k < 20; k++) {
    if (k >= count) break;
    dy[k] = D[k - 1] * D[k] <= 0.0 ? 0.0 : (D[k - 1] + D[k]) * 0.5;
  }
  for (int k = 0; k < 20; k++) {
    if (k >= count) break;
    int k1 = k + 1 < count ? k + 1 : 0;
    if (abs(D[k]) < ${X(ue)}) {
      dy[k] = 0.0;
      dy[k1] = 0.0;
    } else {
      float a = dy[k] / D[k];
      float b = dy[k1] / D[k];
      float tau = a * a + b * b;
      if (tau > 9.0) {
        dy[k] = 3.0 * a * D[k] / sqrt(tau);
        dy[k1] = 3.0 * b * D[k] / sqrt(tau);
      }
    }
  }
  float t = x - floor(x);
  if (t < px[0]) t += 1.0;
  int n0 = count - 1;
  for (int k = 0; k < 20; k++) {
    if (k >= count) break;
    if (px[k] > t) { n0 = k - 1; break; }
  }
  int n1 = n0 + 1 < count ? n0 + 1 : 0;
  float h = n1 > n0 ? px[n1] - px[n0] : px[n1] - (px[n0] - 1.0);
  float u = (t - px[n0]) / h;
  float u2 = u * u;
  float u3 = u2 * u;
  float h10 = u3 - 2.0 * u2 + u;
  float h01 = -2.0 * u3 + 3.0 * u2;
  float h11 = u3 - u2;
  return py[n0] + (py[n1] - py[n0]) * h01 + h * (dy[n0] * h10 + dy[n1] * h11);
}
// Curve ring * 3 + channel (rings shadows, midtones, highlights; channels
// saturation, brightness, hue) sampled at x; 0.5 below two nodes.
float ceSample(int curve, float x) {
  vec4 n[10];
  int count = 0;
  ${Sn}
  return count < 2 ? 0.5 : ceHermite(n, count, x);
}
`, wn = `
// The largest level <= 64 whose cube fits the target's texels, never below 2.
highp int ceLutLevel(highp int texels) {
  highp int l = min(64, int(floor(pow(float(texels), 1.0 / 3.0))) + 1);
  for (int k = 0; k < 3; k++) {
    if (l * l * l > texels) l--;
  }
  return max(2, l);
}
vec3 ceTexel(sampler2D lut, highp int w, highp int i) { return texelFetch(lut, ivec2(i - w * (i / w), i / w), 0).rgb; }
bool ceMarked(sampler2D lut, highp int w, highp int level) {
  return all(equal(ceTexel(lut, w, level * level * level), vec3(${X(-1)}, ${X(.5)}, ${X(-1)})));
}
// lut3d.c over the displacement table: n in [0, 1]^3, the eight corners read
// once, then tetrahedral (mode 0), trilinear (1) or pyramid (2).
vec3 ceInterp(sampler2D lut, highp int w, highp int level, vec3 n, int mode) {
  vec3 scaled = n * float(level - 1);
  highp ivec3 idx = clamp(ivec3(scaled), ivec3(0), ivec3(level - 2));
  vec3 f = scaled - vec3(idx);
  highp int level2 = level * level;
  highp int color = idx.x + idx.y * level + idx.z * level2;
  vec3 c000 = ceTexel(lut, w, color);
  vec3 c100 = ceTexel(lut, w, color + 1);
  vec3 c010 = ceTexel(lut, w, color + level);
  vec3 c110 = ceTexel(lut, w, color + level + 1);
  vec3 c001 = ceTexel(lut, w, color + level2);
  vec3 c101 = ceTexel(lut, w, color + level2 + 1);
  vec3 c011 = ceTexel(lut, w, color + level + level2);
  vec3 c111 = ceTexel(lut, w, color + level + level2 + 1);
  float r = f.x;
  float g = f.y;
  float b = f.z;
  if (mode == 1) {
    vec3 x00 = mix(c000, c100, r);
    vec3 x10 = mix(c010, c110, r);
    vec3 x01 = mix(c001, c101, r);
    vec3 x11 = mix(c011, c111, r);
    return mix(mix(x00, x10, g), mix(x01, x11, g), b);
  }
  if (mode == 2) {
    if (g > r && b > r) return c000 + (c111 - c011) * r + (c010 - c000) * g + (c001 - c000) * b + (c011 - c001 - c010 + c000) * g * b;
    if (r > g && b > g) return c000 + (c100 - c000) * r + (c111 - c101) * g + (c001 - c000) * b + (c101 - c001 - c100 + c000) * r * b;
    return c000 + (c100 - c000) * r + (c010 - c000) * g + (c111 - c110) * b + (c110 - c100 - c010 + c000) * r * g;
  }
  if (r > g) {
    if (g > b) return (1.0 - r) * c000 + (r - g) * c100 + (g - b) * c110 + b * c111;
    if (r > b) return (1.0 - r) * c000 + (r - b) * c100 + (b - g) * c101 + g * c111;
    return (1.0 - b) * c000 + (b - r) * c001 + (r - g) * c101 + g * c111;
  }
  if (b > g) return (1.0 - b) * c000 + (b - g) * c001 + (g - r) * c011 + r * c111;
  if (b > r) return (1.0 - g) * c000 + (g - b) * c010 + (b - r) * c011 + r * c111;
  return (1.0 - g) * c000 + (g - r) * c010 + (r - b) * c110 + b * c111;
}
`, Tn = `
{
  highp int w = int(1.0 / uTexel.x + 0.5);
  highp ivec2 px = ivec2(vUv / uTexel);
  highp int i = px.y * w + px.x;
  if (i >= 384) {
    c = vec3(0.0);
  } else {
    int a = i / 2;
    int ring = a / 64;
    int hs = a - ring * 64;
    float x = float(hs) / ${X(64)};
    float hue = ceCurveXToHue(x);
    float shift = ceChannelValue(2, ceSample(ring * 3 + 2, x));
    float sat = ceChannelValue(0, ceSample(ring * 3 + 0, x));
    float bri = ceChannelValue(1, ceSample(ring * 3 + 1, x));
    float S = ceRefSat(ring);
    float B = ceRingBrightness(ring);
    vec3 axis = vec3(ceAxisRgb(ring));
    vec3 before = ceShell(axis, ceHsbToLutRgb(vec3(hue, S, B)));
    vec3 after = ceShell(axis, ceHsbToLutRgb(vec3(ceWrapHuePi(hue + shift), clamp(S * sat, 0.0, 1.0), clamp(B * bri, 0.0, 1.0))));
    vec3 p = ceGrayCyl(before);
    vec3 q = ceGrayCyl(after);
    float projected = p.y > 1e-6 ? q.y / p.y : 1.0;
    float scale = sat <= 1.0 ? sat : min(sat, projected);
    c = (i - 2 * a) == 0 ? p : vec3(q.x - p.x, scale, ceWrapPi(shift));
  }
}
`, En = `
{
  highp int w = int(1.0 / uTexel.x + 0.5);
  highp int hgt = int(1.0 / uTexel.y + 0.5);
  highp int level = ceLutLevel(w * hgt);
  highp int n3 = level * level * level;
  highp ivec2 px = ivec2(vUv / uTexel);
  highp int i = px.y * w + px.x;
  if (i == n3) {
    c = vec3(${X(-1)}, ${X(.5)}, ${X(-1)});
  } else if (i > n3) {
    c = vec3(0.0);
  } else {
    highp int r = i - level * (i / level);
    highp int g = (i / level) - level * (i / (level * level));
    highp int b = i / (level * level);
    vec3 x = vec3(r, g, b) / float(level - 1);
    vec3 cyl = ceGrayCyl(x);
    vec3 d = vec3(0.0);
    if (cyl.y > 1e-6) {
      float sigmaRhoSafe = max(sigmaRho, 1e-6);
      float invL = 1.0 / max(sigmaL * 0.01, 1e-6);
      float invR = 1.0 / sigmaRhoSafe;
      float invT = 1.0 / max(sigmaTheta, 1e-6);
      float rho0 = max(neutralProtection, 0.0) * sigmaRhoSafe;
      float sw = 0.0;
      float sdL = 0.0;
      float ssc = 0.0;
      float sdt = 0.0;
      for (int a = 0; a < 192; a++) {
        int t0 = 2 * a;
        vec3 anc = readPrev((vec2(t0 - w * (t0 / w), t0 / w) + 0.5) * uTexel);
        float dL = (cyl.x - anc.x) * invL;
        float dr = (cyl.y - anc.y) * invR;
        float dh = ceWrapPi(cyl.z - anc.z) * invT;
        float d2 = dL * dL + dr * dr + dh * dh;
        if (d2 >= 1.0) continue;
        int t1 = t0 + 1;
        vec3 del = readPrev((vec2(t1 - w * (t1 / w), t1 / w) + 0.5) * uTexel);
        float wgt = ceWendland(sqrt(d2));
        sw += wgt;
        sdL += wgt * del.x;
        ssc += wgt * del.y;
        sdt += wgt * del.z;
      }
      for (int s = 0; s < 64; s++) {
        float dL = (cyl.x - float(s) / ${X(63)} * ${X(Math.sqrt(3))}) * invL;
        float dr = cyl.y * invR;
        float dh = ceWrapPi(cyl.z) * invT;
        float d2 = dL * dL + dr * dr + dh * dh;
        if (d2 >= 1.0) continue;
        float wgt = ceWendland(sqrt(d2)) / ${X(64)};
        sw += wgt;
        ssc += wgt;
      }
      if (sw > ${X(D)}) {
        float tdL = sdL / sw;
        float sc = ssc / sw;
        float tdt = sdt / sw;
        if (!(abs(tdL) <= 1e-6 && abs(sc - 1.0) <= 1e-6 && abs(tdt) <= 1e-6)) {
          float t = rho0 > 0.0 ? clamp(cyl.y / rho0, 0.0, 1.0) : 1.0;
          float alpha = t * t * (3.0 - 2.0 * t);
          float L = cyl.x + alpha * tdL;
          float rho = cyl.y * max(1.0 + alpha * (sc - 1.0), 0.0);
          float th = cyl.z + alpha * tdt;
          vec3 target = ceShell(vec3(L * ${X(.5773502691896258)}), ceGrayToRgb(L, rho * cos(th), rho * sin(th)));
          d = target - x;
        }
      }
    }
    c = clamp(x + d, 0.0, 1.0) - x;
  }
}
`;
function Dn(e) {
	return `
{
  if (on > 0.5) {
    highp ivec2 sz = textureSize(${e}, 0);
    highp int level = ceLutLevel(sz.x * sz.y);
    if (ceMarked(${e}, sz.x, level)) {
      const mat3 toRec2020 = ${Z(m)};
      const mat3 toSrgb = ${Z(h)};
      float white = exp2(whiteLevel);
#if SL_PROCESS_VERSION >= 2
      vec3 E = toRec2020 * (lin / white);
      vec3 e = ceHlgOetf(E);
      vec3 n = clamp(e, 0.0, 1.0);
      lin = white * (toSrgb * (ceHlgEotf(n + ceInterp(${e}, sz.x, level, n, interpolation) + (e - n)) + min(E, 0.0)));
#else
      vec3 e = ceHlgOetf(toRec2020 * (lin / white));
      vec3 n = clamp(e, 0.0, 1.0);
      lin = white * (toSrgb * ceHlgEotf(n + ceInterp(${e}, sz.x, level, n, interpolation) + (e - n)));
#endif
    }
  }
}
`;
}
function On(e) {
	return `u_${lt(e)}_stageResult`;
}
function kn() {
	let e = [], { chunks: t } = mt(Ne());
	for (let n of P) for (let r of A) {
		let i = `${n}${R[r]}`;
		for (let n = 0; n < 10; n++) e.push({
			key: `${i}${n}`,
			glslType: "vec4",
			default: [...t[n]]
		});
		e.push({
			key: `${i}Count`,
			glslType: "int",
			default: 8
		});
	}
	return e;
}
function An() {
	return {
		glsl: Tn,
		helpers: `precision highp int;
${_n}
${yn}
${Cn}`,
		iterations: 1,
		uniforms: kn()
	};
}
var $ = I;
function jn() {
	return {
		glsl: En,
		helpers: `${_n}\n${wn}`,
		iterations: 1,
		uniforms: [
			{
				key: "sigmaL",
				glslType: "float",
				default: $.sigmaL,
				range: {
					min: 1,
					max: 100,
					step: 1
				},
				label: "brightness smoothing"
			},
			{
				key: "sigmaRho",
				glslType: "float",
				default: $.sigmaRho,
				range: {
					min: .01,
					max: 2,
					step: .01
				},
				label: "saturation smoothing"
			},
			{
				key: "sigmaTheta",
				glslType: "float",
				default: $.sigmaTheta,
				range: {
					min: .01,
					max: 6.28318531,
					step: .01
				},
				label: "hue smoothing"
			},
			{
				key: "neutralProtection",
				glslType: "float",
				default: $.neutralProtection,
				range: {
					min: 0,
					max: 2,
					step: .01
				},
				label: "neutral protection"
			}
		]
	};
}
function Mn() {
	return {
		id: L,
		name: "Colour Equalizer",
		phase: "scene-linear",
		priority: 85,
		glsl: Dn(On(L)),
		helpers: `${_n}\n${wn}`,
		uniforms: [
			{
				key: "whiteLevel",
				glslType: "float",
				default: $.whiteLevel,
				range: {
					min: -2,
					max: 8,
					step: .01
				},
				label: "white level"
			},
			{
				key: "interpolation",
				glslType: "int",
				default: $.interpolation,
				range: {
					min: 0,
					max: 2,
					step: 1
				},
				label: "interpolation",
				display: { options: [...it] }
			},
			{
				key: "on",
				glslType: "float",
				default: 0,
				computed: !0
			}
		],
		passes: [An(), jn()],
		presetScope: "global",
		dataKeys: [...pt(), ...(jn().uniforms ?? []).map((e) => e.key)],
		mask: { maskable: !0 },
		dormantWhen: { on: 0 },
		computeUniforms: ({ paramBag: e }) => ({ on: H(V(e))[z.on] })
	};
}
function Nn() {
	return [Mn()];
}
//#endregion
//#region src/index.ts
var Pn = `${ct}.panel`, Fn = null, In = [];
function Ln() {
	let e = U().stores.useDevelopStore.getState();
	e.setDynParams(yt()), e.commitEdit("Colour Equalizer reset", { detail: "All settings" });
}
function Rn(e) {
	St(e), wt();
	for (let t of Nn()) e.registerProcessingStage(t);
	e.registerPanel({
		id: Pn,
		title: "Colour Equalizer",
		component: Xt,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 7,
			width: 268
		},
		modules: ["develop"],
		onReset: Ln,
		mask: {
			component: Xt,
			owns: [...pt(), ...Object.values(z)]
		}
	}), In = [en(), dn()], Fn = e.stores.useDevelopStore.subscribe((e, t) => {
		if (e.photoId !== t.photoId && G().getState().setPicker(null), e.paramBag === t.paramBag) return;
		let n = bt(e.paramBag);
		n && e.setDynParams(n);
	});
}
function zn() {
	Fn?.(), Fn = null;
	try {
		G().getState().setMode(null);
		for (let e of In) e();
		In = [];
		let e = U();
		for (let t of Nn()) e.unregisterProcessingStage(t.id);
	} catch {}
}
//#endregion
export { Rn as activate, zn as deactivate };

//# sourceMappingURL=index.js.map