#!/usr/bin/env python3
"""Check audit coverage against the deployed upstream inventory and the compiled fork."""
import csv
import hashlib
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
audit = root / "docs" / "audit"
rows = []
for file in ["generic-tools.csv", "custom-tools.csv"]:
    with (audit / file).open() as f:
        rows.extend(csv.DictReader(f))
# The preconfigured server at fcbc0e7 advertised 249 names. The local setup
# tool was disabled on VC03. Include it in the audit, exclude it from the digest.
old = sorted(r["original_tool"] for r in rows if r["original_tool"] != "configure_officernd")
digest = hashlib.sha256(("\n".join(old) + "\n").encode()).hexdigest()
if len(old) != 249 or digest != "f930a5c3d81ec1a14c060b5cccd88bc87a707c8bfc69059577ede94880fe20b0":
    raise SystemExit("Mismatch against the original 249-tool inventory")
mapped = {r["published_tool"] for r in rows if r["published_tool"]} - {"configure_officernd"}
script = "import {buildTools} from '@officernd/mcp'; console.log(JSON.stringify(buildTools({current:{config:{apiVersion:'v2'}}}).map(t=>t.name)))"
actual = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=root))
if mapped != set(actual) or len(actual) != len(set(actual)):
    raise SystemExit("Registry differs from audit. Missing or additional names: " + str(sorted(mapped ^ set(actual))))
print(f"{len(old)} original tools accounted for. {len(actual)} audited tools available when preconfigured.")

# Compare each dispatch contract to the independently collected endpoint index.
import re
with (audit / "endpoints.csv").open() as f:
    sources = {r["reference"].split("/")[-1].removesuffix(".md"):r for r in csv.DictReader(f)}
contracts = json.loads(subprocess.check_output(["node", "--input-type=module","-e",
    "import {RESOURCES} from '@officernd/sdk'; console.log(JSON.stringify(RESOURCES.flatMap(r=>Object.values(r.contracts))))"], cwd=root))
for c in contracts:
    source = sources[c["doc"]]
    path = source["path"].removeprefix("/api/v2/organizations/{orgSlug}")
    norm = lambda template: re.sub(r"\{[^}]+\}", "{id}", template)
    if (c["method"], norm(c["path"]), c["scope"]) != (source["method"], norm(path), source["scopes"]):
        raise SystemExit(f"{c['name']} diverged from {source['reference']}")
print(f"{len(contracts)} generic dispatch contracts match their public v2 method, route and scope.")
