#!/usr/bin/env python3
"""Generate the OfficeRnD endpoint inventory from the public documentation index."""
import argparse
import csv
import io
import json
import re
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

INDEX = "https://developer.officernd.com/llms.txt"
LINK = re.compile(r"\((https://developer\.officernd\.com/reference/[^\s)#?]+)\)")
FENCE = re.compile(r"^```json\s*\n(.*?)\n```", re.S | re.M)
METHODS = {"get", "put", "post", "delete", "patch", "options", "head", "trace"}


def retrieve(url):
    req = Request(url, headers={"User-Agent": "OfficeRnD-MCP-docs-audit/1.0"})
    with urlopen(req, timeout=45) as stream:
        return stream.read().decode("utf-8")


def openapi(content):
    for block in FENCE.findall(content):
        value = json.loads(block)
        if "openapi" in value and "paths" in value:
            return value
    raise ValueError("Missing OpenAPI definition")


def shape(schema):
    if not schema:
        return "unspecified"
    if "$ref" in schema:
        return schema["$ref"].split("/")[-1]
    for key, glue in [("allOf", " & "), ("oneOf", " | "), ("anyOf", " | ")]:
        if key in schema:
            return glue.join(shape(item) for item in schema[key])
    if schema.get("type") == "array":
        return "[" + shape(schema.get("items", {})) + "]"
    if "properties" in schema:
        return "{" + ",".join(key + ":" + shape(value) for key, value in schema["properties"].items()) + "}"
    return schema.get("type", "unspecified")


def media(block):
    return "; ".join(k + " " + shape(v.get("schema", {})) for k, v in block.get("content", {}).items())


def row(doc, url, method, path, op, common):
    params = {(x["in"], x["name"]): x for x in [*common, *op.get("parameters", [])]}
    schemas = doc.get("components", {}).get("schemas", {})
    def schema_for(param):
        val = param.get("schema", {})
        return shape(val)
    def parameters(part):
        return " ".join(name + ("!" if param.get("required") else "") + ":" + schema_for(param)
                        for (kind, name), param in params.items() if kind == part)
    scopes = sorted({s for group in op.get("security", doc.get("security", []))
                     for items in group.values() for s in items})
    request = op.get("requestBody", {})
    responses = {k: v for k,v in op.get("responses", {}).items() if k.startswith("2")}
    if not responses:
        raise ValueError("No success response: " + url)
    schema_refs = {ref.split("/")[-1] for ref in re.findall(r'"\$ref":\s*"([^"]+)"',
                         json.dumps([request, responses, list(params.values())]))}
    if not schema_refs <= set(schemas):
        raise ValueError("Unresolved schema reference: " + url)
    return dict(operation=op["operationId"], method=method.upper(), path=path, scopes=" ".join(scopes),
                path_parameters=parameters("path"), query_parameters=parameters("query"),
                request=media(request), success="; ".join(k+" "+(media(v) or "(no schema)") for k,v in responses.items()),
                reference=url)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--cache", type=Path, help="Keep llms.txt and endpoint Markdown for offline generation")
    ap.add_argument("--offline", action="store_true", help="Read the cache without network access")
    ap.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1]/"docs/audit/endpoints.csv")
    args = ap.parse_args()
    if args.offline and not args.cache:
        ap.error("--offline requires --cache")
    with tempfile.TemporaryDirectory() as td:
        cache = args.cache or Path(td)
        cache.mkdir(parents=True, exist_ok=True)
        def load(url):
            dest = cache / Path(urlsplit(url).path).name
            if args.offline:
                return dest.read_text(encoding="utf-8")
            content = retrieve(url)
            dest.write_text(content, encoding="utf-8")
            return content
        urls = sorted(set(LINK.findall(load(INDEX))))
        if not urls:
            raise ValueError("No endpoint references in index")
        def extract(url):
            doc = openapi(load(url))
            return [row(doc,url,method,path,op,methods.get("parameters",[]))
                    for path,methods in doc["paths"].items() for method,op in methods.items() if method in METHODS]
        with ThreadPoolExecutor(max_workers=4) as ex:
            rows = [r for url_rows in ex.map(extract, urls) for r in url_rows]
        if len({(r["path"],r["method"]) for r in rows}) != len(rows):
            raise ValueError("Duplicate route/method")
        out = io.StringIO()
        writer = csv.DictWriter(out, fieldnames=rows[0].keys(), lineterminator="\n")
        writer.writeheader()
        writer.writerows(sorted(rows,key=lambda r:(r["path"],r["method"])))
        args.output.parent.mkdir(exist_ok=True, parents=True)
        args.output.write_text(out.getvalue(), encoding="utf-8")
        print(f"{len(urls)} source pages; {len(rows)} operations")

if __name__ == "__main__":
    main()
