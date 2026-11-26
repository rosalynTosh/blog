var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
function get_canvas_by_id(id) {
    var elem = document.getElementById(id);
    if (elem === null) {
        throw new Error("No node with ID " + JSON.stringify(id));
    }
    else if (elem.tagName != "CANVAS") {
        throw new Error("Node with ID " + JSON.stringify(id) + " has tagName " + JSON.stringify(elem.tagName) + ", should be \"CANVAS\"");
    }
    return elem;
}
var BADGE_SIZE = 160;
function draw_role_badge(canvas_id, callback_fn) {
    var canvas = get_canvas_by_id(canvas_id);
    canvas.width = BADGE_SIZE;
    canvas.height = BADGE_SIZE;
    var ctx = canvas.getContext("2d");
    if (ctx === null) {
        throw new Error("Failed to acquire 2d rendering context for canvas with ID " + JSON.stringify(canvas_id));
    }
    callback_fn(ctx, BADGE_SIZE);
}
var INSET_UNSCALED = 1 / 8;
var BORDER_UNSCALED = 1 / 12;
function fill_outer_bounds(ctx, size) {
    var inset_size = size * INSET_UNSCALED;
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
function fill_inner_bounds(ctx, size) {
    var border_size = size * BORDER_UNSCALED;
    // const inset_border_size = size * INSET_UNSCALED + border_size;
    var inset_border_size = (size * INSET_UNSCALED) * Math.SQRT1_2 + border_size;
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
function fill_badge(ctx, size, outer_color_stops, inner_color_stops) {
    var outer_gradient = ctx.createLinearGradient(0, 0, 0, size);
    for (var i = 0; i < outer_color_stops.length; i++) {
        outer_gradient.addColorStop.apply(outer_gradient, outer_color_stops[i]);
    }
    ctx.fillStyle = outer_gradient;
    fill_outer_bounds(ctx, size);
    var inner_gradient = ctx.createLinearGradient(0, 0, 0, size);
    for (var i = 0; i < inner_color_stops.length; i++) {
        inner_gradient.addColorStop.apply(inner_gradient, inner_color_stops[i]);
    }
    ctx.fillStyle = inner_gradient;
    fill_inner_bounds(ctx, size);
}
function badge_fill_colors(h, s, ym) {
    return [
        [[0, "#" + hsy_to_comp({ h: h, s: s, y: 18.75 * ym })], [1, "#" + hsy_to_comp({ h: h, s: s, y: 31.25 * ym })]],
        [[0, "#" + hsy_to_comp({ h: h, s: s, y: 37.5 * ym })], [1, "#" + hsy_to_comp({ h: h, s: s, y: 62.5 * ym })]],
    ];
}
function rainbow_fill_colors() {
    var BASE_YM = 1.75 / 1.25;
    var red = { h: 355, s: 75, ym: 1.25 };
    var orn = { h: 35, s: 87.5, ym: 2 };
    var ylw = { h: 60, s: 87.5, ym: 2.25 };
    var grn = { h: 120, s: 87.5, ym: 1.5 };
    var blu = { h: 215, s: 87.5, ym: 1.25 };
    var pur = { h: 270, s: 87.5, ym: 1.25 };
    // const mag: HSYmColor = { h: 330, s: 81.25, ym: 1.25 };
    var stop_colors = [red, orn, ylw, grn, blu, pur];
    function i_to_stop_pos(i) {
        var inner_size = 1 - BORDER_UNSCALED * 2;
        var inner_step = inner_size / stop_colors.length;
        return BORDER_UNSCALED + (i + 0.5) * inner_step;
    }
    var stops = __spreadArray(__spreadArray([
        [0, stop_colors[0]]
    ], stop_colors.map(function (s, i) { return [i_to_stop_pos(i), s]; }), true), [
        [1, stop_colors[stop_colors.length - 1]],
    ], false);
    function compile_stops(ym0, ym1) {
        function compile_stop(_a) {
            var unscaled_stop_pos = _a[0], hsym_color = _a[1];
            var stop_pos = unscaled_stop_pos / stops[stops.length - 1][0];
            var hsy_color = {
                h: hsym_color.h,
                s: hsym_color.s,
                y: ((ym0 * (1 - stop_pos)) + (ym1 * stop_pos)) * BASE_YM * hsym_color.ym
            };
            var comp_color = "#" + hsy_to_comp(hsy_color);
            return [stop_pos, comp_color];
        }
        return stops.map(compile_stop);
    }
    return [
        compile_stops(18.75, 31.25),
        compile_stops(37.5, 62.5),
    ];
}
function set_icon_fill_style_and_scale(ctx, size, scale) {
    var gradient = ctx.createLinearGradient(0, 0, 0, size);
    gradient.addColorStop(0, "#e8e8e8");
    gradient.addColorStop(1, "#b8b8b8");
    ctx.fillStyle = gradient;
    ctx.save();
    ctx.translate(size / 2, size / 2);
    var scale_factor = (size / 2) * (1 - BORDER_UNSCALED * 4) * scale;
    ctx.scale(scale_factor, scale_factor);
}
function fill_medic_icon(ctx) {
    var arm = 1 / 3; // the coord of the wall of an arm of the cross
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
function fill_supporter_icon(ctx) {
    var rise = 1 / (1 + Math.SQRT2); // the total length along the y axis of the vertical widest part
    var height = (rise * (1 + Math.SQRT1_2 * 1.25) + 1.125) / 2; // the y coord of the lowest/highest part
    var outmost = height - 1.125; // the lower y coord of the widest part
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
function fill_intel_icon(ctx) {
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
function fill_interpreter_icon(ctx) {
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
    ctx.moveTo(-0.9375 * Math.sqrt(1 - Math.pow(0.5625, 2)), -0.5625);
    ctx.lineTo(-0.9375 * Math.sqrt(1 - Math.pow(0.4375, 2)), -0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - Math.pow(0.4375, 2)), -0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - Math.pow(0.5625, 2)), -0.5625);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.9375 * Math.sqrt(1 - Math.pow(0.5625, 2)), 0.5625);
    ctx.lineTo(-0.9375 * Math.sqrt(1 - Math.pow(0.4375, 2)), 0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - Math.pow(0.4375, 2)), 0.4375);
    ctx.lineTo(0.9375 * Math.sqrt(1 - Math.pow(0.5625, 2)), 0.5625);
    ctx.closePath();
    ctx.fill();
    var rm = 1.25;
    ctx.beginPath();
    ctx.arc(-0.5625 + rm, 0, rm, Math.PI - Math.asin(-1 / rm), Math.PI - Math.asin(1 / rm), true);
    ctx.arc(-0.4375 + rm, 0, rm, Math.PI - Math.asin(1 / rm), Math.PI - Math.asin(-1 / rm), false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0.5625 - rm, 0, rm, Math.asin(-1 / rm), Math.asin(1 / rm), false);
    ctx.arc(0.4375 - rm, 0, rm, Math.asin(1 / rm), Math.asin(-1 / rm), true);
    ctx.fill();
}
function fill_organizer_icon(ctx) {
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
function fill_comms_icon(ctx) {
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
var badges = {
    "fighter": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(0, 0, 1), false));
    },
    "medic": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(355, 75, 1.25), false));
        set_icon_fill_style_and_scale(ctx, size, 0.75);
        fill_medic_icon(ctx);
        ctx.restore();
    },
    "supporter": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(330, 81.25, 1.25), false));
        set_icon_fill_style_and_scale(ctx, size, 0.75);
        fill_supporter_icon(ctx);
        ctx.restore();
    },
    "intel-operator": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(270, 87.5, 1.25), false));
        set_icon_fill_style_and_scale(ctx, size, 0.875);
        fill_intel_icon(ctx);
        ctx.restore();
    },
    "interpreter": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(245, 68.75, 1.25), false));
        set_icon_fill_style_and_scale(ctx, size, 0.8125);
        fill_interpreter_icon(ctx);
        ctx.restore();
    },
    "organizer": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(215, 87.5, 1.375), false));
        set_icon_fill_style_and_scale(ctx, size, 0.875);
        fill_organizer_icon(ctx);
        ctx.restore();
    },
    "comms-operator": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(185, 100, 1.75), false));
        set_icon_fill_style_and_scale(ctx, size, 0.875);
        fill_comms_icon(ctx);
        ctx.restore();
    },
    "gardener": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(120, 87.5, 1.5), false));
    },
    "liaison": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(90, 100, 2.5), false));
    },
    "driver": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(60, 87.5, 3), false));
    },
    "supplier": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(30, 31.25, 2), false));
    },
    "host": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(30, 37.5, 1), false));
    },
    "funder": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(0, 0, 2.5), false));
    },
    "hacker": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], badge_fill_colors(0, 0, 1.5), false));
    },
    "inspirer": function (ctx, size) {
        fill_badge.apply(void 0, __spreadArray([ctx, size], rainbow_fill_colors(), false));
    },
};
for (var canvas_id in badges) {
    draw_role_badge(canvas_id, badges[canvas_id]);
}
