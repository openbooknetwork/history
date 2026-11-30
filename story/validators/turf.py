"""The parts of turf 7.4 that points, route-surface and units-check use, ported from node_modules/@turf/ so that the
numbers come out as turf's: haversine on turf's earth radius, its bearing and destination, its bbox, flatten,
polygonToLine and bboxClip, point-in-polygon-hao's test with robust-predicates' orient2d, nearest-point-on-line's
geodesic distance to a line, length, along and area. Natural Earth's land, as topojson-client draws it from
world-atlas, is here too.

The trigonometry is fdlibm's, as Node's. Where turf loops over thousands of segments or vertices, numpy does the
work: a point's place against a ring takes only exact float arithmetic, which numpy does as JavaScript does, and the
distance to a line is first estimated by numpy for every segment and then computed exactly, as turf would, for
the segments the estimate cannot rule out, so the answer is turf's to the last bit."""

import json
import math
from bisect import bisect_left
from fractions import Fraction
from functools import lru_cache
from pathlib import Path

import numpy as np

from .js_like import js_asin, js_atan2, js_cos, js_sin

EARTH_RADIUS = 63710088e-1
FACTORS = {"kilometers": EARTH_RADIUS / 1e3, "degrees": 360 / (2 * math.pi), "radians": 1}
LAND = Path("node_modules/world-atlas/land-10m.json")


# --- helpers ---------------------------------------------------------------------------------------------------

def degrees_to_radians(degrees):
    """turf's degreesToRadians, which first takes the angle modulo 360 as JavaScript's % does."""
    return math.fmod(degrees, 360) * math.pi / 180


def radians_to_degrees(radians):
    """turf's radiansToDegrees."""
    return math.fmod(radians, 2 * math.pi) * 180 / math.pi


def feature(geometry, properties=None, bbox=None):
    """A GeoJSON Feature as turf's helper makes it."""
    f = {"type": "Feature"}
    if bbox is not None:
        f["bbox"] = bbox
    f["properties"] = properties if properties is not None else {}
    f["geometry"] = geometry
    return f


def line_string(coordinates, properties=None):
    """turf.lineString, which wants two positions at least."""
    if len(coordinates) < 2:
        raise ValueError("coordinates must be an array of two or more positions")
    return feature({"type": "LineString", "coordinates": coordinates}, properties)


def polygon(rings, properties=None):
    """turf.polygon, which wants each ring closed and of four positions at least."""
    for ring in rings:
        if len(ring) < 4:
            raise ValueError("Each LinearRing of a Polygon must have 4 or more Positions.")
        if len(ring[-1]) != len(ring[0]) or any(a != b for a, b in zip(ring[-1], ring[0])):
            raise ValueError("First and last Position are not equivalent.")
    return feature({"type": "Polygon", "coordinates": rings}, properties)


def geometry_of(geojson):
    """invariant's getGeom: a Feature's geometry, else the object itself."""
    return geojson["geometry"] if geojson.get("type") == "Feature" else geojson


# --- measuring -------------------------------------------------------------------------------------------------

def distance(a, b, units="kilometers"):
    """turf.distance: haversine on turf's earth radius."""
    d_lat = degrees_to_radians(b[1] - a[1])
    d_lon = degrees_to_radians(b[0] - a[0])
    lat1, lat2 = degrees_to_radians(a[1]), degrees_to_radians(b[1])
    s_lat, s_lon = js_sin(d_lat / 2), js_sin(d_lon / 2)
    h = s_lat * s_lat + s_lon * s_lon * js_cos(lat1) * js_cos(lat2)
    return 2 * js_atan2(math.sqrt(h), math.sqrt(1 - h)) * FACTORS[units]


def bearing(a, b):
    """turf.bearing, from a to b, in degrees from north."""
    lon1, lon2 = degrees_to_radians(a[0]), degrees_to_radians(b[0])
    lat1, lat2 = degrees_to_radians(a[1]), degrees_to_radians(b[1])
    x = js_sin(lon2 - lon1) * js_cos(lat2)
    y = js_cos(lat1) * js_sin(lat2) - js_sin(lat1) * js_cos(lat2) * js_cos(lon2 - lon1)
    return radians_to_degrees(js_atan2(x, y))


