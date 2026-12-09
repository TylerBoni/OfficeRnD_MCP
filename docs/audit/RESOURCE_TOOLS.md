# Generic resource tools

[The migration table](generic-tools.csv) has one row for every generic resource tool in upstream commit `fcbc0e7`. The preconfigured upstream server also includes business helpers, covered in [the custom-tool audit](custom-tools.csv).

The audit compares the old connector's verb, route, and resource semantics with the [OfficeRnD Flex v2 endpoint catalog](endpoints.csv). A **verified** row already used the documented verb and path. Its implementation can still gain a request schema or query parameters. A **corrected** row fixes dispatch, result decoding, or count handling. A **renamed** row uses an explicit operation or resource name in the new catalog. A **removed** row has no equivalent standalone operation in the published index. Removal does not establish that no private or undocumented API exists.

Every published generic tool links to its endpoint definition and lists its required OAuth scope. Write tool definitions include the documented JSON body fields, types, and required properties. OfficeRnD enforces business rules, including allowable state transitions and tenant-specific permissions. The audit and its tests do not execute live writes.

## Compatibility notes

- Use `list_resources` for the former `list_rooms` path. It returns resources of multiple types. A room-only tool would need an explicit resource-type filter.
- Use `create_overpayment` for the documented POST to `/payments`. This endpoint creates an overpayment. It is not a general-purpose payment collection operation.
- Use `update_contract_custom_properties` for contract custom properties. The endpoint does not accept arbitrary contract updates.
- Ticket comments require `ticketId`. Creating a member check-in requires `memberId`.
- Supply optional request parameters in `filters` for list/count tools and in `query` for other tools. Use primitive values and flat bracket keys for collection query operators. A list's top-level `limit` caps the total number of records returned. Count tools expose a scalar total.
- `delete_payment_detail` requires a `data` object in addition to the record ID. Consult the endpoint for ownership and billing-contact rules.

## Regenerate

From a full Git checkout with upstream commit `fcbc0e7` and the Node dependencies installed:

```sh
python3 scripts/catalog-api.py --cache /tmp/officernd-openapi
python3 scripts/generate-resource-contracts.py --cache /tmp/officernd-openapi
npm run build
python3 scripts/check-tool-audit.py
```

Review the generated registry and CSV together. Inspect changed API semantics before publishing a newly matched path.
