"""Regenerate Flex v2 resource contracts and the per-tool migration audit.
Run scripts/catalog-api.py --cache DIR first. Requires full git history and npm ci.
"""

import argparse
import subprocess
from urllib.parse import urlsplit
from pathlib import Path
import json, re, csv

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--cache", type=Path, required=True)
args = parser.parse_args()


def specs():
    index = (args.cache / "llms.txt").read_text()
    urls = set(
        re.findall(
            r"\((https://developer\.officernd\.com/reference/[^\s)#?]+)\)", index
        )
    )
    if not urls:
        raise ValueError("Empty documentation index")
    for url in sorted(urls):
        f = args.cache / Path(urlsplit(url).path).name
        doc = json.loads(f.read_text().split("```json")[1].split("```")[0])
        for path, operations in doc["paths"].items():
            for method, operation in operations.items():
                if method in ("get", "put", "post", "delete", "patch"):
                    yield f.stem, method, path, operation, doc


base = Path("packages/sdk/src/resources")
orig = re.findall(
    r"name: '([^']+)',\s+path: '([^']+)',\s+description: '([^']+)',\s+operations: \[([^\]]+)\]",
    subprocess.check_output(
        [
            "git",
            "show",
            "fcbc0e7bc3d68f8ad8ee598f4d6d3d15d6509b93:packages/sdk/src/resources/registry.ts",
        ],
        text=True,
    ),
)
lookup = {i[0]: i for i in specs()}


def plural(x):
    return dict(
        company="companies", amenity="amenities", opportunity="opportunities"
    ).get(x, x + ("es" if x.endswith(("s", "x", "z", "ch", "sh")) else "s"))


def fixedplural(x):
    return {
        "opportunity_status": "opportunity_statuses",
        "secondary_currency": "secondary_currencies",
        "cancellation_policy": "cancellation_policies",
    }.get(x, plural(x))


def tool(n, verb, pfunc):
    return verb + "_" + (pfunc(n) if verb in ("count", "list") else n)


catalog = []
audit = []
sourcebase = "https://developer.officernd.com/reference/"
index = "https://developer.officernd.com/llms.txt"


def schema(k, d, seen=frozenset()):
    if "$ref" in k:
        r = k["$ref"].split("/")[-1]
        return {} if r in seen else schema(d["components"]["schemas"][r], d, seen | {r})
    out = {
        i: k[i]
        for i in (
            "type",
            "enum",
            "format",
            "minimum",
            "maximum",
            "minLength",
            "maxLength",
            "minItems",
            "maxItems",
            "pattern",
            "required",
        )
        if i in k
        and (
            i != "type"
            or k[i]
            in ["string", "array", "object", "number", "integer", "boolean", "null"]
        )
    }
    for i in ["allOf", "oneOf", "anyOf"]:
        if i in k:
            out[i] = [schema(a, d, seen) for a in k[i]]
    if "items" in k:
        out["items"] = schema(k["items"], d, seen)
    if "properties" in k:
        out["properties"] = {
            key: schema(v, d, seen) for key, v in k["properties"].items()
        }
    if k.get("nullable") is True:
        return {"anyOf": [out, {"type": "null"}]}
    return out