def destination(origin, dist, heading, units="kilometers"):
    """turf.destination: the point dist from origin along the bearing heading, as [lng, lat]."""
    lng1, lat1 = degrees_to_radians(origin[0]), degrees_to_radians(origin[1])
    b = degrees_to_radians(heading)
    r = dist / FACTORS[units]
    lat2 = js_asin(js_sin(lat1) * js_cos(r) + js_cos(lat1) * js_sin(r) * js_cos(b))
    lng2 = lng1 + js_atan2(js_sin(b) * js_sin(r) * js_cos(lat1), js_cos(r) - js_sin(lat1) * js_sin(lat2))
    return [radians_to_degrees(lng2), radians_to_degrees(lat2)]


class Polyline:
    """A LineString's coordinates with the distance travelled to each vertex, for turf.length and turf.along. Both
    sum the segments from the start in the same order, so the sums are computed once."""

    def __init__(self, coords):
        # a position keeps its altitude, which along gives back as turf's point and destination do
        self.coords = [[float(v) for v in c] for c in coords]
        self.travelled = [0.0]
        for a, b in zip(self.coords, self.coords[1:]):
            self.travelled.append(self.travelled[-1] + distance(a, b))

    @property
    def length(self):
        """turf.length in kilometres."""
        return self.travelled[-1]

    def along(self, dist):
        """turf.along: the point dist kilometres along the line, as [lng, lat]."""
        last = len(self.coords) - 1
        i = bisect_left(self.travelled, dist)
        if i > last or (i == last and dist >= self.travelled[i]):
            return self.coords[last]
        overshot = dist - self.travelled[i]
        if not overshot:
            return self.coords[i]
        at = destination(self.coords[i], overshot, bearing(self.coords[i], self.coords[i - 1]) - 180)
        return at + self.coords[i][2:3]


def ring_area(coords):
    """turf's ringArea, in square metres, signed."""
    n = len(coords) - 1
    if n <= 2:
        return 0.0
    total = 0.0
    for i in range(n):
        lower = coords[i]
        middle = coords[0 if i + 1 == n else i + 1]
        upper = coords[(i + 2) % n if i + 2 >= n else i + 2]
        total += (upper[0] * (math.pi / 180) - lower[0] * (math.pi / 180)) * js_sin(middle[1] * (math.pi / 180))
    return total * (EARTH_RADIUS * EARTH_RADIUS / 2)


def area(geojson):
    """turf.area of a Polygon or MultiPolygon, in square metres."""
    geom = geometry_of(geojson)
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    total = 0.0
    for rings in polys:
        part = 0.0
        if rings:
            part += abs(ring_area(rings[0]))
            for ring in rings[1:]:
                part -= abs(ring_area(ring))
        total += part
    return total


# --- walking a GeoJSON object ----------------------------------------------------------------------------------

def _geometries(geojson):
    """meta's geomEach: (geometry, properties, bbox) for each geometry of a FeatureCollection, a Feature, a
    geometry or a GeometryCollection."""
    kind = geojson.get("type")
    if kind == "FeatureCollection":
        items = [(f.get("geometry"), f.get("properties"), f.get("bbox")) for f in geojson["features"]]
    elif kind == "Feature":
        items = [(geojson.get("geometry"), geojson.get("properties"), geojson.get("bbox"))]
    else:
        items = [(geojson, {}, None)]
    for geom, properties, box in items:
        if geom is not None and geom.get("type") == "GeometryCollection":
            for part in geom["geometries"]:
                yield part, properties, box
        else:
            yield geom, properties, box


def flatten(geojson):
    """turf.flatten: the features of single geometries a GeoJSON object holds, as a list."""
    out = []
    multi = {"MultiPoint": "Point", "MultiLineString": "LineString", "MultiPolygon": "Polygon"}
    for geom, properties, box in _geometries(geojson):
        kind = geom and geom.get("type")
        if kind in multi:
            out += [feature({"type": multi[kind], "coordinates": c}, properties) for c in geom["coordinates"]]
        else:
            out.append(feature(geom, properties, box))
    return out


