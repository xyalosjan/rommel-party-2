"""Rommel Party 2 – original toy-style model kit. Run inside Blender; builds collection 'Rommel'."""
import bpy, math
from mathutils import Vector, Matrix

col = bpy.data.collections.get('Rommel')
if col:
    for o in list(col.objects):
        bpy.data.objects.remove(o, do_unlink=True)
else:
    col = bpy.data.collections.new('Rommel')
    bpy.context.scene.collection.children.link(col)
for n in ('Cube',):
    o = bpy.data.objects.get(n)
    if o: bpy.data.objects.remove(o, do_unlink=True)
bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children['Rommel']

MATS = {}
def lin(c): return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92
def mat(name, hexc=None, rough=0.55, metal=0.0, emit=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.get('rp_' + name) or bpy.data.materials.new('rp_' + name)
    m.use_nodes = True
    r, g, b = (lin(int(hexc[i:i+2], 16) / 255) for i in (0, 2, 4))
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (r, g, b, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if emit:
        p.inputs['Emission Color'].default_value = (r, g, b, 1)
        p.inputs['Emission Strength'].default_value = emit
    m.diffuse_color = (r, g, b, 1)
    MATS[name] = m
    return m

team = mat('team', 'ff4f6d', 0.4); skin = mat('skin', 'ffd2a6'); white = mat('white', 'ffffff', 0.3)
black = mat('black', '241a2e', 0.3); gold = mat('gold', 'ffc629', 0.25, 0.7); red = mat('red', 'e8434f')
green = mat('green', '4fbf5b'); dgreen = mat('dgreen', '2f8a4a'); brown = mat('brown', '9a6236'); dbrown = mat('dbrown', '5e3a22')
grey = mat('grey', '9aa3b2', 0.4, 0.3); dgrey = mat('dgrey', '4c5261', 0.4, 0.4); blue = mat('blue', '3fa9f5'); purple = mat('purple', '9b62e0')
pink = mat('pink', 'ff85c0'); orange = mat('orange', 'ff9f2e'); yellow = mat('yellow', 'ffe04a'); cream = mat('cream', 'fff3d6')
iris = mat('iris', '2f7fd6', 0.2); teeth = mat('teeth', 'ffffff', 0.2); leather = mat('leather', 'b5703c', 0.45); lime = mat('lime', '8fdc4f', 0.7); teamd = mat('teamdark', 'a82c48', 0.5)
glow = mat('glow', '6ffff0', 0.3, 0, 2.5); gglow = mat('gglow', 'ffd54a', 0.3, 0.5, 0.8); stone = mat('stone', 'b9b4c4', 0.85); snow = mat('snow', 'f4fbff', 0.8)

def _fin(o, m, bevel=0.0, smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    if smooth: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return o
def sph(m, loc, s, seg=16, smooth=True):
    seg = int(seg * 1.75)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(8, seg * 5 // 8), location=loc)
    o = bpy.context.object; o.scale = s if isinstance(s, (tuple, list)) else (s, s, s); return _fin(o, m, 0, smooth)
def ico(m, loc, s, sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, location=loc)
    o = bpy.context.object; o.scale = s if isinstance(s, (tuple, list)) else (s, s, s); return _fin(o, m, 0, False)
def cyl(m, loc, r, h, rot=(0, 0, 0), v=16, bevel=0.03):
    v = v * 2 if v >= 12 else v
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot)
    return _fin(bpy.context.object, m, bevel)
def cone(m, loc, r1, r2, h, rot=(0, 0, 0), v=14, bevel=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    return _fin(bpy.context.object, m, bevel)
def box(m, loc, size, bevel=0.05, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size; return _fin(o, m, bevel)
def tor(m, loc, R, r, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=40, minor_segments=12, location=loc, rotation=rot)
    return _fin(bpy.context.object, m)

def group(name, parts, pivot=(0, 0, 0), parent=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = name; o.data.name = name
    p = Vector(pivot); o.data.transform(Matrix.Translation(-p)); o.location = p
    if parent: o.parent = parent
    return o
def empty(name):
    e = bpy.data.objects.new(name, None); col.objects.link(e); return e
H = math.pi / 2

# ---------- character (faces -Y, feet at z=0, about 1.6 tall) ----------
char = empty('char')
def arc(m, loc, R, r, a0, a1, n=12):
    out = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        out.append(sph(m, (loc[0] + R * math.cos(a), loc[1], loc[2] + R * math.sin(a)), r, 6))
    return out
group('c_body', [sph(team, (0, 0, .57), (.33, .27, .33), 20), sph(teamd, (0, 0, .46), (.315, .262, .17), 20), tor(leather, (0, 0, .43), .29, .04), box(gold, (0, -.31, .43), (.11, .05, .09), .02),
    tor(cream, (0, 0, .82), .19, .065), sph(gold, (0, -.27, .66), .033, 8), sph(gold, (0, -.29, .57), .033, 8),
    box(leather, (0, .3, .6), (.34, .18, .34), .08), box(dbrown, (0, .41, .55), (.2, .06, .13), .03), cyl(cream, (0, .3, .82), .085, .4, (0, H, 0))], (0, 0, .45), char)
head = [sph(skin, (0, 0, 1.17), (.47, .43, .42), 28), sph(skin, (-.46, .02, 1.14), (.08, .06, .11), 10), sph(skin, (.46, .02, 1.14), (.08, .06, .11), 10),
    sph(skin, (0, -.45, 1.09), (.075, .07, .065), 12),
    sph(pink, (-.3, -.325, 1.04), (.075, .03, .048), 10), sph(pink, (.3, -.325, 1.04), (.075, .03, .048), 10),
    sph(black, (0, -.405, .96), (.1, .03, .055), 14), sph(teeth, (0, -.43, .985), (.065, .014, .018), 10), sph(red, (0, -.428, .933), (.05, .012, .018), 10)]
for s_ in (-1, 1):
    head += [sph(white, (s_ * .17, -.375, 1.23), (.125, .085, .145), 18), sph(iris, (s_ * .16, -.448, 1.22), (.072, .035, .088), 14),
             sph(black, (s_ * .158, -.474, 1.218), (.043, .022, .056), 10), sph(white, (s_ * .135, -.496, 1.255), .022, 8), sph(white, (s_ * .18, -.496, 1.19), .01, 6),
             box(dbrown, (s_ * .18, -.415, 1.405), (.17, .05, .042), .018, (0, s_ * .18, 0))]
head += [sph(brown, (x, y, z), r, 10) for x, y, z, r in ((-.3, .12, 1.45, .17), (0, .24, 1.47, .2), (.3, .12, 1.45, .17), (-.36, .2, 1.24, .14), (.36, .2, 1.24, .14), (0, .34, 1.26, .17))]
group('c_head', head, (0, 0, .85), char)
for s_, n in ((-1, 'L'), (1, 'R')):
    group('c_arm' + n, [sph(team, (s_ * .39, 0, .66), (.12, .12, .15), 12), cyl(team, (s_ * .43, 0, .56), .085, .2, (0, -s_ * .35, 0)), tor(cream, (s_ * .465, 0, .48), .078, .025, (0, -s_ * .35, 0)),
        sph(skin, (s_ * .485, 0, .40), (.11, .105, .115), 12), sph(skin, (s_ * .44, -.075, .42), .048, 8)], (s_ * .34, 0, .74), char)
    group('c_leg' + n, [cyl(dgrey, (s_ * .16, 0, .27), .1, .26), tor(cream, (s_ * .16, 0, .18), .095, .028), sph(leather, (s_ * .16, -.05, .11), (.145, .2, .1), 14), box(cream, (s_ * .16, -.055, .035), (.27, .39, .055), .025)], (s_ * .16, 0, .36), char)
# eight hats so every player has a unique silhouette
P = (0, 0, 1.5)
group('hat0', [cyl(red, (0, 0, 1.52), .34, .14), sph(red, (0, 0, 1.55), (.3, .3, .2)), sph(white, (0, 0, 1.78), .1, 10)], P, char)
group('hat1', [cone(yellow, (-.22, 0, 1.6), .13, .01, .3, (0, -.5, 0)), cone(yellow, (.22, 0, 1.6), .13, .01, .3, (0, .5, 0)), tor(dgrey, (0, 0, 1.46), .3, .05)], P, char)
group('hat2', [cyl(black, (0, 0, 1.55), .42, .05), cyl(black, (0, 0, 1.74), .24, .36), cyl(red, (0, 0, 1.62), .25, .08)], P, char)
group('hat3', [cyl(gold, (0, 0, 1.55), .28, .14, v=12)] + [cone(gold, (.24 * math.cos(a), .24 * math.sin(a), 1.7), .07, 0, .18) for a in [i * math.tau / 6 for i in range(6)]], P, char)
group('hat4', [sph(green, (0, 0, 1.5), (.36, .36, .24)), sph(white, (-.18, -.2, 1.66), .1, 10), sph(black, (-.18, -.28, 1.68), .045, 8), sph(white, (.18, -.2, 1.66), .1, 10), sph(black, (.18, -.28, 1.68), .045, 8)], P, char)
group('hat5', [cone(purple, (0, 0, 1.82), .3, 0, .62), cyl(purple, (0, 0, 1.52), .42, .05), sph(yellow, (0, -.19, 1.72), .06, 8)], P, char)
group('hat6', [cyl(dbrown, (0, 0, 1.55), .5, .05), sph(brown, (0, 0, 1.6), (.28, .28, .22)), tor(dbrown, (0, 0, 1.6), .27, .035)], P, char)
group('hat7', [cyl(pink, (0, 0, 1.53), .2, .1), sph(pink, (-.19, 0, 1.66), (.19, .08, .13), 12), sph(pink, (.19, 0, 1.66), (.19, .08, .13), 12), sph(white, (0, 0, 1.66), .08, 10)], P, char)

# ---------- goblet, coin, key and tile markers ----------
group('p_goblet', [cyl(dbrown, (0, 0, .08), .42, .16), cyl(gold, (0, 0, .24), .3, .12), cyl(gold, (0, 0, .5), .09, .45), cone(gold, (0, 0, 1.02), .18, .5, .62, bevel=.04), tor(gold, (0, 0, 1.33), .49, .055),
    tor(gold, (-.48, 0, 1.08), .17, .045, (H, 0, 0)), tor(gold, (.48, 0, 1.08), .17, .045, (H, 0, 0)), ico(glow, (0, -.36, 1.08), .09)])
group('p_key', [tor(gglow, (0, 0, .62), .17, .06, (H, 0, 0)), box(gglow, (0, 0, .24), (.09, .09, .48), .02), box(gglow, (.1, 0, .06), (.16, .09, .08), .02), box(gglow, (.08, 0, .22), (.11, .09, .07), .02)])
group('p_coin', [cyl(gglow, (0, 0, .3), .28, .08, (H, 0, 0), 20), box(gold, (0, -.05, .3), (.08, .04, .26), .01)])
group('p_chest', [box(brown, (0, 0, .22), (.8, .52, .42)), cyl(brown, (0, 0, .43), .26, .8, (0, H, 0)), box(gold, (-.26, 0, .34), (.09, .56, .66), .02), box(gold, (.26, 0, .34), (.09, .56, .66), .02), box(gold, (0, -.29, .4), (.14, .06, .18), .02)])
group('p_gift', [box(pink, (0, 0, .28), (.56, .56, .54)), box(yellow, (0, 0, .29), (.12, .59, .57), .01), box(yellow, (0, 0, .29), (.59, .12, .57), .01), tor(yellow, (-.11, 0, .65), .11, .04, (H, .5, 0)), tor(yellow, (.11, 0, .65), .11, .04, (H, -.5, 0))])
group('p_shop', [box(cream, (0, .1, .24), (.8, .4, .46)), box(dbrown, (-.38, -.08, .6), (.07, .07, .6)), box(dbrown, (.38, -.08, .6), (.07, .07, .6))] + [box(red if i % 2 else white, (-.36 + i * .18, -.05, .96), (.18, .62, .1), .03, (.35, 0, 0)) for i in range(5)] + [sph(red, (-.2, -.12, .55), .09, 10), sph(yellow, (.05, -.12, .55), .09, 10), sph(green, (.27, -.12, .55), .09, 10)])
group('p_skull', [sph(cream, (0, 0, .5), (.3, .28, .28)), box(cream, (0, -.04, .2), (.3, .26, .18), .04), sph(black, (-.11, -.25, .48), (.08, .06, .09), 10), sph(black, (.11, -.25, .48), (.08, .06, .09), 10), box(black, (0, -.18, .17), (.03, .03, .12), .005)])
group('p_heart', [sph(red, (-.14, 0, .55), (.2, .15, .2)), sph(red, (.14, 0, .55), (.2, .15, .2)), cone(red, (0, 0, .28), .02, .3, .4, v=20)])
group('p_pad', [box(purple, (0, 0, .4), (.74, .2, .4), .14), sph(purple, (-.32, 0, .28), .17), sph(purple, (.32, 0, .28), .17), box(black, (-.19, -.12, .43), (.18, .05, .06), .01), box(black, (-.19, -.12, .43), (.06, .05, .18), .01), sph(yellow, (.2, -.11, .48), .055, 10), sph(red, (.28, -.11, .38), .055, 10)])
group('p_flag', [cyl(grey, (0, 0, .6), .035, 1.2)] + [box(black if (i + j) % 2 else white, (.1 + i * .15, 0, 1.1 - j * .15), (.15, .05, .15), .008) for i in range(3) for j in range(2)])

# ---------- scenery ----------
def jag(o, amp, f=7.0):
    for v in o.data.vertices:
        n = math.sin(v.co.x * f) * math.sin(v.co.y * f * 1.3 + 1) * math.sin(v.co.z * f * .9 + 2)
        v.co += v.normal * n * amp
    return o
pine = [cyl(dbrown, (0, 0, .35), .17, .7, v=10)]
for i, (r, z) in enumerate(((.95, .85), (.8, 1.25), (.66, 1.62), (.5, 1.97), (.34, 2.3))):
    c = cone(dgreen if i % 2 == 0 else green, (0, 0, z), r, .04, .62, (0, 0, i * .35), v=18)
    for k, v in enumerate(c.data.vertices):
        if v.co.z < z - .2 and math.hypot(v.co.x, v.co.y) > r * .5:
            d = .82 if int((math.atan2(v.co.y, v.co.x) + math.pi) / math.tau * 18 + .5) % 2 else 1.08
            v.co.x *= d; v.co.y *= d
    pine.append(c)
group('p_pine', pine + [sph(snow, (0, 0, 2.6), .07, 8)])
rocks = []
for loc, sc_ in (((0, 0, .3), (.72, .58, .48)), ((.6, .15, .16), (.34, .32, .28)), ((-.55, -.25, .1), (.24, .22, .18))):
    r = ico(stone, loc, sc_, 3); jag(r, .06); rocks.append(r)
group('p_rock', rocks + [sph(green, (-.1, .02, .68), (.38, .3, .1), 10), sph(lime, (.12, -.08, .72), (.18, .15, .07), 8)])
birch = [cyl(cream, (0, 0, .8), .13, 1.6, v=10)] + [box(black, (0, -.125, z), (.13, .03, .04), .005) for z in (.35, .7, 1.1)]
for x, y, z, r in ((0, 0, 1.9, .62), (-.45, .1, 1.65, .4), (.45, -.05, 1.7, .42), (.1, .15, 2.35, .42), (-.2, -.2, 2.15, .36)):
    f = ico(lime if z > 2 else green, (x, y, z), (r, r, r * .85), 3); jag(f, .08, 11); birch.append(f)
group('p_birch', birch)
tuft = [cone(lime if i % 2 else green, (.16 * math.cos(i * 2.4) * (i % 3) / 2, .16 * math.sin(i * 2.4) * (i % 3) / 2, .16), .045, 0, .34 - .03 * (i % 4), (math.sin(i * 2.4) * .3, math.cos(i * 2.4) * .3, 0), v=5) for i in range(11)]
group('p_tuft', tuft)
for nm, cm in (('p_flower', pink), ('p_flower2', yellow)):
    fl = [cyl(dgreen, (0, 0, .16), .022, .32, v=8)] + [sph(cm, (.085 * math.cos(i * math.tau / 6), .085 * math.sin(i * math.tau / 6), .33), (.062, .062, .028), 8) for i in range(6)] + [sph(orange, (0, 0, .35), .05, 8)]
    group(nm, fl)
group('p_fence', [box(brown, (x, 0, .34), (.14, .14, .68), .035) for x in (-.85, 0, .85)] + [box(leather, (0, -.04, z), (1.9, .08, .11), .025) for z in (.26, .52)])
group('p_lantern', [cyl(dbrown, (0, 0, .6), .06, 1.2), box(dbrown, (.14, 0, 1.18), (.34, .07, .07), .015), box(gglow, (.27, 0, .98), (.17, .17, .22), .03), cone(red, (.27, 0, 1.13), .16, 0, .12, v=8)])
group('p_stabbur', [box(dbrown, (x, y, .22), (.22, .22, .44)) for x in (-.55, .55) for y in (-.45, .45)] + [box(brown, (0, 0, .62), (1.4, 1.15, .36), .03)] + [box(leather if i % 2 else brown, (0, 0, .9 + i * .17), (1.7, 1.45, .16), .04) for i in range(4)]
    + [box(dbrown, (0, -.74, 1.1), (.4, .06, .6), .02), box(lime, (0, -.45, 1.82), (2.0, 1.1, .2), .06, (.62, 0, 0)), box(lime, (0, .45, 1.82), (2.0, 1.1, .2), .06, (-.62, 0, 0)), box(dbrown, (0, 0, 2.15), (2.05, .14, .14), .04)])
group('p_cabin', [box(red, (0, 0, .7), (2.0, 1.5, 1.3), .08), box(dbrown, (-.5, -.77, .5), (.45, .08, .85)), box(white, (.4, -.77, .8), (.55, .08, .5)), box(blue, (.4, -.8, .8), (.42, .06, .37), .01),
    box(green, (0, -.46, 1.62), (2.35, 1.15, .18), .05, (.65, 0, 0)), box(green, (0, .46, 1.62), (2.35, 1.15, .18), .05, (-.65, 0, 0)), box(red, (0, 0, 1.5), (1.9, .9, .4), .02), cyl(stone, (.6, .2, 2.1), .16, .6)])
group('p_sheep', [sph(snow, (0, 0, .55), (.42, .52, .36))] + [sph(snow, (x, y, z), .2, 10) for x, y, z in ((-.22, .2, .8), (.22, .15, .78), (0, -.1, .86), (0, .4, .68), (-.3, -.15, .65), (.3, -.1, .65))] + [sph(black, (0, -.52, .72), (.18, .2, .2)), sph(white, (-.08, -.69, .77), .05, 8), sph(white, (.08, -.69, .77), .05, 8)] + [cyl(black, (x, y, .16), .06, .34) for x in (-.22, .22) for y in (-.25, .25)])
group('p_mushroom', [cyl(cream, (0, 0, .28), .17, .56), sph(red, (0, 0, .6), (.52, .52, .3)), sph(white, (-.2, -.25, .8), .08, 8), sph(white, (.25, -.05, .82), .1, 8), sph(white, (0, .2, .88), .07, 8)])
group('p_troll', [sph(dgreen, (0, 0, .75), (.62, .5, .6)), sph(green, (0, -.05, 1.5), (.45, .42, .4)), cone(green, (0, -.52, 1.45), .14, .05, .35, (H, 0, 0)), sph(yellow, (-.17, -.39, 1.62), .08, 10), sph(yellow, (.17, -.39, 1.62), .08, 10), sph(black, (-.17, -.46, 1.62), .035, 8), sph(black, (.17, -.46, 1.62), .035, 8),
    cone(cream, (-.15, -.42, 1.28), .05, 0, .16), cone(cream, (.15, -.42, 1.28), .05, 0, .16), cone(dbrown, (0, 0, 1.98), .3, 0, .42), sph(dgreen, (-.68, 0, .7), (.18, .18, .45)), sph(dgreen, (.68, 0, .7), (.18, .18, .45)), sph(dbrown, (-.3, -.05, .12), (.26, .32, .15)), sph(dbrown, (.3, -.05, .12), (.26, .32, .15))])
group('p_peak', [cone(stone, (0, 0, 2.0), 3.2, .25, 4.0, v=7), cone(snow, (0, 0, 3.55), 1.0, 0, 1.05, v=7)])
group('p_cloud', [sph(snow, (0, 0, 0), (1.0, .7, .55), 12), sph(snow, (.9, 0, -.1), (.7, .55, .42), 12), sph(snow, (-.9, 0, -.12), (.65, .5, .4), 12), sph(snow, (.25, 0, .35), (.65, .55, .45), 12)])

# ---------- minigame props ----------
group('p_hammer', [cyl(brown, (0, 0, -1.1), .09, 2.2), cyl(red, (0, 0, -2.35), .48, 1.15, (0, H, 0), 20, .08), cyl(gold, (-.5, 0, -2.35), .52, .12, (0, H, 0)), cyl(gold, (.5, 0, -2.35), .52, .12, (0, H, 0)), sph(dgrey, (0, 0, 0), .16)])
group('p_crate', [box(brown, (0, 0, .4), (.8, .8, .8), .04), box(dbrown, (0, -.41, .4), (.9, .04, .12), .01, (0, .785, 0)), box(dbrown, (0, .41, .4), (.9, .04, .12), .01, (0, -.785, 0))])
group('p_snowball', [ico(snow, (0, 0, 0), .24, 2)])
group('p_bomb', [sph(black, (0, 0, .35), .34), cyl(dgrey, (0, 0, .7), .12, .14), cyl(brown, (.06, 0, .85), .03, .22, (0, .5, 0)), ico(gglow, (.13, 0, .96), .08)])

# ---------- the 15 original items ----------
group('i_sprut', [cyl(white, (0, 0, .34), .22, .5), cyl(blue, (0, 0, .34), .23, .18), cyl(red, (0, 0, .68), .12, .18), cone(red, (0, -.02, .87), .08, .03, .2), sph(cream, (0, 0, 1.06), .09)])
group('i_kjevle', [cyl(brown, (0, 0, .45), .2, .66, (0, H, 0)), cyl(dbrown, (-.45, 0, .45), .07, .24, (0, H, 0)), cyl(dbrown, (.45, 0, .45), .07, .24, (0, H, 0))])
group('i_matpakke', [box(cream, (0, 0, .25), (.7, .5, .18)), box(brown, (0, 0, .4), (.62, .44, .12)), box(yellow, (0, 0, .49), (.66, .48, .06), .02), box(red, (0, 0, .55), (.3, .3, .06), .02), box(brown, (0, 0, .65), (.62, .44, .12))])
group('i_musefelle', [box(brown, (0, 0, .1), (.72, .46, .12)), tor(grey, (0, 0, .2), .18, .025), box(grey, (-.24, 0, .2), (.05, .4, .05), .01), cone(yellow, (.2, 0, .27), .2, .0, .24, (0, 0, .5), 3)])
group('i_laneklo', [cyl(yellow, (0, 0, .25), .07, .5), sph(dgrey, (0, 0, .52), .14), box(grey, (-.2, 0, .72), (.08, .1, .36), .03, (0, -.55, 0)), box(grey, (.2, 0, .72), (.08, .1, .36), .03, (0, .55, 0)), box(grey, (-.2, 0, .96), (.08, .1, .24), .03, (0, .55, 0)), box(grey, (.2, 0, .96), (.08, .1, .24), .03, (0, -.55, 0))])
group('i_gammelost', [cyl(yellow, (0, 0, .34), .4, .34, v=24, bevel=.07), sph(orange, (-.14, -.38, .38), .07, 8), sph(orange, (.16, -.36, .28), .05, 8), sph(orange, (.1, .1, .52), .07, 8), cyl(dgrey, (0, 0, .7), .025, .36), sph(red, (0, 0, .92), .07)])
group('i_virvel', [cyl(grey, (0, 0, .32), .32, .5), tor(blue, (0, 0, .6), .3, .05), tor(purple, (0, 0, .7), .2, .05), tor(pink, (0, 0, .79), .11, .045), sph(glow, (0, 0, .86), .06)])
group('i_bjelle', [cone(gold, (0, 0, .46), .46, .24, .66, v=20, bevel=.05), tor(gold, (0, 0, .14), .45, .06), tor(red, (0, 0, .9), .14, .055, (H, 0, 0)), sph(dgrey, (0, 0, .08), .12)])
group('i_akebrett', [box(red, (0, 0, .24), (.46, .9, .1), .04), box(red, (0, -.48, .34), (.46, .2, .09), .03, (-.6, 0, 0)), cyl(grey, (-.14, .46, .42), .13, .36, (H, 0, 0)), cyl(grey, (.14, .46, .42), .13, .36, (H, 0, 0)), cone(orange, (-.14, .75, .42), .12, 0, .3, (-H, 0, 0)), cone(orange, (.14, .75, .42), .12, 0, .3, (-H, 0, 0))])
group('i_elgdrakt', [sph(brown, (0, 0, .4), (.3, .3, .34)), sph(dbrown, (0, -.26, .28), (.2, .18, .15)), sph(white, (-.11, -.26, .54), .07, 8), sph(white, (.11, -.26, .54), .07, 8), sph(black, (-.11, -.32, .54), .032, 8), sph(black, (.11, -.32, .54), .032, 8)] + [box(cream, (s * x, 0, z), (w, .09, h), .03, (0, s * a, 0)) for s in (-1, 1) for x, z, w, h, a in ((.4, .74, .1, .42, .9), (.58, .96, .09, .26, 0), (.4, .98, .08, .24, 0))])
group('i_luke', [box(red, (0, 0, .48), (.74, .2, .86), .05), box(green, (-.02, -.13, .5), (.36, .06, .4), .02, (0, 0, -.45)), cone(yellow, (0, -.12, .5), .14, 0, .06, (H, 0, 0), 5), sph(white, (-.25, -.12, .82), .05, 8), sph(white, (.24, -.12, .2), .05, 8)])
group('i_floyte', [cyl(brown, (0, 0, .5), .09, .9, (0, .5, 0))] + [sph(black, (-.2 + i * .12, -.08, .15 + i * .22), .035, 8) for i in range(4)] + [ico(glow, (.34, 0, 1.08), .1), ico(glow, (.1, 0, 1.1), .06)])
group('i_nordlys', [cyl(dgrey, (0, -.05, .5), .2, .8, (1.2, 0, 0)), tor(glow, (0, -.3, .6), .24, .05, (1.2, 0, 0)), tor(purple, (0, -.05, .5), .25, .05, (1.2, 0, 0)), sph(glow, (0, -.45, .67), .13), box(dbrown, (0, .18, .2), (.14, .18, .4), .04)])
group('i_rakfisk', [cyl(brown, (0, 0, .42), .34, .74, v=18, bevel=.06), tor(dgrey, (0, 0, .2), .35, .035), tor(dgrey, (0, 0, .64), .35, .035), sph(grey, (0, -.02, .86), (.24, .09, .12)), cone(grey, (.29, -.02, .86), .12, .01, .16, (0, -H, 0)), sph(black, (-.14, -.1, .89), .03, 8), sph(green, (-.2, 0, 1.08), .07, 8), sph(green, (.12, 0, 1.18), .05, 8)])
group('i_tommel', [box(blue, (0, 0, .5), (.6, .42, .8), .08), box(black, (0, -.22, .66), (.42, .04, .3), .02), box(glow, (0, -.245, .66), (.34, .02, .22), .005), sph(red, (-.12, -.23, .34), .07, 10), sph(yellow, (.12, -.23, .34), .07, 10), sph(red, (0, 0, .96), .09)])

# preview layout (the game resets positions on load)
tops = sorted([o for o in col.objects if o.parent is None], key=lambda o: o.name)
for k, o in enumerate(tops):
    o.location = ((k % 9) * 3.2, -(k // 9) * 3.6, 0)
    if o.name == 'p_peak': o.scale = (.4, .4, .4)
    if o.name == 'p_hammer': o.location.z = 2.8
for i in range(1, 8):
    bpy.data.objects['hat%d' % i].hide_set(True)
for o in bpy.context.scene.collection.objects:
    if o.type in ('CAMERA', 'LIGHT'): o.hide_set(True)
print('objects', len(col.objects), 'faces', sum(len(o.data.polygons) for o in col.objects if o.type == 'MESH'))
