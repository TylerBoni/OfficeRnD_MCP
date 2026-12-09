# OfficeRnD endpoint catalog

[The endpoint catalog](endpoints.csv) records the operations listed in the [OfficeRnD developer index](https://developer.officernd.com/llms.txt) on December 9, 2026. It includes the request and success response schema references for each endpoint, plus a link to the corresponding OpenAPI definition. The CSV is a reference for auditing the MCP. An operation appearing there does not mean a tool for it has been implemented or tested against a tenant.

The snapshot contains 164 organization API v2 operations across 115 distinct OAuth scopes. The index also lists the separate identity endpoint `POST /oauth/token`, included as the 165th row. The server hostname for that endpoint is `identity.officernd.com`. The v2 endpoints in the snapshot are on `app.officernd.com`.

**Reading the CSV.** A parameter marked `!` is required. A request or response type such as `AddBookingRequestDto` identifies a schema in that row’s linked document. `&` represents OpenAPI `allOf`, and square brackets represent arrays. The catalog records published success responses even when their body schema is unspecified. Use the full linked definition for nested fields, limits, accepted query values and optional parameters. Where alternative OAuth security schemes are documented, consult the full definition for grouping.

## Regenerate

From the repository root, use Python 3 and a temporary directory outside the working tree.

```sh
python3 scripts/catalog-api.py --cache /tmp/officernd-openapi
git diff -- docs/audit/endpoints.csv
```

The default fetches a fresh index and fresh definition for each indexed endpoint. To reproduce using a previously downloaded snapshot, add `--offline`. The program fails on fetch or parsing errors and writes the CSV only after it has processed every page. Offline regeneration requires no OfficeRnD credentials or customer data.
