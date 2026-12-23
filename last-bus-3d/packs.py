"""Reader for the gzip'd MHP1 mesh packs in the MakeHuman-derived body data."""
import gzip
import json
import struct

import numpy as np

DTYPES = {"Uint8Array": "u1", "Int8Array": "i1", "Uint16Array": "<u2", "Int16Array": "<i2",
          "Uint32Array": "<u4", "Int32Array": "<i4", "Float32Array": "<f4"}


def load_pack(path):
    """Return (meta, {name: array})."""
    raw = gzip.open(path).read()
    if raw[:4] != b"MHP1":
        raise ValueError(f"{path}: not an MHP1 pack")
    size = struct.unpack("<I", raw[4:8])[0]
    header = json.loads(raw[8:8 + size])
    base = 8 + size
    arrays = {}
    for a in header["arrays"]:
        arrays[a["name"]] = np.frombuffer(raw, DTYPES[a["type"]], a["length"], base + a["offset"])
    return header["meta"], arrays
