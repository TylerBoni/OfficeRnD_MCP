# OfficeRnD MCP

VS Code extension for configuring the OfficeRnD MCP server.

## What this extension does

- Stores your OfficeRnD client credentials in VS Code secret storage
- Tests your OAuth2 client credentials
- Generates a workspace `.vscode/mcp.json` file for MCP clients
- Shows connection status and quick commands inside VS Code

## MCP server capabilities

This fork exposes the OfficeRnD Flex v2 operations listed in the [tool audit](../../docs/audit/README.md). Which calls succeed depends on the scopes granted to your OfficeRnD application. The `health_check` tool reports available read and write tools.

## Quick start

1. Build the fork using the [project instructions](../../README.md).
2. Run **OfficeRnD: Configure Connection** in VS Code. Enter your client ID, client secret and organization slug.
3. Set `officernd.scopes` to the scopes granted to your OfficeRnD application. Run **OfficeRnD: Test Connection** to test the OAuth credentials.
4. Run **OfficeRnD: Generate MCP Configuration** and review `.vscode/mcp.json`. This command replaces the file. If your workspace has other MCP servers, save a copy before generating.
5. Set `OFFICERND_CLIENT_ID` and `OFFICERND_CLIENT_SECRET` in the environment of your MCP client. The generated configuration uses environment references, independently of the extension's secret storage.

The generated configuration invokes `officernd-mcp`. If this command does not resolve to your built fork, use `node` and the absolute path to its CLI. A sample configuration follows.

```json
{
  "servers": {
    "officernd": {
      "command": "node",
      "args": ["/path/to/OfficeRnD_MCP/packages/mcp/dist/bin/cli.js"],
      "env": {
        "OFFICERND_CLIENT_ID": "${env:OFFICERND_CLIENT_ID}",
        "OFFICERND_CLIENT_SECRET": "${env:OFFICERND_CLIENT_SECRET}",
        "OFFICERND_ORG": "your-org-slug",
        "OFFICERND_SCOPES": "flex.community.members.read",
        "OFFICERND_API_VERSION": "v2"
      }
    }
  }
}
```

## Commands

- **OfficeRnD: Configure Connection**
- **OfficeRnD: Test Connection**
- **OfficeRnD: Show Configuration**
- **OfficeRnD: Update Credentials**
- **OfficeRnD: Clear Credentials**
- **OfficeRnD: Generate MCP Configuration**
- **OfficeRnD: Open Logs**
- **OfficeRnD: Add All Scopes** — Populates `officernd.scopes` in your settings with the scopes listed in this extension

## Authentication

OfficeRnD uses OAuth2 client credentials. Create an OAuth2 application in OfficeRnD, then copy the client ID and client secret into the extension.

If the MCP server later receives authorization errors for specific resources, update the scopes assigned to your OfficeRnD OAuth2 application to match the API operations you want to use.
