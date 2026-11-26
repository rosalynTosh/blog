declare type HSYColor = { h: number, s: number, y: number }; // -Infinity < h < Infinity; 0 <= s <= 100; 0 <= y <= 255

declare function hsy_to_comp(hsy: HSYColor): string;

function get_canvas_by_id(id: string): HTMLCanvasElement {
    const elem = document.getElementById(id);

    if (elem === null) {
        throw new Error("No node with ID " + JSON.stringify(id));
    } else if (elem.tagName != "CANVAS") {
        throw new Error("Node with ID " + JSON.stringify(id) + " has tagName " + JSON.stringify(elem.tagName) + ", should be \"CANVAS\"");
    }

    return elem as HTMLCanvasElement;
}

type BadgeCallbackFn = (ctx: CanvasRenderingContext2D, size: number) => undefined;
const BADGE_SIZE = 160;

function draw_role_badge(canvas_id: string, callback_fn: BadgeCallbackFn) {
    const canvas = get_canvas_by_id(canvas_id);

    canvas.width = BADGE_SIZE;
    canvas.height = BADGE_SIZE;

    const ctx = canvas.getContext("2d");

    if (ctx === null) {
        throw new Error("Failed to acquire 2d rendering context for canvas with ID " + JSON.stringify(canvas_id));
    }

    callback_fn(ctx, BADGE_SIZE);
}

const INSET_UNSCALED = 1 / 8;
const BORDER_UNSCALED = 1 / 12;

function fill_outer_bounds(ctx: CanvasRenderingContext2D, size: number) {
    const inset_size = size * INSET_UNSCALED;

    ctx.beginPath();
    ctx.moveTo(inset_size, 0);
    ctx.lineTo(size - inset_size, 0);
    // ctx.lineTo(size - inset_size, inset_size);
    ctx.lineTo(size, inset_size);
    ctx.lineTo(size, size - inset_size);
    // ctx.lineTo(size - inset_size, size - inset_size);
    ctx.lineTo(size - inset_size, size);
    ctx.lineTo(inset_size, size);
    // ctx.lineTo(inset_size, size - inset_size);
    ctx.lineTo(0, size - inset_size);
    ctx.lineTo(0, inset_size);
    // ctx.lineTo(inset_size, inset_size);
    ctx.closePath();
    ctx.fill();
}

function fill_inner_bounds(ctx: CanvasRenderingContext2D, size: number) {
    const border_size = size * BORDER_UNSCALED;
    // const inset_border_size = size * INSET_UNSCALED + border_size;
    const inset_border_size = (size * INSET_UNSCALED) * Math.SQRT1_2 + border_size;

    ctx.beginPath();
    ctx.moveTo(inset_border_size, border_size);
    ctx.lineTo(size - inset_border_size, border_size);
    // ctx.lineTo(size - inset_border_size, inset_border_size);
    ctx.lineTo(size - border_size, inset_border_size);
    ctx.lineTo(size - border_size, size - inset_border_size);
    // ctx.lineTo(size - inset_border_size, size - inset_border_size);
    ctx.lineTo(size - inset_border_size, size - border_size);
    ctx.lineTo(inset_border_size, size - border_size);
    // ctx.lineTo(inset_border_size, size - inset_border_size);
    ctx.lineTo(border_size, size - inset_border_size);
    ctx.lineTo(border_size, inset_border_size);
    // ctx.lineTo(inset_border_size, inset_border_size);
    ctx.closePath();
    ctx.fill();
}

function fill_badge(ctx: CanvasRenderingContext2D, size: number, outer_color_stops: [number, string][], inner_color_stops: [number, string][]) {
    const outer_gradient = ctx.createLinearGradient(0, 0, 0, size);
    for (let i = 0; i < outer_color_stops.length; i++) {
        outer_gradient.addColorStop(...outer_color_stops[i]);
    }
    ctx.fillStyle = outer_gradient;
    fill_outer_bounds(ctx, size);

    const inner_gradient = ctx.createLinearGradient(0, 0, 0, size);
    for (let i = 0; i < inner_color_stops.length; i++) {
        inner_gradient.addColorStop(...inner_color_stops[i]);
    }
    ctx.fillStyle = inner_gradient;
    fill_inner_bounds(ctx, size);
}