def _extent(coords, depth, box):
    """Widens box to the positions of a coordinates array nested depth deep; a ring may be an n by 2 array."""
    if isinstance(coords, np.ndarray) and coords.ndim == 2:
        if len(coords):
            lo, hi = coords[:, :2].min(axis=0), coords[:, :2].max(axis=0)
            box[:] = [min(box[0], lo[0]), min(box[1], lo[1]), max(box[2], hi[0]), max(box[3], hi[1])]
    elif depth == 0:
        box[:] = [min(box[0], coords[0]), min(box[1], coords[1]), max(box[2], coords[0]), max(box[3], coords[1])]
    else:
        for c in coords:
            _extent(c, depth - 1, box)


_DEPTH = {"Point": 0, "MultiPoint": 1, "LineString": 1, "MultiLineString": 2, "Polygon": 2, "MultiPolygon": 3}


def bbox(geojson):
    """turf.bbox: the object's own bbox where it has one, else [west, south, east, north] of its positions."""
    if geojson.get("bbox") is not None:
        return geojson["bbox"]
    box = [math.inf, math.inf, -math.inf, -math.inf]
    for geom, _, _ in _geometries(geojson):
        if geom is not None:
            _extent(geom["coordinates"], _DEPTH[geom["type"]], box)
    return [float(v) for v in box]


def polygon_to_line(f):
    """turf.polygonToLine, flattened: one LineString feature for each ring of a Polygon or MultiPolygon."""
    geom = geometry_of(f)
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    if geom["type"] not in ("Polygon", "MultiPolygon"):
        raise ValueError("invalid poly")
    return [line_string(ring, f.get("properties")) for rings in polys for ring in rings]


# --- clipping to a box -----------------------------------------------------------------------------------------

def _clip_ring(points, box):
    """bbox-clip's polygonclip, one edge of the box at a time, on an n by 2 array; Sutherland-Hodgman with the
    same arithmetic, so the same points."""
    for edge in (1, 2, 4, 8):
        if not len(points):
            break
        x, y = points[:, 0], points[:, 1]
        outside = {1: x < box[0], 2: (x > box[2]) & ~(x < box[0]), 4: y < box[1], 8: (y > box[3]) & ~(y < box[1])}
        inside = ~outside[edge]
        prev = np.roll(points, 1, axis=0)
        prev_inside = np.roll(inside, 1)
        a, b = prev, points
        with np.errstate(divide="ignore", invalid="ignore"):
            if edge & 8:
                cut = np.column_stack([a[:, 0] + (b[:, 0] - a[:, 0]) * (box[3] - a[:, 1]) / (b[:, 1] - a[:, 1]),
                                       np.full(len(a), float(box[3]))])
            elif edge & 4:
                cut = np.column_stack([a[:, 0] + (b[:, 0] - a[:, 0]) * (box[1] - a[:, 1]) / (b[:, 1] - a[:, 1]),
                                       np.full(len(a), float(box[1]))])
            elif edge & 2:
                cut = np.column_stack([np.full(len(a), float(box[2])),
                                       a[:, 1] + (b[:, 1] - a[:, 1]) * (box[2] - a[:, 0]) / (b[:, 0] - a[:, 0])])
            else:
                cut = np.column_stack([np.full(len(a), float(box[0])),
                                       a[:, 1] + (b[:, 1] - a[:, 1]) * (box[0] - a[:, 0]) / (b[:, 0] - a[:, 0])])
        # each point gives the crossing into or out of the box before it, then itself if it is inside
        slots = np.empty((2 * len(points), 2))
        slots[0::2], slots[1::2] = cut, points
        keep = np.empty(2 * len(points), dtype=bool)
        keep[0::2], keep[1::2] = inside != prev_inside, inside
        points = slots[keep]
    return points


def _clip_polygon(rings, box):
    """bbox-clip's clipPolygon: each ring clipped and closed, a ring of fewer than four positions dropped."""
    out = []
    for ring in rings:
        clipped = _clip_ring(_array(ring), box)
        if len(clipped):
            if clipped[0, 0] != clipped[-1, 0] or clipped[0, 1] != clipped[-1, 1]:
                clipped = np.vstack([clipped, clipped[:1]])
            if len(clipped) >= 4:
                out.append(clipped)
    return out


