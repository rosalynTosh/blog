export type RGBColor = { r: number, g: number, b: number }; // 0 <= r,g,b <= 255
export type HSYColor = { h: number, s: number, y: number }; // -Infinity < h < Infinity; 0 <= s <= 100; 0 <= y <= 255

function hsy_to_rgb(hsy: HSYColor): RGBColor {
    const h0 = (hsy.h / 360 % 1 + 1) % 1;
    const s0 = hsy.s / 100;

    type LinearParams = [number, number]; // [m, b]; z(x) = mx + b

    function substitute(lin_params: LinearParams, x: number): number {
        return lin_params[0] * x + lin_params[1];
    }

    function solve(lin_params: LinearParams, z: number): number | null {
        if (lin_params[0] == 0) {
            return null;
        }

        return (z - lin_params[1]) / lin_params[0];
    }

    function scale(lin_params: LinearParams, mul: number): LinearParams {
        return [lin_params[0] * mul, lin_params[1] * mul];
    }

    function single_comp_params(p: LinearParams, q: LinearParams, t: number): LinearParams {
        function unscaled_inner(): LinearParams {
            if (t < 0) t++;
            if (t > 1) t--;

            if (t < 1 / 6) return [p[0] + (q[0] - p[0]) * 6 * t, p[1] + (q[1] - p[1]) * 6 * t];
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return [p[0] + (q[0] - p[0]) * (2 / 3 - t) * 6, p[1] + (q[1] - p[1]) * (2 / 3 - t) * 6];
            return p;
        }

        return scale(unscaled_inner(), 255);
    }

    function p_params(q: LinearParams): LinearParams {
        return [2 - q[0], -q[1]];
    }

    function y_params(r: LinearParams, g: LinearParams, b: LinearParams): LinearParams {
        const r_mul = 0.299;
        const g_mul = 0.587;
        const b_mul = 0.114;

        return [
            r[0] * r_mul + g[0] * g_mul + b[0] * b_mul,
            r[1] * r_mul + g[1] * g_mul + b[1] * b_mul,
        ];
    }

    const q0: LinearParams = [1 + s0, 0]; // q(l), assuming l <= 0.5
    const q1: LinearParams = [1 - s0, s0]; // q(l), assuming l >= 0.5

    const p0: LinearParams = p_params(q0); // p(l), assuming l <= 0.5
    const p1: LinearParams = p_params(q1); // p(l), assuming l >= 0.5

    const r0: LinearParams = single_comp_params(p0, q0, h0 + 1 / 3); // r(l), assuming l <= 0.5
    const g0: LinearParams = single_comp_params(p0, q0, h0        ); // g(l), assuming l <= 0.5
    const b0: LinearParams = single_comp_params(p0, q0, h0 - 1 / 3); // b(l), assuming l <= 0.5

    const r1: LinearParams = single_comp_params(p1, q1, h0 + 1 / 3); // r(l), assuming l >= 0.5
    const g1: LinearParams = single_comp_params(p1, q1, h0        ); // g(l), assuming l >= 0.5
    const b1: LinearParams = single_comp_params(p1, q1, h0 - 1 / 3); // b(l), assuming l >= 0.5

    const y0: LinearParams = y_params(r0, g0, b0); // y(l), assuming l <= 0.5
    const y1: LinearParams = y_params(r1, g1, b1); // y(l), assuming l >= 0.5

    const l0: number | null = solve(y0, hsy.y);
    const l1: number | null = solve(y1, hsy.y);

    // console.log("q:", q0, q1);
    // console.log("p:", p0, p1);
    // console.log("r:", r0, r1);
    // console.log("g:", g0, g1);
    // console.log("b:", b0, b1);
    // console.log("y:", y0, y1);
    // console.log("l:", l0, l1);

    const l0_valid = l0 !== null && (0 <= l0 && l0 <= 0.5);
    const l1_valid = l1 !== null && (0.5 <= l1 && l1 <= 1);

    if (l0_valid) {
        if (l1_valid) {
            throw new Error("Two colors match constraint");
        } else {
            return { r: substitute(r0, l0), g: substitute(g0, l0), b: substitute(b0, l0) };
        }
    } else {
        if (l1_valid) {
            return { r: substitute(r1, l1), g: substitute(g1, l1), b: substitute(b1, l1) };
        } else {
            throw new Error("No colors match constraint");
        }
    }
}

function rgb_to_comp(rgb: RGBColor): string {
    return Math.round(rgb.r).toString(16).padStart(2, "0") + Math.round(rgb.g).toString(16).padStart(2, "0") + Math.round(rgb.b).toString(16).padStart(2, "0");
}

function hsy_to_comp(hsy: HSYColor): string {
    return rgb_to_comp(hsy_to_rgb(hsy));
}