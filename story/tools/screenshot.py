"""Screenshots story pages in headless Chrome through the DevTools protocol and prints the pages' console errors.

    uv run python -m story.tools.screenshot <story url> <out dir> <page id> [page id ...]

Env: SHOT_W/SHOT_H (1400x900), SHOT_WAIT ms after each page change (6000), SHOT_SCHEME light|dark (dark),
SHOT_LANG to show the pages in another of the story's languages,
SHOT_HOVER=<lon>,<lat> to point the mouse at that place first, which shows a battle unit's hover label,
SHOT_TEXT=1 to open each page's Text view before its capture, where a phone shows a battle card.
SHOT_EVAL=<expression> to print what it gives on each page, such as the map's bounds: window.__MAP is the map.
SHOT_POINT=<marker id> to point at that marker as its name in the text does, which brings it forward where another
icon covers it. The capture is then <page id>-point-<marker id>.png.
The browser is CHROME_PATH where it is set, else the first found of Chrome on macOS, google-chrome and chromium
on Linux, and Playwright's Chromium under /opt/pw-browsers. It runs without its sandbox as root, as in a container.

It is the port of `scripts/screenshot.mjs` and speaks the same DevTools protocol over a web socket, with the
`websockets` package that Winslow already brings, so it needs no Playwright. Messages that arrive while it waits,
the pages' console errors and exceptions, are read and printed during each wait.
"""

import base64
import json
import os
import random
import shutil
import signal
import subprocess
import sys
import tempfile
import time
import traceback
import urllib.request
from pathlib import Path

from websockets.sync.client import connect

USAGE = "usage: uv run python -m story.tools.screenshot <story url> <out dir> <page id> [page id ...]"

# the map lives inside the engine since the kitap split: keep a handle on it as maplibregl makes it, for SHOT_HOVER
KEEP_MAP = (
    "(() => { let ml; Object.defineProperty(window, 'maplibregl', { configurable: true, get: () => ml, "
    "set: v => { const M = v.Map; v.Map = class extends M { constructor(o) { super(o); window.__MAP = this; } }; "
    "ml = v; } }); })()"
)


class Exit(Exception):
    """Ends the run with a code, after what it prints."""

    def __init__(self, code):
        super().__init__(code)
        self.code = code


def out(text):
    print(text, flush=True)


def err(text):
    print(text, file=sys.stderr, flush=True)


def env_number(name, default):
    """The whole number an environment variable gives, the default where it is unset or blank."""
    text = os.environ.get(name, "").strip()
    if not text:
        return default
    try:
        return int(text)
    except ValueError:
        err(f"{name}={text}: not a whole number")
        raise Exit(2)


def text_of(value):
    """A console argument as printed: a string as it is, any other value as JSON."""
    return value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)


def browser():
    """The browser to run: CHROME_PATH, else the first found of the usual places."""
    if os.environ.get("CHROME_PATH"):
        return os.environ["CHROME_PATH"]
    fixed = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome",
             "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"]
    playwright = []
    if os.path.exists("/opt/pw-browsers"):
        folders = sorted((d for d in os.listdir("/opt/pw-browsers") if d.startswith("chromium")), reverse=True)
        playwright = [os.path.join("/opt/pw-browsers", d, f) for d in folders
                      for f in ("chrome-linux/chrome", "chrome-linux64/chrome")]
    found = next((f for f in fixed + playwright if os.path.exists(f)), None)
    if found:
        return found
    for name in ("google-chrome", "chromium", "chromium-browser"):
        which = shutil.which(name)
        if which:
            return which
    err("no Chrome or Chromium found: set CHROME_PATH to the browser to run")
    raise Exit(2)


class Page:
    """One page of the browser over the DevTools protocol: commands sent one at a time, events printed as read."""

    def __init__(self, ws):
        self.ws = ws
        self.seq = 0

    def handle(self, message):
        m = json.loads(message)
        method = m.get("method")
        if method == "Runtime.exceptionThrown":
            details = m["params"]["exceptionDetails"]
            description = (details.get("exception") or {}).get("description")
            out(f"  exception: {description.split(chr(10))[0] if description is not None else details.get('text')}")
        if method == "Runtime.consoleAPICalled" and m["params"]["type"] in ("error", "warning"):
            words = " ".join(text_of(a["value"] if a.get("value") is not None else a.get("description"))
                             for a in m["params"]["args"])
            out(f"  console.{m['params']['type']}: {words[:300]}")
        return m

    def send(self, method, params=None):
        self.seq += 1
        mine = self.seq
        self.ws.send(json.dumps({"id": mine, "method": method, "params": params or {}}))
        while True:
            m = self.handle(self.ws.recv())
            if m.get("id") == mine:
                return m

    def sleep(self, ms):
        """Waits, and prints the events that come in meanwhile."""
        until = time.monotonic() + ms / 1000
        while (left := until - time.monotonic()) > 0:
            try:
                self.handle(self.ws.recv(timeout=left))
            except TimeoutError:
                break

    def evaluate(self, expression):
        result = self.send("Runtime.evaluate", {"expression": expression, "returnByValue": True})["result"]["result"]
        return result.get("value", Undefined)


class _Undefined:
    def __bool__(self):
        return False


Undefined = _Undefined()