def bbox_clip(f, box):
    """turf.bboxClip of a Polygon or MultiPolygon feature; its rings come back as n by 2 arrays."""
    geom = geometry_of(f)
    properties = f.get("properties") if f.get("type") == "Feature" else {}
    if geom["type"] == "Polygon":
        return feature({"type": "Polygon", "coordinates": _clip_polygon(geom["coordinates"], box)}, properties)
    if geom["type"] == "MultiPolygon":
        coords = [_clip_polygon(rings, box) for rings in geom["coordinates"]]
        return feature({"type": "MultiPolygon", "coordinates": coords}, properties)
    raise ValueError(f"geometry {geom['type']} not supported")


def _array(ring):
    """A ring as an n by 2 array of floats."""
    if isinstance(ring, np.ndarray):
        return ring[:, :2].astype(float)
    return np.array([[c[0], c[1]] for c in ring], dtype=float).reshape(-1, 2)


# --- a point in a polygon --------------------------------------------------------------------------------------

_CCW_ERRBOUND_A = (3 + 16 * 1.1102230246251565e-16) * 1.1102230246251565e-16


def _pip(x, y, rings):
    """point-in-polygon-hao: True inside or on the edge, False outside. Its orient2d is robust-predicates', whose
    fast sum is kept where its error bound trusts it and computed exactly elsewhere, so only the sign is used."""
    k = 0
    for ring in rings:
        if ring[0][0] != ring[-1][0] and ring[0][1] != ring[-1][1]:
            raise ValueError("First and last coordinates in a ring must be the same")
        u = ring[:, 0] - x
        v = ring[:, 1] - y
        u1, v1, u2, v2 = u[:-1], v[:-1], u[1:], v[1:]
        flat = (v1 == 0) & (v2 == 0)
        if np.any(flat & (((u2 <= 0) & (u1 >= 0)) | ((u1 <= 0) & (u2 >= 0)))):
            return True
        span = ~flat & (((v2 >= 0) & (v1 <= 0)) | ((v2 <= 0) & (v1 >= 0)))
        if not span.any():
            continue
        u1, v1, u2, v2 = u1[span], v1[span], u2[span], v2[span]
        left, right = u2 * v1, u1 * v2
        det = left - right
        sign = np.sign(det)
        doubt = np.abs(det) < _CCW_ERRBOUND_A * np.abs(left + right)
        for i in np.flatnonzero(doubt):
            exact = Fraction(float(u2[i])) * Fraction(float(v1[i])) - Fraction(float(u1[i])) * Fraction(float(v2[i]))
            sign[i] = (exact > 0) - (exact < 0)
        if np.any(sign == 0):
            return True
        k += int(np.count_nonzero(((sign > 0) & (v2 > 0) & (v1 <= 0)) | ((sign < 0) & (v2 <= 0) & (v1 > 0))))
    return k % 2 == 1


def boolean_point_in_polygon(pt, f):
    """turf.booleanPointInPolygon, the edge counting as inside: pt is [lng, lat], f a Polygon or MultiPolygon
    feature or geometry; the feature's own bbox, where it has one, is tested first."""
    geom = geometry_of(f)
    box = f.get("bbox")
    x, y = float(pt[0]), float(pt[1])
    if box is not None and not (box[0] <= x and box[1] <= y and box[2] >= x and box[3] >= y):
        return False
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    return any(_pip(x, y, [_array(r) for r in rings]) for rings in polys)


# --- the distance from a point to a line -----------------------------------------------------------------------

def _vector(lnglat):
    """nearest-point-on-line's lngLatToVector."""
    lat, lng = degrees_to_radians(lnglat[1]), degrees_to_radians(lnglat[0])
    return (js_cos(lat) * js_cos(lng), js_cos(lat) * js_sin(lng), js_sin(lat))


def _dot(a, b):
    """The dot product of two 3-vectors."""
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def _cross(a, b):
    """The cross product of two 3-vectors."""
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def _normalize(v):
    """A 3-vector made one long."""
    mag = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    return (v[0] / mag, v[1] / mag, v[2] / mag)


