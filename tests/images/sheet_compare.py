"""Compares a sheet drawn by a script with sharp and the same sheet drawn by its port with Pillow. Their PNG bytes
cannot match, so a sheet is compared by its size, its labels and its thumbnails:

- the size is the same to the pixel;
- each label strip of the script's sheet equals, to the pixel, the strip sharp draws for the label text the port
  reports for that tile, so the port's labels, their order and their places are the script's;
- each thumbnail of the port is within TOLERANCE of the script's in the mean absolute difference of its channels,
  and nearer to it than to the script's thumbnail of any other picture on the sheet. sharp and Pillow resample
  with Lanczos both, at the same size, from the same colours; they differ where sharp has libjpeg read a JPEG at a
  fraction of its size, by up to 7 levels on the book's photos, while two different pictures of a sheet lie 25
  levels apart and more."""

import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[2]
TOLERANCE = 10.0  # of 255, the mean over a thumbnail's box and its three channels
BACKGROUND = (0xF4, 0xF2, 0xEC)

RENDER = """
import fs from 'fs';
import sharp from 'sharp';
const jobs = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
for (const j of jobs) {
  await sharp({ create: { width: j.width, height: j.height, channels: 3, background: '#f4f2ec' } })
    .composite([{ input: Buffer.from(j.svg), left: 0, top: 0 }]).png().toFile(j.out);
}
"""


def strips(svgs, width, height, folder):
    """The strips sharp draws for label SVGs, on the sheet's background, as arrays."""
    folder.mkdir(parents=True, exist_ok=True)
    jobs = [{"svg": svg, "width": width, "height": height, "out": str(folder / f"{i}.png")}
            for i, svg in enumerate(svgs)]
    (folder / "jobs.json").write_text(json.dumps(jobs))
    subprocess.run(["node", "--input-type=module", "-e", RENDER, str(folder / "jobs.json")], cwd=REPO, check=True)
    return [np.asarray(Image.open(j["out"]).convert("RGB"), dtype=np.int16) for j in jobs]


def pixels(file):
    """A PNG as an array of RGB levels."""
    return np.asarray(Image.open(file).convert("RGB"), dtype=np.int16)


def picture(tile):
    """What a tile shows: its image id on a contact sheet, its file on a candidate sheet."""
    return tile.get("id", tile.get("file"))


def compare(node_png, port_png, tiles, grid, svg, folder):
    """Asserts that the port's sheet is the script's: grid is (tile width, tile height without its label, label
    height, columns), svg gives a label's SVG for its text, tiles the port's layout with label and picture."""
    w, h, label, cols = grid
    node, port = pixels(node_png), pixels(port_png)
    assert node.shape == port.shape
    drawn = strips([svg(t["label"]) for t in tiles], w, label, folder)
    boxes = []
    for i, t in enumerate(tiles):
        left, top = (i % cols) * w, (i // cols) * (h + label)
        assert np.array_equal(node[top + h:top + h + label, left:left + w], drawn[i]), f"label {i}: {t['label']}"
        box = (slice(top + 4, top + h - 4), slice(left + 4, left + w - 4))
        if not t["picture"]:
            assert (node[box] == BACKGROUND).all() and (port[box] == BACKGROUND).all(), f"tile {i} is no label alone"
            continue
        boxes.append((i, node[box], port[box]))
    for i, theirs, mine in boxes:
        near = np.abs(mine - theirs).mean()
        assert near < TOLERANCE, f"tile {i} differs by {near:.2f}"
        for j, other, _ in boxes:
            # another tile may hold the same picture, which a story shows on two pages
            if picture(tiles[j]) != picture(tiles[i]):
                apart = np.abs(mine - other).mean()
                # two ids may name one file, whose tiles are then alike to the pixel
                assert apart >= near, f"tile {i} is {apart:.2f} from tile {j}, {near:.2f} from its own"
    return len(boxes)