def run(argv):
    args = argv[1:]
    base, target_dir, ids = (args + [None, None])[0], (args + [None, None])[1], args[2:]
    if not ids:
        err(USAGE)
        raise Exit(2)
    width, height = env_number("SHOT_W", 1400), env_number("SHOT_H", 900)
    wait, port = env_number("SHOT_WAIT", 6000), 9300 + random.randrange(500)
    Path(target_dir).mkdir(parents=True, exist_ok=True)
    profile = tempfile.mkdtemp(prefix="cdp-profile-")
    as_root = ["--no-sandbox"] if hasattr(os, "getuid") and os.getuid() == 0 else []
    command = [browser(), "--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", *as_root,
               f"--remote-debugging-port={port}", f"--user-data-dir={profile}", f"--window-size={width},{height}",
               "--hide-scrollbars", "about:blank"]
    chrome = None

    # the browser ends with this run however it ends: a finished run, an error, a timeout or a signal
    def close():
        if chrome is not None:
            try:
                chrome.kill()
                chrome.wait(5)
            except Exception:
                pass
        shutil.rmtree(profile, ignore_errors=True)

    def on_signal(number, frame):
        close()
        os._exit(130)

    for name in ("SIGINT", "SIGTERM", "SIGHUP"):
        signal.signal(getattr(signal, name), on_signal)
    try:
        try:
            chrome = subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                                      stderr=subprocess.DEVNULL)
        except OSError as error:
            code = {2: "ENOENT", 13: "EACCES"}.get(error.errno, error.strerror)
            err(f"the browser did not start: spawn {command[0]} {code}")
            raise Exit(2)
        return shoot(base, target_dir, ids, width, height, wait, port)
    finally:
        close()


def shoot(base, target_dir, ids, width, height, wait, port):
    target = None
    for _ in range(50):
        time.sleep(0.2)
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json", timeout=2) as response:
                target = next((t for t in json.load(response) if t.get("type") == "page"), None)
        except Exception:
            pass
        if target:
            break
    if not target:
        err("the browser gave no page within 10 s")
        raise Exit(1)
    with connect(target["webSocketDebuggerUrl"], max_size=None, open_timeout=None, ping_interval=None) as ws:
        return capture(Page(ws), base, target_dir, ids, width, height, wait)


def capture(page, base, target_dir, ids, width, height, wait):
    env = os.environ
    page.send("Runtime.enable")
    page.send("Page.enable")
    page.send("Page.bringToFront")
    page.send("Emulation.setFocusEmulationEnabled", {"enabled": True})
    page.send("Emulation.setDeviceMetricsOverride",
              {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False})
    page.send("Emulation.setEmulatedMedia",
              {"features": [{"name": "prefers-color-scheme", "value": env.get("SHOT_SCHEME", "dark")}]})
    page.send("Page.addScriptToEvaluateOnNewDocument", {"source": KEEP_MAP})
    # the story loads once, then the page's own go() steps to each page in place
    page.send("Page.navigate", {"url": base})

    def stop(message):
        err(message)
        raise Exit(1)

    # a cold start, or harita dev rebuilding after an edit, takes a while: wait until the story's pages are defined,
    # up to 90 s
    loaded = False
    for _ in range(180):
        page.sleep(500)
        loaded = page.evaluate("typeof PAGES !== 'undefined' && PAGES.length > 0")
        if loaded:
            break
    if not loaded:
        stop(f"{base} showed no story within 90 s. Check that the address is a story and that harita dev has "
             "finished building.")
    page.sleep(1000)
    lang = env.get("SHOT_LANG")
    if lang:
        langs = page.evaluate("B.languages")
        if lang not in langs:
            stop(f"SHOT_LANG={lang}: the story's languages are {', '.join(str(x) for x in langs)}")
        page.evaluate(f"setLang({json.dumps(lang, ensure_ascii=False)})")
    point = env.get("SHOT_POINT")
    for id in ids:
        found = page.evaluate(f"(i => {{ if (i >= 0) go(i); return i >= 0; }})"
                              f"(PAGES.findIndex(p => p.id === {json.dumps(id, ensure_ascii=False)}))")
        if not found:
            out(f"no page {id}")
            continue
        page.sleep(wait)
        if env.get("SHOT_TEXT"):
            opened = page.evaluate("(b => { b?.click(); return !!b; })([...document.querySelectorAll('button')]"
                                   ".find(b => b.textContent.trim() === 'Text'))")
            if not opened:
                out(f"  {id}: no Text button on this page at {width}x{height}")
            page.sleep(2500)
        if env.get("SHOT_HOVER"):
            expression = ("(() => { const r = window.__MAP.getContainer().getBoundingClientRect(), "
                          f"p = window.__MAP.project([{env['SHOT_HOVER']}]); return [r.left + p.x, r.top + p.y]; }})()")
            x, y = page.evaluate(expression)
            for d in (8, 0):
                page.send("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": x + d, "y": y + d})
                page.sleep(400)
        if point:
            # as pointing at the marker's name in the text does: the marker comes forward where another icon covers it
            page.evaluate(f"V.point?.({json.dumps(point, ensure_ascii=False)}, true)")
            page.sleep(600)
        if env.get("SHOT_EVAL"):
            value = page.evaluate(env["SHOT_EVAL"])
            shown = "undefined" if value is Undefined else json.dumps(value, ensure_ascii=False, separators=(",", ":"))
            out(f"  {id}: {shown}")
        shot = page.send("Page.captureScreenshot", {"format": "png"})
        name = id + (f"-point-{point}" if point else "") + ".png"
        Path(target_dir, name).write_bytes(base64.b64decode(shot["result"]["data"]))
        out(f"shot {id}")
    return 0


def main(argv=None):
    try:
        return run(argv or sys.argv)
    except Exit as done:
        return done.code
    except Exception:
        err(traceback.format_exc().rstrip())
        return 1


if __name__ == "__main__":
    sys.exit(main())
