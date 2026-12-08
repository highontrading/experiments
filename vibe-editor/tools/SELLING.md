# Selling Vibe Editor and Vibe Editor Pro

One codebase, two zips. Everything in `tools/` stays out of the zips.

| edition | zip | what buyers get |
|---|---|---|
| Vibe Editor | `dist/vibe-editor-<version>.zip` | the editor (captions, 90+ effects, AI cut-out, looks, sounds, fonts) |
| Vibe Editor Pro | `dist/vibe-editor-pro-<version>.zip` | the same editor + **VIBE FX** (122 premium effects) behind a licence key |

## 1. Create the product in your store

**Lemon Squeezy** (recommended: it generates licence keys and limits computers per key)
1. Products → New product → "Vibe Editor Pro", price, upload the Pro zip as the file.
2. Turn on **Generate license keys**. Activation limit: 2 (a laptop + a desktop) is typical. Length: unlimited
   (or a 1-year subscription if you want renewals).
3. Note the **store id** (Settings → Stores) and **product id** (the number in the product's URL).

**Gumroad**
1. New product → digital product, upload the Pro zip, turn on **Generate a unique license key per sale**.
2. Note the **product id** (product → Content → License key section shows it).

## 2. Build the zips

```bash
python3 tools/build_editions.py --license lemonsqueezy --store-id 12345 --product-id 67890 --buy-url "https://yourstore.lemonsqueezy.com/buy/…"
```

```bash
python3 tools/build_editions.py --license gumroad --product-id "AbC123==" --max-devices 2 --buy-url "https://you.gumroad.com/l/vibe-pro"
```

Without `--license` the Pro zip works for anyone (only for your own testing). The build copies the effects from
`../effects-lab`, bundles fonts and sounds, reads every effect's details into `catalog.json` and rewrites
`skills/edit/reference/vibe-fx.md`. Upload the new Pro zip to the store after each build.

Bump `version` in `.claude-plugin/plugin.json` before building a release; buyers install the new zip over the old one.

## 3. What buyers do

1. Claude desktop → Customize → Plugins → Add → Upload plugin → the zip.
2. Type `/vibe-editor:setup`. It installs the engine, and for Pro asks for the licence key from the receipt
   (`vibe.py activate <key>` under the hood). One time per computer.
3. Edit as usual; VIBE FX effects show up in `/vibe-editor:effects` and in edits.

The key is re-checked every 14 days when online (45 days offline grace). Refunds, chargebacks and disabled keys
stop working at the next check. `vibe.py activate --remove` frees a computer slot (Lemon Squeezy).

## Honest limits

- The plugin is Python + JavaScript source on the buyer's computer: the key check stops casual sharing, not a
  determined developer. That is normal for creator tools; keep updates and support for licensed buyers.
- Before selling, confirm you hold commercial redistribution rights for every bundled asset:
  fonts are SIL OFL (fine to bundle); the VIBE FX sound effects were generated with ElevenLabs, so check your
  ElevenLabs plan allows commercial use and redistribution of generated sounds; the demo footage and music from the
  sample reels are **not** in the zip.
