"""Tests de l'automatisation avec des API simulées (aucun appel réseau).

    python -m unittest tests/test_automation.py -v
"""
from __future__ import annotations

import json
import os
import shutil
import sys
import tempfile
import unittest
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import facebook  # noqa: E402
import gh  # noqa: E402
import ig_api  # noqa: E402
import reels  # noqa: E402
import remind  # noqa: E402
import tiktok  # noqa: E402

ENV = {"META_ACCESS_TOKEN": "tok", "IG_USER_ID": "1784", "FB_PAGE_ID": "999", "PUBLIC_BASE_URL": "https://x.github.io/lsg",
       "GITHUB_REPOSITORY": "x/lsg", "GITHUB_TOKEN": "gh", "GITHUB_REPOSITORY_OWNER": "x",
       "TIKTOK_CLIENT_KEY": "ck", "TIKTOK_CLIENT_SECRET": "cs", "TIKTOK_REFRESH_TOKEN": "r1"}


class FakeMeta:
    def __init__(self):
        self.calls, self.n = [], 0

    def __call__(self, req):
        url, method = req.full_url, req.get_method()
        q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(url).query))
        body = dict(urllib.parse.parse_qsl(req.data.decode())) if req.data else {}
        path = urllib.parse.urlparse(url).path
        self.calls.append((method, path, {**q, **body}, dict(req.headers)))
        self.n += 1
        if path.endswith("/ig_audio"):
            return {"data": [{"audio_id": 11, "title": "Court", "duration_in_ms": 5000},
                             {"audio_id": 21, "title": "Lo-fi", "display_artist": "A", "duration_in_ms": 30000, "on_platform_audio_preview_link": "https://ig/a"},
                             {"audio_id": 22, "title": "Piano", "display_artist": "B", "duration_in_ms": 40000},
                             {"audio_id": 23, "title": "Calme", "display_artist": "C", "duration_in_ms": 25000}]}
        if path.endswith("/media_publish"):
            return {"id": "M1"}
        if path.endswith("/media"):
            return {"id": f"C{self.n}"}
        if q.get("fields") == "status_code":
            return {"status_code": "FINISHED"}
        if q.get("fields") == "permalink,timestamp":
            return {"permalink": "https://instagram.com/p/abc", "timestamp": "2026-12-04T20:00:00+0000"}
        if q.get("fields") == "access_token":
            return {"access_token": "PAGE"}
        if path.endswith("/photos"):
            return {"id": f"P{self.n}"}
        if path.endswith("/feed"):
            return {"id": "999_1"}
        if path.endswith("/video_reels"):
            return {"video_id": "V1"} if body.get("upload_phase") == "start" else {"success": True}
        if "rupload" in url:
            return {"success": True}
        if q.get("fields") == "status":
            return {"status": {"video_status": "upload_complete"}}
        raise AssertionError(f"appel inattendu {method} {url}")


class FakeGH:
    def __init__(self, comments=None):
        self.issues, self.comments_out, self.closed, self._c = [], [], [], comments or []

    def __call__(self, req):
        url, method = req.full_url, req.get_method()
        if method == "POST" and url.endswith("/issues"):
            self.issues.append(json.loads(req.data))
            return {"number": 7, "html_url": "https://github.com/x/lsg/issues/7"}
        if method == "GET" and "/comments" in url:
            return self._c
        if method == "POST" and "/comments" in url:
            self.comments_out.append(json.loads(req.data)["body"])
            return {}
        if method == "PATCH":
            self.closed.append(url)
            return {}
        raise AssertionError(url)