def _nearest_on_segment(a, b, c):
    """nearest-point-on-line's nearestPointOnSegment: the point of the great-circle segment a-b nearest c."""
    va, vb, vc = _vector(a), _vector(b), _vector(c)
    axis = _cross(va, vb)
    if axis == (0, 0, 0):
        return b if _dot(va, vb) > 0 else c
    target = _cross(axis, vc)
    if target == (0, 0, 0):
        return b
    i1 = _normalize(_cross(target, axis))
    i2 = (-i1[0], -i1[1], -i1[2])
    near = i1 if _dot(vc, i1) > _dot(vc, i2) else i2
    unit = _normalize(axis)
    if _dot(_cross(va, near), unit) >= 0 and _dot(_cross(near, vb), unit) >= 0:
        lat = radians_to_degrees(js_asin(min(max(near[2], -1), 1)))
        return [radians_to_degrees(js_atan2(near[1], near[0])), lat]
    return a if _dot(va, vc) > _dot(vb, vc) else b


def _segment_degrees(p, a, b):
    """point-to-line-distance's distanceToSegment, geodesic: the distance from p to segment a-b in degrees."""
    if b[0] == p[0] and b[1] == p[1]:
        at = b
    elif a[0] == p[0] and a[1] == p[1]:
        at = a
    else:
        at = _nearest_on_segment(a, b, p)
    d = distance(p, at, "degrees")
    return d if d < math.inf else math.inf


def _np_vectors(lng, lat):
    """lngLatToVector in numpy, for the estimate: unit vectors of longitudes and latitudes in degrees."""
    lat, lng = np.fmod(lat, 360) * np.pi / 180, np.fmod(lng, 360) * np.pi / 180
    return np.stack([np.cos(lat) * np.cos(lng), np.cos(lat) * np.sin(lng), np.sin(lat)], axis=-1)


class Segments:
    """Segments ready for pointToLineDistance, as two n by 2 arrays of their ends, with the ends' unit vectors
    for numpy's estimate. The distance to several lines is the least distance to their segments taken together."""

    def __init__(self, starts, ends):
        self.starts, self.ends = starts, ends
        self.a = _np_vectors(starts[:, 0], starts[:, 1])
        self.b = _np_vectors(ends[:, 0], ends[:, 1])

    @classmethod
    def of_lines(cls, lines):
        """The segments of some lines, each a list of coordinates or an n by 2 array."""
        arrays = [_array(line) for line in lines]
        for line in arrays:
            if len(line) < 2:
                raise ValueError("coordinates must be an array of two or more positions")
        if not arrays:
            return cls(np.empty((0, 2)), np.empty((0, 2)))
        return cls(np.vstack([line[:-1] for line in arrays]), np.vstack([line[1:] for line in arrays]))

    def _estimate(self, p):
        """Each segment's distance from p in degrees by turf's method, in numpy's floats."""
        a, b = self.a, self.b
        c = _np_vectors(np.float64(p[0]), np.float64(p[1]))
        axis = np.cross(a, b)
        with np.errstate(divide="ignore", invalid="ignore"):
            inter = np.cross(np.cross(axis, c), axis)
            i1 = inter / np.linalg.norm(inter, axis=1)[:, None]
            near = np.where((i1 @ c > -i1 @ c)[:, None], i1, -i1)
            unit = axis / np.linalg.norm(axis, axis=1)[:, None]
            within = (np.einsum("ij,ij->i", np.cross(a, near), unit) >= 0) & \
                     (np.einsum("ij,ij->i", np.cross(near, b), unit) >= 0)
        end = np.where((a @ c > b @ c)[:, None], a, b)
        at = np.where(within[:, None], near, end)
        # the angle between two unit vectors, by the chord
        chord = np.linalg.norm(at - c, axis=1)
        return 2 * np.arcsin(np.minimum(chord / 2, 1)) * (180 / np.pi)

    def distance(self, p):
        """turf.pointToLineDistance from p, in kilometres, the least over the lines: exact for every segment
        the estimate leaves in, Infinity for no segment."""
        if not len(self.starts):
            return math.inf
        guess = self._estimate(p)
        low = np.nanmin(guess) if not np.all(np.isnan(guess)) else math.inf
        best = math.inf
        pt = [float(p[0]), float(p[1])]
        for i in np.flatnonzero(~(guess > low * (1 + 1e-9) + 1e-12)):
            d = _segment_degrees(pt, self.starts[i].tolist(), self.ends[i].tolist())
            if d < best:
                best = d
        return best / FACTORS["degrees"] * FACTORS["kilometers"]


