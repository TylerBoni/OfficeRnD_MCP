# OfficeRnD Flex v2 tool audit

The starting point was upstream commit `fcbc0e7`. Its VC03 deployment exposed 249 tools. The fork exposes 137 with credentials preconfigured. Every original name has a disposition in the tables below. The local credential setup tool is tracked separately and is unavailable in the preconfigured deployment.

| Group                    | Original VC03 tools | Available after audit | Details                                                                                                      |
| ------------------------ | ------------------: | --------------------: | ------------------------------------------------------------------------------------------------------------ |
| Resource operations      |                 237 |                   126 | [Per-tool audit](generic-tools.csv). 59 retained their routes, 59 were corrected, 8 renamed and 111 removed. |
| Helpers and health check |                  12 |                    11 | [Per-tool audit](custom-tools.csv). Nine were corrected, two retained and one retired.                       |

## Changes visible to clients

- Member and booking lists decode `results` and follow `cursorNext`. Counts extract `total`. An unrecognized response shape raises an error.
- Locations use `/locations`. The old room tools addressed all resources, so their replacements use resource names. The old availability helper could return an occupied room and has been withdrawn.
- Update operations use the verb documented for the specific resource. Writes are never automatically retried after an ambiguous response. The checkout summary is a POST that previews the checkout. Executing checkout is a separate write.
- Examples of narrower actions include `create_overpayment` and `update_contract_custom_properties`. Consult the tool schema before migrating an automation that referenced an old name.
- A removed operation lacks a sufficiently matching v2 contract in the indexed documentation. This finding does not establish that the operation is impossible in other versions, or that a similarly named endpoint has identical semantics.

## Evidence and verification

The [endpoint catalog](endpoints.csv) lists every indexed v2 operation and the separate identity endpoint. See the [snapshot and regeneration instructions](CATALOG.md). Coverage of the original MCP inventory and coverage of the entire OfficeRnD API are different. Specialized API actions without an original tool can appear only in the endpoint catalog.

After building, run `python3 scripts/check-tool-audit.py` to compare discovery with the original inventory fingerprint, the audit tables and the recorded API methods, paths and scopes. The test suite exercises dispatch for every generic tool using an in-process HTTP fixture and covers representative MCP protocol calls, pagination, checkouts, filtering, validation and retry behavior. This evidence does not establish that a particular tenant grants every scope, accepts every payload or has records to return. Use the read-only migration check on the target host. No production write is part of the test suite.