class FakeTT:
    def __init__(self):
        self.calls = []

    def __call__(self, req):
        self.calls.append((req.get_method(), req.full_url, dict(req.headers)))
        if req.full_url.endswith("/oauth/token/"):
            return {"access_token": "AT", "refresh_token": "r2", "expires_in": 7200}
        if req.full_url.endswith("/inbox/video/init/"):
            return {"data": {"publish_id": "PUB1", "upload_url": "https://upload.tiktok/x?sig=1"}, "error": {"code": "ok"}}
        if req.full_url.startswith("https://upload.tiktok/"):
            return {}
        raise AssertionError(req.full_url)


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.old_env = dict(os.environ)
        os.environ.update(ENV)
        os.environ.pop("DRY_RUN", None)
        ig_api._PAGE_TOKEN = None
        self.meta, self.gh = FakeMeta(), FakeGH()
        ig_api._send, gh._send = self.meta, self.gh
        ig_api.time.sleep = lambda s: None
        self.posts = self.tmp / "posts.json"
        shutil.copy(ROOT / "content/posts.json", self.posts)

    def tearDown(self):
        os.environ.clear()
        os.environ.update(self.old_env)
        shutil.rmtree(self.tmp)


class TestMeta(Base):
    def test_carousel(self):
        res = ig_api.publish_carousel([f"https://x/{i}.jpg" for i in range(5)], "Légende", "alt")
        self.assertEqual(res["media_id"], "M1")
        car = [c for c in self.meta.calls if c[2].get("media_type") == "CAROUSEL"][0]
        self.assertEqual(len(car[2]["children"].split(",")), 5)
        self.assertTrue(all("graph.facebook.com" not in c[1] for c in self.meta.calls))  # chemin seul
        self.assertTrue(all(c[1].startswith("/v25.0/") for c in self.meta.calls))

    def test_audio_and_reel(self):
        tracks = ig_api.search_audio(3)
        self.assertEqual([t["audio_id"] for t in tracks], ["21", "22", "23"])  # le morceau de 5 s est écarté
        ig_api.publish_reel("https://x/r.mp4", "cap", "22")
        reel = [c for c in self.meta.calls if c[2].get("media_type") == "REELS"][0]
        self.assertEqual(json.loads(reel[2]["audio_configuration"]), {"audio_id": "22", "audio_volume": 100, "video_volume": 0})

    def test_facebook_reel(self):
        ig_api.fb_reel("https://x/r.mp4", "desc")
        up = [c for c in self.meta.calls if "video-upload" in c[1]][0]
        self.assertEqual(up[3].get("File_url"), "https://x/r.mp4")
        self.assertEqual(up[3].get("Authorization"), "OAuth PAGE")