function badge_fill_colors(h: number, s: number, ym: number): [[number, string][], [number, string][]] { // 0 < ym < 4
    return [
        [[0, "#" + hsy_to_comp({ h, s, y: 18.75 * ym })], [1, "#" + hsy_to_comp({ h, s, y: 31.25 * ym })]],
        [[0, "#" + hsy_to_comp({ h, s, y: 37.5 * ym })], [1, "#" + hsy_to_comp({ h, s, y: 62.5 * ym })]],
    ];
}

function rainbow_fill_colors(): [[number, string][], [number, string][]] {
    const BASE_YM = 1.75 / 1.25;

    type HSYmColor = { h: number, s: number, ym: number };

    const red: HSYmColor = { h: 355, s: 75, ym: 1.25 };
    const orn: HSYmColor = { h: 35, s: 87.5, ym: 2 };
    const ylw: HSYmColor = { h: 60, s: 87.5, ym: 2.25 };
    const grn: HSYmColor = { h: 120, s: 87.5, ym: 1.5 };
    const blu: HSYmColor = { h: 215, s: 87.5, ym: 1.25 };
    const pur: HSYmColor = { h: 270, s: 87.5, ym: 1.25 };
    // const mag: HSYmColor = { h: 330, s: 81.25, ym: 1.25 };

    const stop_colors = [red, orn, ylw, grn, blu, pur];

    function i_to_stop_pos(i: number): number {
        const inner_size = 1 - BORDER_UNSCALED * 2;
        const inner_step = inner_size / stop_colors.length;
        return BORDER_UNSCALED + (i + 0.5) * inner_step;
    }

    const stops: [number, HSYmColor][] = [
        [0, stop_colors[0]],
        ...stop_colors.map((s, i): [number, HSYmColor] => [i_to_stop_pos(i), s]),
        [1, stop_colors[stop_colors.length - 1]],
    ];

    function compile_stops(ym0: number, ym1: number): [number, string][] {
        function compile_stop([unscaled_stop_pos, hsym_color]: [number, HSYmColor]): [number, string] {
            const stop_pos = unscaled_stop_pos / stops[stops.length - 1][0];
            const hsy_color = {
                h: hsym_color.h,
                s: hsym_color.s,
                y: ((ym0 * (1 - stop_pos)) + (ym1 * stop_pos)) * BASE_YM * hsym_color.ym
            };
            const comp_color = "#" + hsy_to_comp(hsy_color);

            return [stop_pos, comp_color];
        }

        return stops.map(compile_stop);
    }

    return [
        compile_stops(18.75, 31.25),
        compile_stops(37.5, 62.5),
    ];
}

function set_icon_fill_style_and_scale(ctx: CanvasRenderingContext2D, size: number, scale: number) {
    const gradient = ctx.createLinearGradient(0, 0, 0, size);
    gradient.addColorStop(0, "#e8e8e8");
    gradient.addColorStop(1, "#b8b8b8");
    ctx.fillStyle = gradient;

    ctx.save();

    ctx.translate(size / 2, size / 2);
    const scale_factor = (size / 2) * (1 - BORDER_UNSCALED * 4) * scale;
    ctx.scale(scale_factor, scale_factor);
}

function fill_medic_icon(ctx: CanvasRenderingContext2D) {
    const arm = 1 / 3; // the coord of the wall of an arm of the cross
    
    ctx.beginPath();
    ctx.moveTo(-1, -arm);
    ctx.lineTo(-1, arm);
    ctx.lineTo(-arm, arm);
    ctx.lineTo(-arm, 1);
    ctx.lineTo(arm, 1);
    ctx.lineTo(arm, arm);
    ctx.lineTo(1, arm);
    ctx.lineTo(1, -arm);
    ctx.lineTo(arm, -arm);
    ctx.lineTo(arm, -1);
    ctx.lineTo(-arm, -1);
    ctx.lineTo(-arm, -arm);
    ctx.closePath();
    ctx.fill();
}