def Line(coords):
    """The segments of one line."""
    return Segments.of_lines([coords])


# --- two convex polygons ---------------------------------------------------------------------------------------

def intersect_convex(a, b):
    """turf.intersect of two convex Polygon features, whose rings have no holes: the Polygon both cover, or None
    where they share no ground. turf clips with polyclip-ts; for convex rings the answer is the same polygon, its
    crossing points equal to a few units in the last place, which is all the area of it notices."""
    ring_b = b["geometry"]["coordinates"][0][:-1]
    twice = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(ring_b, ring_b[1:] + ring_b[:1]))
    turn = 1 if twice > 0 else -1
    out = a["geometry"]["coordinates"][0][:-1]
    for p, q in zip(ring_b, ring_b[1:] + ring_b[:1]):
        if not out:
            break

        def side(r):
            """How far r lies on the inner side of the edge p-q, negative outside."""
            return turn * ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))

        kept = []
        for r, s in zip(out[-1:] + out[:-1], out):
            if side(s) >= 0:
                if side(r) < 0:
                    kept.append(_crossing(r, s, side(r), side(s)))
                kept.append(s)
            elif side(r) >= 0:
                kept.append(_crossing(r, s, side(r), side(s)))
        out = kept
    if len(out) < 3 or abs(ring_area(out + out[:1])) == 0:
        return None
    return polygon([out + out[:1]])


def _crossing(r, s, side_r, side_s):
    """Where the edge r-s crosses the line on which its ends have the given sides."""
    t = side_r / (side_r - side_s)
    return [r[0] + (s[0] - r[0]) * t, r[1] + (s[1] - r[1]) * t]


# --- Natural Earth -----------------------------------------------------------------------------------------------

def _topojson_feature(topology, name):
    """topojson-client's feature(topology, topology.objects[name]) for a GeometryCollection of polygons: the arcs
    decoded from their quantized deltas and stitched into rings, as a FeatureCollection."""
    scale, translate = topology["transform"]["scale"], topology["transform"]["translate"]

    def decode(arc):
        """An arc's positions from its quantized deltas."""
        x = y = 0
        out = []
        for point in arc:
            x += point[0]
            y += point[1]
            out.append([x * scale[0] + translate[0], y * scale[1] + translate[1]])
        return out

    arcs = [decode(a) for a in topology["arcs"]]

    def ring(indexes):
        """A ring stitched from arcs, a negative index an arc reversed; each arc's first point is the last's end."""
        points = []
        for i in indexes:
            if points:
                points.pop()
            a = arcs[~i if i < 0 else i]
            points += reversed(a) if i < 0 else a
        if len(points) < 2:
            points.append(points[0])
        while len(points) < 4:
            points.append(points[0])
        return points

    def geometry(o):
        """A Polygon or MultiPolygon of arcs as coordinates."""
        if o["type"] == "Polygon":
            return {"type": "Polygon", "coordinates": [ring(r) for r in o["arcs"]]}
        if o["type"] == "MultiPolygon":
            return {"type": "MultiPolygon", "coordinates": [[ring(r) for r in p] for p in o["arcs"]]}
        raise ValueError(f"{o['type']}: only polygons are ported from topojson-client")

    o = topology["objects"][name]
    parts = o["geometries"] if o["type"] == "GeometryCollection" else [o]
    features = [feature(geometry(g), g.get("properties")) for g in parts]
    return {"type": "FeatureCollection", "features": features} if o["type"] == "GeometryCollection" else features[0]


@lru_cache(maxsize=1)
def land_polygons():
    """turf.flatten of Natural Earth's land at 1:10m, each polygon with its rings as arrays and its bbox:
    [(feature, box)]."""
    with open(LAND, encoding="utf-8") as f:
        land = _topojson_feature(json.load(f), "land")
    out = []
    for f in flatten(land):
        f["geometry"]["coordinates"] = [_array(r) for r in f["geometry"]["coordinates"]]
        out.append((f, bbox(f)))
    return out