for n, path, desc, ops in orig:
    verbs = re.findall("'([^']+)'", ops)
    opsout = {}
    path2 = dict(
        location="/locations",
        checkin="/checkins",
        custom_field="/custom-properties",
        role="/user-roles",
    ).get(n, path)
    nn = dict(room="resource", custom_field="custom_property", role="user_role").get(
        n, n
    )
    for v in verbs:
        newname = tool(nn, v, fixedplural)
        if nn == "custom_property" and v == "list":
            newname = "list_custom_properties"
        if n == "payment" and v == "create":
            newname = "create_overpayment"
        if n == "contract" and v == "update":
            newname = "update_contract_custom_properties"
        route = path2 + (
            {
                "count": "/count",
                "get": "/{id}",
                "update": "/{id}",
                "delete": "/{id}",
            }.get(v, "")
        )
        if n == "ticket_comment" and v in ("list", "create"):
            route += "/{ticketId}"
        if n == "checkin" and v == "create":
            route += "/{memberId}"
        method = dict(
            count="get",
            list="get",
            get="get",
            create="post",
            update="put",
            delete="delete",
        )[v]

        def norm(p):
            return re.sub(r"\{[^}]+\}", "{id}", p)

        def match(i):
            slug, m, p, o, d = i
            if m != method or norm(p.split("{orgSlug}")[-1]) != norm(route):
                return False
            if (
                v == "get"
                and n in ("ticket_comment", "checkin")
                and not "_getitem_" in slug
            ):
                return False
            return True

        matches = list(filter(match, lookup.values()))
        assert len(matches) < 2, (n, v, matches)
        oldname = tool(n, v, plural)
        oldverb = "PATCH" if v == "update" else method.upper()
        oldpath = path + (
            {
                "get": "/{id}",
                "delete": "/{id}",
                "update": "/{id}",
                "count": "/count",
            }.get(v, "")
        )
        if not matches:
            audit.append(
                [
                    oldname,
                    oldverb,
                    oldpath,
                    "removed",
                    "",
                    "",
                    "",
                    "",
                    index,
                    "No equivalent standalone operation in the published v2 index. No inferred write or count fallback.",
                ]
            )
            continue
        slug, m, p, o, d = matches[0]
        p = p.split("{orgSlug}")[-1]
        qs = o.get("parameters", [])
        body = o.get("requestBody")
        scope = " ".join(o["security"][0]["oauth2"])
        source = sourcebase + slug
        contract = {
            "method": m.upper(),
            "path": route,
            "scope": scope,
            "doc": slug,
            "name": newname,
        }
        if body:
            contract["body"] = schema(body["content"]["application/json"]["schema"], d)
            contract["requireBody"] = body.get("required", False)
        q = {
            x["name"]: schema(x.get("schema", {}), d) for x in qs if x["in"] == "query"
        }
        if q:
            contract["query"] = list(q)
        rq = [x["name"] for x in qs if x["in"] == "query" and x.get("required")]
        if rq:
            contract["requireQuery"] = rq
        opsout[v] = contract
        notes = "Method/path, documented query names, and auth scope checked."
        if v == "list":
            notes += " Uses shared results/cursorNext decoder and total result limit."
        if v == "count":
            notes += " Returns scalar total; no group breakdown."
        if body:
            notes += " Publishes dereferenced JSON request schema; API enforces domain rules."
        if n == "ticket_comment" and v in ("list", "create"):
            notes += " Requires ticketId."
        if n == "checkin" and v == "create":
            notes += " Requires memberId."
        if newname != oldname:
            notes += " Renamed to reflect the documented operation."
        status = (
            "renamed"
            if newname != oldname
            else "corrected"
            if oldverb != method.upper()
            or norm(oldpath) != norm(route)
            or v in ("list", "count")
            else "verified"
        )
        audit.append(
            [
                oldname,
                oldverb,
                oldpath,
                status,
                newname,
                m.upper(),
                p,
                scope,
                source,
                notes,
            ]
        )
    if opsout:
        catalog.append(
            dict(
                name=nn,
                path=path2,
                description={
                    "room": "Bookable and non-bookable space resources of all types",
                    "role": "User role assignments",
                    "custom_field": "Custom property definitions",
                    "payment": "Payments including invoices, credit notes and overpayments",
                    "pass": "Sets of day passes",
                    "credit": "Sets of booking credits",
                }.get(n, desc),
                operations=list(opsout),
                contracts=opsout,
            )
        )
print(
    "resources",
    len(catalog),
    "tools",
    sum(len(c["operations"]) for c in catalog),
    "original",
    len(audit),
)
assert len(audit) == len({r[0] for r in audit})
(base / "registry.ts").write_text(
    """// Flex API v2 routes. Each operation links to its source OpenAPI definition.
export type Operation = 'list' | 'get' | 'create' | 'update' | 'delete' | 'count';
export interface Contract {
  name: string;
  method: string;
  path: string;
  scope: string;
  doc: string;
  body?: Record<string, unknown>;
  requireBody?: boolean;
  query?: string[];
  requireQuery?: string[];
}
export interface ResourceDef {
  name: string;
  path: string;
  description: string;
  operations: Operation[];
  contracts: Partial<Record<Operation, Contract>>;
}
export const RESOURCES: ResourceDef[] = """
    + json.dumps(catalog, indent=2)
    + ";\n"
)
with open("docs/audit/generic-tools.csv", "w") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(
        "original_tool original_method original_path disposition published_tool method documented_path scope evidence notes".split()
    )
    w.writerows(audit)

subprocess.run(
    ["node_modules/.bin/prettier", "--write", str(base / "registry.ts")], check=True
)