class TestReels(Base):
    def setUp(self):
        super().setUp()
        self.plan = self.tmp / "reels.json"
        shutil.copy(ROOT / "content/reels.json", self.plan)
        reels.PLAN, reels.POSTS, reels.METRICS = self.plan, self.posts, self.tmp / "metrics.csv"
        (self.tmp / "metrics.csv").write_text(
            "collected_at,post_id,pillar,media_id,hours_live,reach,views,likes,comments,shares,saved,total_interactions,follows,profile_visits\n"
            "2026-12-04T05:17,003,echelle,a,35,1000,1500,50,5,10,20,,,\n"
            "2026-12-04T05:17,005,mytho,b,33,800,1200,40,9,24,8,,,\n"
            "2026-12-04T05:17,001,echelle,c,32,1200,1700,60,4,12,30,,,\n")

    def test_prepare_then_publish(self):
        os.environ["FAKE_NOW"] = "2026-12-04T12:10:00+01:00"
        reels.main()
        slot = json.loads(self.plan.read_text())["slots"][0]
        self.assertEqual(slot["post_id"], "005")      # meilleur ratio envois/portée : 24/800
        self.assertEqual(slot["status"], "prepared")
        self.assertEqual(len(slot["tracks"]), 3)
        self.assertIn("réponds `1`, `2` ou `3`", self.gh.issues[0]["body"])
        os.environ["FAKE_NOW"] = "2026-12-04T19:00:00+01:00"   # trop tôt : rien
        reels.main()
        self.assertFalse(any(c[2].get("media_type") == "REELS" for c in self.meta.calls))
        self.gh._c = [{"user": {"login": "intrus"}, "body": "3"}, {"user": {"login": "x"}, "body": "Je prends la 2 !"}]
        os.environ["FAKE_NOW"] = "2026-12-04T21:07:00+01:00"
        reels.main()
        slot = json.loads(self.plan.read_text())["slots"][0]
        self.assertEqual(slot["status"], "published")
        self.assertEqual(slot["audio_id"], "22")
        reel = [c for c in self.meta.calls if c[2].get("media_type") == "REELS"][0]
        self.assertTrue(reel[2]["video_url"].endswith("/output/005/reel-boucle.mp4"))
        self.assertTrue(self.gh.closed)
        # le lendemain, le 005 n'est plus candidat
        os.environ["FAKE_NOW"] = "2026-12-05T12:10:00+01:00"
        reels.main()
        self.assertEqual(json.loads(self.plan.read_text())["slots"][1]["post_id"], "001")

    def test_zero_cancels(self):
        os.environ["FAKE_NOW"] = "2026-12-04T12:10:00+01:00"
        reels.main()
        self.gh._c = [{"user": {"login": "x"}, "body": "0"}]
        os.environ["FAKE_NOW"] = "2026-12-04T21:07:00+01:00"
        reels.main()
        self.assertEqual(json.loads(self.plan.read_text())["slots"][0]["status"], "skipped")

    def test_manual_without_meta(self):
        os.environ.pop("META_ACCESS_TOKEN")
        os.environ["FAKE_NOW"] = "2026-12-04T12:10:00+01:00"
        reels.main()
        self.assertEqual(json.loads(self.plan.read_text())["slots"][0]["status"], "manual")
        self.assertIn("à la main", self.gh.issues[0]["body"])


class TestFacebook(Base):
    def test_next_morning(self):
        data = json.loads(self.posts.read_text())
        for p in data["posts"]:
            if p["id"] in ("003", "005"):
                p["status"] = "published"
        self.posts.write_text(json.dumps(data))
        facebook.POSTS = self.posts
        os.environ["FAKE_NOW"] = "2026-12-03T08:30:00+01:00"
        facebook.main()
        feed = [c for c in self.meta.calls if c[1].endswith("/feed")][0]
        self.assertIn("attached_media[4]", feed[2])
        self.assertNotIn("#", feed[2]["message"])
        out = {p["id"]: p for p in json.loads(self.posts.read_text())["posts"]}
        self.assertEqual(out["003"]["fb_post_id"], "999_1")   # 1 seul par passage
        self.assertNotIn("fb_post_id", out["005"])


class TestRemindTikTok(Base):
    def test_draft_and_issue(self):
        tt = FakeTT()
        tiktok._send = tt
        tiktok.NEW_REFRESH = self.tmp / ".tiktok_refresh"
        data = json.loads(self.posts.read_text())
        for p in data["posts"]:          # état propre, quel que soit le posts.json du dépôt
            p.pop("reminded_at", None)
            if p["id"] == "003":
                p["publish_at"] = "2026-12-02T18:00:00+01:00"
        self.posts.write_text(json.dumps(data))
        remind.POSTS = self.posts
        os.environ["FAKE_NOW"] = "2026-12-02T18:01:00+01:00"
        remind.main()
        self.assertEqual(len(self.gh.issues), 1)
        body = self.gh.issues[0]["body"]
        self.assertIn("#p003", body)
        self.assertIn("brouillon envoyé", body)
        self.assertEqual((self.tmp / ".tiktok_refresh").read_text(), "r2")
        put = [c for c in tt.calls if c[0] == "PUT"][0]
        self.assertTrue(put[2]["Content-range"].startswith("bytes 0-"))
        self.assertEqual(json.loads(self.posts.read_text())["posts"][2]["id"], "003")
        self.assertTrue(next(p for p in json.loads(self.posts.read_text())["posts"] if p["id"] == "003").get("reminded_at"))


if __name__ == "__main__":
    unittest.main()
