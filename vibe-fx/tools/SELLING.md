# Selling VIBE FX

One zip, built from this folder: `dist/vibe-fx-<version>.zip`. Everything in `tools/`, `build/` and `dist/` stays out
of the zip.

## 1. Create the product in your store

**Lemon Squeezy** (recommended: it generates licence keys and limits computers per key)
1. Products → New product → "VIBE FX", price, upload the zip as the file.
2. Turn on **Generate license keys**. Activation limit: 2 (a laptop + a desktop) is typical. Length: unlimited
   (or a 1-year subscription if you want paid updates).
3. Note the **store id** (Settings → Stores) and **product id** (the number in the product's URL).

**Gumroad**
1. New product → digital product, upload the zip, turn on **Generate a unique license key per sale**.
2. Note the **product id** (product → Content → License key section shows it).

## 2. Build the zip

```bash
python3 tools/build.py --license lemonsqueezy --store-id 12345 --product-id 67890 --buy-url "https://yourstore.lemonsqueezy.com/buy/…"
python3 tools/build.py --license gumroad --product-id "AbC123==" --max-devices 2 --buy-url "https://you.gumroad.com/l/vibefx"
```

Without `--license` the zip works for anyone (only for your own testing). Bump `version` in
`plugin/.claude-plugin/plugin.json` before each release; buyers install the new zip over the old one and keep their
workspace. Run `tools/fx_check.py` before a release so new or edited effects are graded.

## 3. The funnel

1. A reel shows effects, the end card says "Comment VIBEFX and I'll DM you".
2. Your DM carries the checkout link. The receipt email carries the zip and the licence key.
3. The buyer: Claude desktop → Customize → Plugins → Add → Upload plugin → the zip, then `/vibe-fx:setup`
   (installs the engine, asks for the key: `vibe.py activate <key>` under the hood). One time per computer.
4. The public VIBE FX Effects Library page is the browse page: buyers preview effects there and copy their names.

Tiers: build a smaller zip for a starter tier by moving packs out of `packs/` (or adding a `--packs` filter to
`tools/build.py`), and sell the full 722 as the top tier.

The key is re-checked every 14 days when online (45 days offline grace). Refunds, chargebacks and disabled keys stop
working at the next check. `vibe.py activate --remove` frees a computer slot (Lemon Squeezy).

## Honest limits

- The plugin is Python + JavaScript source on the buyer's computer: the key check stops casual sharing, not a
  determined developer. That is normal for creator tools; keep updates and support for licensed buyers.
- Before selling, confirm you hold commercial redistribution rights for every bundled asset: fonts are SIL OFL
  (fine to bundle); the VIBE FX sound effects were generated with ElevenLabs, so check your ElevenLabs plan allows
  commercial use and redistribution of generated sounds; the demo footage and music from the sample reels are **not**
  in the zip.
- Effects render on the buyer's computer: each one adds ~15–40 s to a render on a typical laptop.
