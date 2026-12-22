"""Publish Post Desk items to Instagram, and optionally its linked Facebook Page, with Meta's official API.

The access token is never here. A Meta System User token is saved as a network secret on the
cloud environment and the proxy adds it to requests for graph.facebook.com and rupload.facebook.com.

usage:
  publish.py accounts
  publish.py post JOB.json [--dry-run]

JOB.json: {"account": "username", "mode": "normal|trial|story", "graduation": "SS_PERFORMANCE|MANUAL",
           "facebook": true, "caption": "...", "files": ["/abs/one.mp4", "/abs/two.jpg"]}

Prints one JSON object on the last line. --dry-run uploads and lets Instagram process the media
but never calls media_publish, so nothing appears on the account.
"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request, uuid

API = "v27.0"
GRAPH = f"https://graph.facebook.com/{API}"
RUPLOAD = f"https://rupload.facebook.com/ig-api-upload/{API}"
BLOCKED = {"moneytheory.co"}  # the owner doesn't want Post Desk to use these, even if the token can


class Fail(Exception):
    pass


def call(method, url, fields=None, body=None, headers=None, timeout=300):
    if fields and method != "POST":
        url += "?" + urllib.parse.urlencode(fields)
    elif fields:
        body = urllib.parse.urlencode(fields).encode()
    req = urllib.request.Request(url, data=body, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        try:
            err = json.loads(raw).get("error", {})
            msg = err.get("error_user_msg") or err.get("message") or raw[:300]
        except ValueError:
            msg = raw[:300]
        raise Fail(f"Meta said (HTTP {e.code}): {msg}")
    except urllib.error.URLError as e:
        raise Fail(f"Could not reach Meta: {e.reason}")


def multipart(fields, name, path, ctype):
    b = uuid.uuid4().hex
    out = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()]
    out.append(f'--{b}\r\nContent-Disposition: form-data; name="{name}"; filename="upload"\r\nContent-Type: {ctype}\r\n\r\n'.encode())
    out += [open(path, "rb").read(), f"\r\n--{b}--\r\n".encode()]
    return b"".join(out), {"Content-Type": f"multipart/form-data; boundary={b}"}


def pages():
    out, after = [], None
    while True:
        q = {"fields": "id,name,access_token,instagram_business_account{id,username,followers_count}", "limit": 100}
        if after:
            q["after"] = after
        r = call("GET", f"{GRAPH}/me/accounts", q)
        out += [p for p in r.get("data", []) if (p.get("instagram_business_account") or {}).get("username") not in BLOCKED | {None}]
        after = r.get("paging", {}).get("cursors", {}).get("after") if r.get("paging", {}).get("next") else None
        if not after:
            return out


def wait(cid, tries=60):
    for _ in range(tries):
        st = call("GET", f"{GRAPH}/{cid}", {"fields": "status_code,status"})
        if st.get("status_code") in ("FINISHED", "PUBLISHED"):
            return
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            raise Fail(f"Instagram could not process the file: {st.get('status', st['status_code'])}")
        time.sleep(10)
    raise Fail("Instagram took too long to process the file")


class Poster:
    def __init__(self, page):
        self.page, self.token = page["id"], page["access_token"]
        self.ig = page["instagram_business_account"]["id"]
        self.temp = []  # unpublished Facebook copies to delete afterwards

    def container(self, fields):
        return call("POST", f"{GRAPH}/{self.ig}/media", fields)["id"]

    def video(self, path, fields):
        """Direct upload first; if that fails, hand Instagram a link to an unpublished Page copy."""
        try:
            cid = self.container({**fields, "upload_type": "resumable"})
            size = os.path.getsize(path)
            with open(path, "rb") as f:
                call("POST", f"{RUPLOAD}/{cid}", body=f.read(), timeout=900,
                     headers={"offset": "0", "file_size": str(size), "Content-Type": "application/octet-stream"})
            wait(cid)
            return cid
        except Fail as e:
            print("direct upload failed, using a link instead:", e, file=sys.stderr)
        body, hdr = multipart({"access_token": self.token, "published": "false"}, "source", path, "video/mp4")
        vid = call("POST", f"{GRAPH}/{self.page}/videos", body=body, headers=hdr, timeout=900)["id"]
        self.temp.append(vid)
        for _ in range(60):
            v = call("GET", f"{GRAPH}/{vid}", {"fields": "status,source", "access_token": self.token})
            state = v.get("status", {}).get("video_status")
            if state == "ready" and v.get("source"):
                break
            if state == "error":
                raise Fail("Facebook could not process the video")
            time.sleep(10)
        else:
            raise Fail("Facebook took too long to process the video")
        cid = self.container({**fields, "video_url": v["source"]})
        wait(cid)
        return cid

    def image(self, path, fields):
        """Instagram only takes images by link, so use an unpublished Page photo as the link."""
        body, hdr = multipart({"access_token": self.token, "published": "false", "temporary": "true"}, "source", path, "image/jpeg")
        pid = call("POST", f"{GRAPH}/{self.page}/photos", body=body, headers=hdr)["id"]
        self.temp.append(pid)
        img = call("GET", f"{GRAPH}/{pid}", {"fields": "images", "access_token": self.token})["images"]
        cid = self.container({**fields, "image_url": max(img, key=lambda i: i["width"])["source"]})
        wait(cid)
        return cid

    def add(self, path, video_fields, image_fields):
        if path.lower().endswith(".mp4"):
            return self.video(path, video_fields)
        return self.image(path, image_fields)

    def upload(self, kind, path, fields):
        body, hdr = multipart({"access_token": self.token, **fields}, "source", path, "video/mp4" if kind == "videos" else "image/jpeg")
        return call("POST", f"{GRAPH}/{self.page}/{kind}", body=body, headers=hdr, timeout=900)

    def facebook(self, files, cap, publish=True):
        """Post to the linked Page. With publish=False the upload stays hidden and is deleted afterwards."""
        flag = {"published": "true" if publish else "false"}
        if len(files) > 1:
            ids = [self.upload("photos", f, {"published": "false"})["id"] for f in files]
            if not publish:
                self.temp += ids
                return ""
            media = {f"attached_media[{i}]": json.dumps({"media_fbid": x}) for i, x in enumerate(ids)}
            pid = call("POST", f"{GRAPH}/{self.page}/feed", {"message": cap, "access_token": self.token, **media})["id"]
        elif files[0].lower().endswith(".mp4"):
            pid = self.upload("videos", files[0], {"description": cap, **flag})["id"]
        else:
            r = self.upload("photos", files[0], {"caption": cap, **flag})
            pid = r.get("post_id") or r["id"]
        if not publish:
            self.temp.append(pid)
            return ""
        try:
            url = call("GET", f"{GRAPH}/{pid}", {"fields": "permalink_url", "access_token": self.token}).get("permalink_url", "")
        except Fail:  # it is live: only the link is missing
            return ""
        return "https://www.facebook.com" + url if url.startswith("/") else url

    def cleanup(self):
        for i in self.temp:
            try:
                call("DELETE", f"{GRAPH}/{i}", {"access_token": self.token})
            except Fail as e:
                print("could not delete temporary copy", i, e, file=sys.stderr)


def post(job, dry):
    files, mode, cap = job["files"], job["mode"], job.get("caption", "")
    if mode not in ("normal", "trial", "story"):
        raise Fail(f"Unknown post type {mode!r}")
    if not files or any(not f.lower().endswith((".mp4", ".jpg", ".jpeg")) for f in files):
        raise Fail("Files must be MP4 or JPEG")
    if mode == "trial" and (len(files) != 1 or not files[0].lower().endswith(".mp4")):
        raise Fail("A trial reel must be exactly one video")
    if mode == "story" and len(files) != 1:
        raise Fail("A story must be exactly one file")
    fb = bool(job.get("facebook"))
    if fb and (mode != "normal" or (len(files) > 1 and any(f.lower().endswith(".mp4") for f in files))):
        raise Fail("Facebook here takes one video, one photo or several photos, as a normal post")
    if len(files) > 10:
        raise Fail("A carousel can hold at most 10 files here")
    page = next((p for p in pages() if p["instagram_business_account"].get("username") == job["account"]), None)
    if not page:
        raise Fail(f"This Meta token cannot post to @{job['account']}")
    p = Poster(page)
    try:
        if mode == "story":
            f = {"media_type": "STORIES"}
            cid = p.add(files[0], f, f)
        elif len(files) > 1:
            kids = [p.add(x, {"media_type": "VIDEO", "is_carousel_item": "true"}, {"is_carousel_item": "true"}) for x in files]
            cid = p.container({"media_type": "CAROUSEL", "children": ",".join(kids), "caption": cap})
            wait(cid)
        else:
            reel = {"media_type": "REELS", "caption": cap}
            if mode == "trial":
                g = job.get("graduation") or "SS_PERFORMANCE"
                if g not in ("SS_PERFORMANCE", "MANUAL"):
                    raise Fail(f"Unknown trial setting {g!r}")
                reel["trial_params"] = json.dumps({"graduation_strategy": g})
            else:
                reel["share_to_feed"] = "true"
            cid = p.add(files[0], reel, {"caption": cap})
        if dry:
            if fb:
                p.facebook(files, cap, publish=False)
            return {"ok": True, "dry_run": True, "container": cid, "facebook_checked": fb}
        try:
            mid = call("POST", f"{GRAPH}/{p.ig}/media_publish", {"creation_id": cid})["id"]
        except Exception as e:  # Meta may have published it before the error: never retry blindly
            return {"ok": False, "maybe_live": True, "error": f"Instagram gave an error while publishing: {e}"}
        out = {"ok": True, "media_id": mid}
        try:  # it is live now: a failed lookup must not look like a failed post
            out["permalink"] = call("GET", f"{GRAPH}/{mid}", {"fields": "permalink"}).get("permalink", "")
        except Fail:
            out["permalink"] = ""
        if fb:  # Instagram is already live, so a Facebook problem is reported, never raised
            try:
                out["fb_permalink"] = p.facebook(files, cap)
            except Exception as e:
                out["fb_error"] = str(e)
        return out
    finally:
        p.cleanup()


def main(a):
    try:
        if a[:1] == ["accounts"]:
            out = {"ok": True, "accounts": [{"username": p["instagram_business_account"].get("username"), "page": p.get("name", ""),
                                             "followers": p["instagram_business_account"].get("followers_count")} for p in pages()]}
        elif a[:1] == ["post"] and len(a) > 1:
            out = post(json.load(open(a[1])), "--dry-run" in a)
        else:
            raise SystemExit(__doc__)
    except Fail as e:
        out = {"ok": False, "error": str(e)}
    print(json.dumps(out))
    sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__":
    main(sys.argv[1:])
