# Docker Compose deployment

The container hosts one MCP server behind an owner-only Unix socket. Each local client gets its own protocol session. Sessions share the OfficeRnD OAuth token cache. The container has outbound API access and publishes no TCP ports. Docker restarts it under `unless-stopped`; your existing tunnel service can continue to launch a local stdio command.

## Existing VC03 installation

Clone this fork to a **separate, permanent directory** on VC03 and check out the revision containing this deployment. From that checkout run:

```sh
bash deploy/migrate-vc03.sh
```

Run as the owner of the original installation with Docker access and sudo for systemd. This script expects `~/officernd-mcp/{credentials.env,run,check}` and a working `officernd-tunnel.service`. It uses the scope list from the previous Compose deployment, previous systemd deployment or credential file, in that order. The 115-scope installation keeps its existing list. No secrets or tunnel IDs are embedded in the fork. Keep the checkout at its current path because the tunnel launcher now runs its relay.

The script starts a separate Compose project, verifies MCP discovery and calls `list_members` with a limit of one. It prints only the record count. The installed app needs `flex.community.members.read` for that check. After it switches the launcher, it restarts the tunnel and stops the previous MCP deployment. Refresh the OfficeRnD tool list in ChatGPT and request a read to verify the full path. No write operation is used as a smoke test.

Manage the new project from this checkout:

```sh
docker compose -p officernd-fork --env-file ~/officernd-mcp/fork-deploy/compose.env ps
docker compose -p officernd-fork --env-file ~/officernd-mcp/fork-deploy/compose.env logs --tail=50 mcp
# After updating this checkout:
docker compose -p officernd-fork --env-file ~/officernd-mcp/fork-deploy/compose.env up -d --build
~/officernd-mcp/check
```

To switch back to the exact previous launcher and restart the previous deployment, run `bash deploy/migrate-vc03.sh --rollback`. An interrupted switch can be recovered with the same command. Keep the old deployment files until the new one is verified.

## New Linux deployment

Requires Docker with the Compose plugin, Python 3 for the host relay and an OfficeRnD Flex v2 OAuth application. Permit only the scopes you intend to use. From the repository root:

```sh
umask 077
mkdir -p ipc
chmod 700 ipc
printf 'MCP_UID=%s\nMCP_GID=%s\n' "$(id -u)" "$(id -g)" > .env
touch credentials.env
chmod 600 credentials.env
```

Edit `credentials.env` locally. Each value is literal text after the first equals sign. Leave the credentials unquoted. Examples:

```dotenv
OFFICERND_CLIENT_ID=your-client-id
OFFICERND_CLIENT_SECRET=your-client-secret
OFFICERND_ORG=your-organization-slug
OFFICERND_SCOPES=flex.community.members.read flex.space.bookings.read
```

```sh
docker compose up -d --build
python3 deploy/check.py "$PWD/ipc/mcp.sock"
```

Configure your stdio client or OpenAI tunnel to execute `python3 /absolute/path/to/deploy/relay.py /absolute/path/to/ipc/mcp.sock`. It must run under the socket owner's account. Anyone who can use that socket can exercise the configured OfficeRnD API permissions. Keep it outside public or shared mounts. For a separate scopes file, set `MCP_SCOPES_FILE` to its path in `.env`. If you replace a mounted credential file, recreate the container with `docker compose up -d --force-recreate`.

The Compose health check verifies local socket reachability. The host smoke test also verifies discovery, tool dispatch and one authorized API read. Neither proves that every write scope is granted.
