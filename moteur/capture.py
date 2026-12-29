#!/usr/bin/env python3
"""Filme une scène du globe image par image (1080×1920, 30 i/s).

Usage :
  python moteur/capture.py SCENE.js stills:0,2.5,6 DOSSIER      # quelques images de contrôle
  python moteur/capture.py SCENE.js video:DUREE DOSSIER         # toutes les images f00000.jpg…
Options (variables d'environnement) :
  FLIST="0-95,260-275"   ne refaire que ces images (rendu partiel)
  ATLAS=50m TEX=4096     finesse des frontières et de la texture
La scène est dans moteur/scenes/ ; elle définit window.seek(t) et window.videoReady.
Le serveur web est lancé ici, sur un port libre : plusieurs rendus peuvent tourner en parallèle.
"""
import functools, http.server, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
FPS = 30


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def serve():
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd.server_address[1]


def parse_flist(s, n):
    if not s:
        return list(range(n))
    out = []
    for part in s.split(","):
        a, _, b = part.partition("-")
        out += list(range(int(a), (int(b) if b else int(a)) + 1))
    return [i for i in out if 0 <= i < n]


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    scene, mode, out = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    port = serve()
    url = f"http://127.0.0.1:{port}/globe.html?capture&atlas={os.environ.get('ATLAS', '50m')}&tex={os.environ.get('TEX', '8192')}&scene={scene}"
    with sync_playwright() as p:
        exe = os.environ.get("CHROME", "/usr/bin/google-chrome")
        b = p.chromium.launch(executable_path=exe if os.path.exists(exe) else None,
                              args=["--no-first-run", "--disable-sync", "--disable-background-networking", "--disable-component-update", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = b.new_page(viewport={"width": 540, "height": 960}, device_scale_factor=2)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
        pg.goto(url)
        try:
            pg.wait_for_function("window.videoReady === true", timeout=240000)
        except Exception:
            sys.exit("la scène ne s'est pas chargée : " + " | ".join(errs[-5:]))
        pg.evaluate("document.fonts.ready")
        if mode.startswith("stills:"):
            for t in [float(x) for x in mode[7:].split(",")]:
                pg.evaluate(f"window.seek({t})")
                pg.screenshot(path=os.path.join(out, f"s{t:07.2f}.jpg"), type="jpeg", quality=90)
            print("images de contrôle :", out)
        elif mode.startswith("video:"):
            n = int(round(float(mode[6:]) * FPS))
            frames = parse_flist(os.environ.get("FLIST", ""), n)
            t0 = time.time()
            for k, i in enumerate(frames):
                pg.evaluate(f"window.seek({i / FPS})")
                pg.screenshot(path=os.path.join(out, f"f{i:05d}.jpg"), type="jpeg", quality=92)
                if k % 60 == 0:
                    print(f"image {i} ({time.time() - t0:.0f} s)", flush=True)
            print(f"{len(frames)} images en {time.time() - t0:.0f} s")
        else:
            sys.exit("mode inconnu : " + mode)
        if errs:
            print("erreurs de la page :", *errs[-5:], sep="\n  ", file=sys.stderr)
        b.close()


if __name__ == "__main__":
    main()
