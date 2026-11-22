"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function hsy_to_rgb(hsy) {
    var h0 = (hsy.h / 360 % 1 + 1) % 1;
    var s0 = hsy.s / 100;
    function substitute(lin_params, x) {
        return lin_params[0] * x + lin_params[1];
    }
    function solve(lin_params, z) {
        if (lin_params[0] == 0) {
            return null;
        }
        return (z - lin_params[1]) / lin_params[0];
    }
    function scale(lin_params, mul) {
        return [lin_params[0] * mul, lin_params[1] * mul];
    }
    function single_comp_params(p, q, t) {
        function unscaled_inner() {
            if (t < 0)
                t++;
            if (t > 1)
                t--;
            if (t < 1 / 6)
                return [p[0] + (q[0] - p[0]) * 6 * t, p[1] + (q[1] - p[1]) * 6 * t];
            if (t < 1 / 2)
                return q;
            if (t < 2 / 3)
                return [p[0] + (q[0] - p[0]) * (2 / 3 - t) * 6, p[1] + (q[1] - p[1]) * (2 / 3 - t) * 6];
            return p;
        }
        return scale(unscaled_inner(), 255);
    }
    function p_params(q) {
        return [2 - q[0], -q[1]];
    }
    function y_params(r, g, b) {
        var r_mul = 0.299;
        var g_mul = 0.587;
        var b_mul = 0.114;
        return [
            r[0] * r_mul + g[0] * g_mul + b[0] * b_mul,
            r[1] * r_mul + g[1] * g_mul + b[1] * b_mul,
        ];
    }
    var q0 = [1 + s0, 0]; // q(l), assuming l <= 0.5
    var q1 = [1 - s0, s0]; // q(l), assuming l >= 0.5
    var p0 = p_params(q0); // p(l), assuming l <= 0.5
    var p1 = p_params(q1); // p(l), assuming l >= 0.5
    var r0 = single_comp_params(p0, q0, h0 + 1 / 3); // r(l), assuming l <= 0.5
    var g0 = single_comp_params(p0, q0, h0); // g(l), assuming l <= 0.5
    var b0 = single_comp_params(p0, q0, h0 - 1 / 3); // b(l), assuming l <= 0.5
    var r1 = single_comp_params(p1, q1, h0 + 1 / 3); // r(l), assuming l >= 0.5
    var g1 = single_comp_params(p1, q1, h0); // g(l), assuming l >= 0.5
    var b1 = single_comp_params(p1, q1, h0 - 1 / 3); // b(l), assuming l >= 0.5
    var y0 = y_params(r0, g0, b0); // y(l), assuming l <= 0.5
    var y1 = y_params(r1, g1, b1); // y(l), assuming l >= 0.5
    var l0 = solve(y0, hsy.y);
    var l1 = solve(y1, hsy.y);
    // console.log("q:", q0, q1);
    // console.log("p:", p0, p1);
    // console.log("r:", r0, r1);
    // console.log("g:", g0, g1);
    // console.log("b:", b0, b1);
    // console.log("y:", y0, y1);
    // console.log("l:", l0, l1);
    var l0_valid = l0 !== null && (0 <= l0 && l0 <= 0.5);
    var l1_valid = l1 !== null && (0.5 <= l1 && l1 <= 1);
    if (l0_valid) {
        if (l1_valid) {
            throw new Error("Two colors match constraint");
        }
        else {
            return { r: substitute(r0, l0), g: substitute(g0, l0), b: substitute(b0, l0) };
        }
    }
    else {
        if (l1_valid) {
            return { r: substitute(r1, l1), g: substitute(g1, l1), b: substitute(b1, l1) };
        }
        else {
            throw new Error("No colors match constraint");
        }
    }
}
function rgb_to_comp(rgb) {
    return Math.round(rgb.r).toString(16).padStart(2, "0") + Math.round(rgb.g).toString(16).padStart(2, "0") + Math.round(rgb.b).toString(16).padStart(2, "0");
}
function hsy_to_comp(hsy) {
    return rgb_to_comp(hsy_to_rgb(hsy));
}