function fill_supporter_icon(ctx: CanvasRenderingContext2D) {
    const rise = 1 / (1 + Math.SQRT2); // the total length along the y axis of the vertical widest part
    const height = (rise * (1 + Math.SQRT1_2 * 1.25) + 1.125) / 2; // the y coord of the lowest/highest part
    const outmost = height - 1.125; // the lower y coord of the widest part
    
    ctx.translate(0, 0.03125);
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(-1, outmost);
    ctx.lineTo(-1, outmost - rise);
    ctx.lineTo(-1 + rise * Math.SQRT1_2, -height);
    ctx.lineTo(-1 + rise * (Math.SQRT1_2 + 1), -height);
    ctx.lineTo(0, outmost - rise);
    ctx.lineTo(1 - rise * (Math.SQRT1_2 + 1), -height);
    ctx.lineTo(1 - rise * Math.SQRT1_2, -height);
    ctx.lineTo(1, outmost - rise);
    ctx.lineTo(1, outmost);
    ctx.closePath();
    ctx.fill();
}

function fill_intel_icon(ctx: CanvasRenderingContext2D) {
    ctx.translate(-0.09375, -0.09375);
    ctx.scale(1 / 1.1875, 1 / 1.1875);
    ctx.scale(1.0625, 1);
    ctx.translate(0, 0.0625);
    // ctx.rotate(Math.PI / 16);

    ctx.beginPath();
    ctx.moveTo(-0.5, -1);
    ctx.lineTo(0.75, -1);
    ctx.lineTo(0.75, 1);
    ctx.lineTo(-0.5, 1);
    ctx.lineTo(-0.5, -1);
    ctx.moveTo(-0.34375, -0.625);
    ctx.lineTo(-0.34375, -0.125);
    ctx.lineTo(0.53125, -0.125);
    ctx.lineTo(0.53125, -0.625);
    ctx.lineTo(-0.34375, -0.625);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.75, -1);
    ctx.lineTo(-0.625, -1);
    ctx.lineTo(-0.625, 1);
    ctx.lineTo(-0.75, 1);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.625, 1.125);
    ctx.lineTo(0.875, 1.125);
    ctx.lineTo(0.875, -0.875);
    ctx.lineTo(0.9375, -0.875);
    ctx.lineTo(0.9375, 1.1875);
    ctx.lineTo(-0.625, 1.1875);
    ctx.closePath();
    ctx.fill();
}

function fill_interpreter_icon(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2, false);
    ctx.arc(0, 0, 0.875, 0, Math.PI * 2, true);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.0625, -0.9375);
    ctx.lineTo(0.0625, -0.9375);
    ctx.lineTo(0.0625, 0.9375);
    ctx.lineTo(-0.0625, 0.9375);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.9375, -0.0625);
    ctx.lineTo(-0.9375, 0.0625);
    ctx.lineTo(0.9375, 0.0625);
    ctx.lineTo(0.9375, -0.0625);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.9375 * Math.sqrt(1 - 0.5625 ** 2), -0.5625);
    ctx.lineTo(-0.9375 * Math.sqrt(1 - 0.4375 ** 2), -0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - 0.4375 ** 2), -0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - 0.5625 ** 2), -0.5625);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.9375 * Math.sqrt(1 - 0.5625 ** 2), 0.5625);
    ctx.lineTo(-0.9375 * Math.sqrt(1 - 0.4375 ** 2), 0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - 0.4375 ** 2), 0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - 0.5625 ** 2), 0.5625);
    ctx.closePath();
    ctx.fill();

    const rm = 1.25;

    ctx.beginPath();
    ctx.arc(-0.5625 + rm, 0, rm, Math.PI - Math.asin(-1 / rm), Math.PI - Math.asin(1 / rm), true);
    ctx.arc(-0.4375 + rm, 0, rm, Math.PI - Math.asin(1 / rm), Math.PI - Math.asin(-1 / rm), false);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0.5625 - rm, 0, rm, Math.asin(-1 / rm), Math.asin(1 / rm), false);
    ctx.arc(0.4375 - rm, 0, rm, Math.asin(1 / rm), Math.asin(-1 / rm), true);
    ctx.fill();
}

