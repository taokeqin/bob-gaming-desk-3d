#!/usr/bin/env bash
# Compile every Bob source in bob/ into assets/models/*.glb and report timings.
# --scene exports ALL parts (without it --out writes only the last part).
set -uo pipefail
cd "$(dirname "$0")/.."
BOB="${BOB:-/workspace/bob-shopify-demo/bob}"
mkdir -p assets/models
rc=0
for f in desk_120 desk_150 desk_180 monitor_ultrawide keyboard_mouse pc_tower headset_stand speakers room_shell wall_rgb wall_pegboard consoles gaming_chair; do
  start=$(date +%s%N)
  "$BOB" eval --json "bob/$f.bob" > "/tmp/bob_$f.json" 2>/tmp/bob_$f.err
  "$BOB" eval --scene "bob/$f.bob" --out "assets/models/$f.glb" > /dev/null 2>>/tmp/bob_$f.err || rc=1
  end=$(date +%s%N)
  python3 - "$f" "/tmp/bob_$f.json" "$(( (end - start) / 1000000 ))" <<'PY' || rc=1
import json, sys, os, struct
name, js, ms = sys.argv[1], sys.argv[2], sys.argv[3]
j = json.load(open(js))
parts = j["parts"]
bad = [k for k, v in parts.items() if not v["watertight"]]
p = f"assets/models/{name}.glb"
b = open(p, "rb").read(); l = struct.unpack("<I", b[12:16])[0]; g = json.loads(b[20:20+l])
meshes = [n.get("name") for n in g["nodes"] if n.get("mesh") is not None]
ok = len(meshes) == len(parts) and not bad
print(f"{name}.glb\tparts={len(parts)}\tmeshes_in_glb={len(meshes)}\twatertight={'all' if not bad else 'FAIL:'+','.join(bad)}\t{len(b)/1024:.1f}KB\twall={ms}ms\tbob_eval={j.get('elapsed_ms',0):.1f}ms" + ("" if ok else "\tCHECK"))
if not ok: sys.exit(1)
PY
done
exit $rc
