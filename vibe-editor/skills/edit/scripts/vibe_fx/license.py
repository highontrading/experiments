"""Vibe Editor Pro licence keys (Lemon Squeezy or Gumroad).

The build script writes vibe_fx/license.json with the store details:
    {"provider": "lemonsqueezy", "store_id": 12345, "product_id": 67890, "buy_url": "https://…"}
    {"provider": "gumroad", "product_id": "AbC123==", "buy_url": "https://…"}
No license.json (a development checkout) = no key needed.

`vibe.py activate <key>` checks the key with the store once and remembers it on this computer
(~/.cache/vibe-editor/vibe_fx_license.json). It is re-checked every 14 days when online; offline use keeps
working for 45 days after the last successful check. Refunded / disabled keys stop working at the next check.
"""
import json
import os
import platform
import time
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
RECHECK = 14 * 86400
GRACE = 45 * 86400
UA = "VibeEditorPro/1.0"


def config():
    p = os.path.join(HERE, "license.json")
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def _state_path():
    from vibe_engine.core import user_cache
    return os.path.join(user_cache(), "vibe_fx_license.json")


def _load():
    try:
        with open(_state_path(), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def _save(st):
    with open(_state_path(), "w", encoding="utf-8") as f:
        json.dump(st, f, indent=1)


def _post(url, fields, timeout=20):
    data = urllib.parse.urlencode(fields).encode()
    req = urllib.request.Request(url, data=data, method="POST",
                                 headers={"Accept": "application/json", "User-Agent": UA,
                                          "Content-Type": "application/x-www-form-urlencoded"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:   # the stores answer 4xx with a JSON body for bad keys
        try:
            return json.loads(e.read().decode() or "{}")
        except Exception:
            return {"error": f"HTTP {e.code}"}


def _instance_name():
    return f"{platform.node() or 'computer'} ({platform.system()})"[:60]


# ----------------------------------------------------------------- store calls

def _ls_matches(cfg, meta):
    meta = meta or {}
    for k in ("store_id", "product_id"):
        if cfg.get(k) and str(meta.get(k)) != str(cfg[k]):
            return False
    return True


def _check_lemonsqueezy(cfg, key, st, activate):
    base = "https://api.lemonsqueezy.com/v1/licenses/"
    if activate or not st.get("instance_id"):
        r = _post(base + "activate", {"license_key": key, "instance_name": _instance_name()})
        if not r.get("activated"):
            return False, r.get("error") or "this key could not be activated", {}
        if not _ls_matches(cfg, r.get("meta")):
            return False, "this key is for a different product", {}
        return True, "", {"instance_id": (r.get("instance") or {}).get("id")}
    r = _post(base + "validate", {"license_key": key, "instance_id": st["instance_id"]})
    if not r.get("valid"):
        status = (r.get("license_key") or {}).get("status")
        return False, r.get("error") or f"licence is {status or 'not valid'}", {}
    if not _ls_matches(cfg, r.get("meta")):
        return False, "this key is for a different product", {}
    return True, "", {}


def _check_gumroad(cfg, key, st, activate):
    r = _post("https://api.gumroad.com/v2/licenses/verify",
              {"product_id": cfg.get("product_id", ""), "license_key": key,
               "increment_uses_count": "true" if activate else "false"})
    if not r.get("success"):
        return False, r.get("message") or "this key is not valid", {}
    pu = r.get("purchase") or {}
    if pu.get("refunded") or pu.get("chargebacked") or pu.get("disputed"):
        return False, "this purchase was refunded", {}
    if pu.get("subscription_cancelled_at") or pu.get("subscription_failed_at") or pu.get("subscription_ended_at"):
        return False, "the subscription for this key has ended", {}
    if activate and cfg.get("max_devices") and int(r.get("uses") or 0) > int(cfg["max_devices"]):
        return False, f"this key is already used on {cfg['max_devices']} computers", {}
    return True, "", {}


def _check(cfg, key, st, activate):
    fn = {"lemonsqueezy": _check_lemonsqueezy, "gumroad": _check_gumroad}.get(cfg.get("provider"))
    if not fn:
        return False, f"unknown licence provider {cfg.get('provider')}", {}
    return fn(cfg, key, st, activate)


# ----------------------------------------------------------------- public

def activate(key):
    """-> (ok, message)"""
    cfg = config()
    if not cfg:
        return True, "This copy needs no licence key."
    key = (key or "").strip()
    if not key:
        return False, "No key given."
    try:
        ok, why, extra = _check(cfg, key, {}, activate=True)
    except Exception as e:
        return False, f"Could not reach the licence server ({type(e).__name__}). Check the internet and retry."
    if not ok:
        return False, f"Key not accepted: {str(why).rstrip('.')}."
    st = {"key": key, "provider": cfg.get("provider"), "activated": time.time(), "last_ok": time.time()}
    st.update(extra)
    _save(st)
    return True, "Vibe Editor Pro is activated on this computer. ✨"


def status():
    """-> (ok, message). Never raises; works offline inside the grace period."""
    cfg = config()
    if not cfg:
        return True, ""
    buy = f" Buy or find your key: {cfg['buy_url']}" if cfg.get("buy_url") else ""
    st = _load()
    if not st.get("key"):
        return False, ("VIBE FX needs your Vibe Editor Pro licence key: `python3 vibe.py activate <key>` "
                       "(the key is in your purchase email)." + buy)
    now = time.time()
    if now - st.get("last_ok", 0) < RECHECK:
        return True, ""
    try:
        ok, why, extra = _check(cfg, st["key"], st, activate=False)
    except Exception:
        if now - st.get("last_ok", 0) < GRACE:
            return True, ""
        return False, "Vibe Editor Pro could not re-check your licence for 45 days: connect to the internet once."
    if ok:
        st.update(extra)
        st["last_ok"] = now
        _save(st)
        return True, ""
    st["last_error"] = why
    _save(st)
    return False, f"Vibe Editor Pro licence problem: {str(why).rstrip('.')}.{buy}"


def deactivate():
    """Forget the key on this computer (Lemon Squeezy: also frees the activation slot)."""
    cfg, st = config(), _load()
    if cfg and cfg.get("provider") == "lemonsqueezy" and st.get("key") and st.get("instance_id"):
        try:
            _post("https://api.lemonsqueezy.com/v1/licenses/deactivate",
                  {"license_key": st["key"], "instance_id": st["instance_id"]})
        except Exception:
            pass
    try:
        os.remove(_state_path())
    except OSError:
        pass
    return True, "Licence removed from this computer."