function fill_organizer_icon(ctx: CanvasRenderingContext2D) {
    ctx.rotate(-Math.PI / 6);
    ctx.translate(0, -0.0625);

    ctx.beginPath();
    ctx.moveTo(-1, -0.25);
    ctx.lineTo(-0.3125, -0.25);
    ctx.lineTo(-0.3125, 0.25);
    ctx.lineTo(-1, 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.25, -0.25);
    // ctx.lineTo(0.3125, -0.4375);
    ctx.lineTo(0.875, -0.625);
    ctx.lineTo(0.875, 0.625);
    // ctx.lineTo(0.3125, 0.4375);
    ctx.lineTo(-0.25, 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0.9375, -0.125);
    ctx.lineTo(1.125, -0.09375);
    ctx.lineTo(1.125, 0.09375);
    ctx.lineTo(0.9375, 0.125);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.6875, 0.3125);
    ctx.lineTo(-0.4375, 0.3125);
    ctx.lineTo(-0.5, 0.75);
    ctx.lineTo(-0.75, 0.75);
    ctx.closePath();
    ctx.fill();
}

function fill_comms_icon(ctx: CanvasRenderingContext2D) {
    ctx.rotate(Math.PI / 4);

    ctx.beginPath();
    ctx.moveTo(-0.1875, -0.75);
    ctx.lineTo(0.1875, -0.75);
    ctx.lineTo(0.1875, 0.5);
    ctx.lineTo(-0.1875, 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-1.25, -0.25);
    ctx.lineTo(-0.3125, -0.25);
    ctx.lineTo(-0.3125, 0.25);
    ctx.lineTo(-1.25, 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1.25, -0.25);
    ctx.lineTo(0.3125, -0.25);
    ctx.lineTo(0.3125, 0.25);
    ctx.lineTo(1.25, 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 0.625);
    ctx.lineTo(0.1875, 0.625);
    ctx.lineTo(0.375, 0.75);
    ctx.lineTo(0.5, 0.9375);
    ctx.lineTo(-0.5, 0.9375);
    ctx.lineTo(-0.375, 0.75);
    ctx.lineTo(-0.1875, 0.625);
    ctx.closePath();
    ctx.fill();
}

const badges: { [canvas_id: string]: BadgeCallbackFn } = {
    "fighter": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(0, 0, 1));
    },
    "medic": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(355, 75, 1.25));

        set_icon_fill_style_and_scale(ctx, size, 0.75);
        fill_medic_icon(ctx);
        ctx.restore();
    },
    "supporter": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(330, 81.25, 1.25));

        set_icon_fill_style_and_scale(ctx, size, 0.75);
        fill_supporter_icon(ctx);
        ctx.restore();
    },
    "intel-operator": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(270, 87.5, 1.25));

        set_icon_fill_style_and_scale(ctx, size, 0.875);
        fill_intel_icon(ctx);
        ctx.restore();
    },
    "interpreter": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(245, 68.75, 1.25));

        set_icon_fill_style_and_scale(ctx, size, 0.8125);
        fill_interpreter_icon(ctx);
        ctx.restore();
    },
    "organizer": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(215, 87.5, 1.375));

        set_icon_fill_style_and_scale(ctx, size, 0.875);
        fill_organizer_icon(ctx);
        ctx.restore();
    },
    "comms-operator": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(185, 100, 1.75));

        set_icon_fill_style_and_scale(ctx, size, 0.875);
        fill_comms_icon(ctx);
        ctx.restore();
    },
    "gardener": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(120, 87.5, 1.5));
    },
    "liaison": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(90, 100, 2.5));
    },
    "driver": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(60, 87.5, 3));
    },
    "supplier": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(30, 31.25, 2));
    },
    "host": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(30, 37.5, 1));
    },
    "funder": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(0, 0, 2.5));
    },
    "hacker": (ctx, size) => {
        fill_badge(ctx, size, ...badge_fill_colors(0, 0, 1.5));
    },
    "inspirer": (ctx, size) => {
        fill_badge(ctx, size, ...rainbow_fill_colors());
    },
};

for (const canvas_id in badges) {
    draw_role_badge(canvas_id, badges[canvas_id]);
}