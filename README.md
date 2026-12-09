# OfficeRnD Flex MCP server

This fork connects an MCP client to the OfficeRnD Flex v2 API. It fixes list pagination, count responses, location routes and update methods in the upstream server, and includes a Docker Compose deployment for use behind a private MCP tunnel.

## Deploy with Docker Compose

Follow the [Compose deployment and VC03 migration guide](deploy/README.md). The container uses `restart: unless-stopped` and a private Unix socket. The existing tunnel stays under systemd. Credentials and the list of OfficeRnD scopes stay on the host. No inbound HTTP port is required.

Grant the OfficeRnD OAuth application the scopes you want to use and configure the server with those same scopes. Tool discovery shows the server's capabilities. OfficeRnD enforces authorization on each request. After upgrading, refresh tool discovery in your MCP client.

## API coverage

See the [v2 audit](docs/audit/README.md) for the disposition of the original tools, including changed names, removed operations and links to the official endpoint contracts. A broad OAuth grant does not imply that there is an MCP tool for every possible action.

Lists return arrays. A limit bounds the number of records returned across pages. Counts use documented count endpoints. The server exposes writes for supported operations, including actions that can affect billing and memberships. Review the tool inputs and target before confirming a write.

## Run from this checkout over stdio

Requires Node.js 22 or later. Build from this fork to use its changes.

```sh
npm ci
npm run build
node packages/mcp/dist/bin/cli.js
```

Set the following in your client's process environment. Keep secrets out of source control and chat.

| Variable                  | Value                                                        |
| ------------------------- | ------------------------------------------------------------ |
| `OFFICERND_CLIENT_ID`     | OfficeRnD OAuth application ID                               |
| `OFFICERND_CLIENT_SECRET` | OfficeRnD OAuth application secret                           |
| `OFFICERND_ORG`           | Organization slug                                            |
| `OFFICERND_SCOPES`        | Space-separated scope identifiers granted to the application |
| `OFFICERND_API_VERSION`   | Use `v2` for the audited routes                              |

For a local client such as Claude Desktop, Cursor or VS Code, use `node` as the command and the absolute path to `packages/mcp/dist/bin/cli.js` as its argument. For ChatGPT, use the private tunnel described in the deployment guide.

## Development

The SDK handles HTTP, OAuth and pagination. The core package implements the convenience queries. The MCP package owns tool discovery and dispatch. An optional [VS Code extension](packages/vscode/README.md) is included.

```sh
npm ci
npm run format:check
npm run lint
npm run build
npm test
```

Tests use synthetic responses. They do not need production credentials. The migration guide includes a live read check for an authorized deployment.

Based on [EmpathDesign/OfficeRnD_MCP](https://github.com/EmpathDesign/OfficeRnD_MCP). Licensed under the [MIT License](LICENSE).
