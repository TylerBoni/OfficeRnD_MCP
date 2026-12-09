#!/usr/bin/env bash
# Switch the previously installed systemd tunnel to this Compose checkout.
# Run as the user who owns the existing installation.
set -euo pipefail
umask 077
root=$(cd -- "$(dirname -- "$0")/.." && pwd -P)
base=${OFFICERND_HOME:-"$HOME/officernd-mcp"}
cd "$base"
state="$base/fork-deploy"
unit=officernd-tunnel.service
old_unit=officernd-mcp.service
exec 9>".upgrade.lock"
flock -n 9 || { echo 'Another OfficeRnD upgrade is running'; exit 1; }
install -d -m700 "$state" "$state/ipc"
dc(){ docker compose -p officernd-fork --env-file "$state/compose.env" -f "$root/compose.yaml" "$@"; }
legacy(){ docker compose -f "$base/compose/compose.yaml" "$@"; }
atomic_copy(){ install -m700 "$1" "$2.fork-next"; mv -f "$2.fork-next" "$2"; }
restore(){
    [[ -s "$state/run.before" && -s "$state/check.before" ]] || return 1
    if [[ -e "$state/legacy.running" ]]; then legacy up -d || return 1; fi
    if [[ -e "$state/unit.enabled" ]]; then sudo systemctl enable "$old_unit" || return 1; fi
    if [[ -e "$state/unit.running" ]]; then sudo systemctl start "$old_unit" || return 1; fi
    atomic_copy "$state/run.before" run || return 1
    atomic_copy "$state/check.before" check || return 1
    sudo systemctl restart "$unit" || return 1
    dc down || return 1
    rm -f "$state/active" "$state/pending"
    echo 'Previous launchers restored and existing tunnel restarted.'
}
sudo -v
case "${1:-}" in
  --rollback)
    if [[ -f "$state/active" || -f "$state/pending" ]]; then restore; else echo 'No migration to roll back.'; fi
    exit ;;
  '') ;;
  *) echo 'Usage: bash deploy/migrate-vc03.sh [--rollback]' >&2; exit 2 ;;
esac
if [[ -f "$state/pending" ]]; then echo 'Interrupted migration. Run this script with --rollback first.'; exit 1; fi
if [[ -f "$state/active" ]]; then dc up -d; "$base/check"; dc ps; exit; fi
[[ -x run && -x check && -s credentials.env ]] || { echo 'Missing original run, check or credentials.env'; exit 1; }
systemctl is-active --quiet "$unit" || { echo 'The existing OfficeRnD tunnel must be running'; exit 1; }
docker compose version >/dev/null
scopes="$base/credentials.env"
if [[ -s compose/scopes.env ]]; then scopes="$base/compose/scopes.env"
elif [[ -s scopes.env ]]; then scopes="$base/scopes.env"; fi
install -m700 run "$state/run.before"
install -m700 check "$state/check.before"
rm -f "$state/legacy.running" "$state/unit.running" "$state/unit.enabled"
if [[ -f compose/compose.yaml ]] && [[ -n "$(legacy ps --status running -q mcp)" ]]; then touch "$state/legacy.running"; fi
if systemctl is-active --quiet "$old_unit"; then touch "$state/unit.running"; fi
if systemctl is-enabled --quiet "$old_unit" 2>/dev/null; then touch "$state/unit.enabled"; fi
printf 'MCP_UID=%s\nMCP_GID=%s\nMCP_CREDENTIALS_FILE=%s\nMCP_SCOPES_FILE=%s\nMCP_SOCKET_DIR=%s\n' \
    "$(id -u)" "$(id -g)" "$base/credentials.env" "$scopes" "$state/ipc" > "$state/compose.env"
socket="$state/ipc/mcp.sock"
for tool in run check; do
    entry=relay
    [[ $tool == run ]] || entry=check
    printf '#!/bin/bash\nexec python3 %q %q\n' "$root/deploy/$entry.py" "$socket" > "$state/$tool.new"
    chmod 700 "$state/$tool.new"
done
dc config --quiet
dc build mcp
switched=false
recover(){
    local rc=$?
    trap - EXIT
    if ((rc)); then
        if $switched; then
            restore || echo "Recovery incomplete. Inspect the tunnel and run --rollback."
        else
            dc down || true
            echo 'Preflight failed. Previous server and tunnel unchanged.'
        fi
    fi
    exit "$rc"
}
trap recover EXIT
dc up -d --no-build
"$state/check.new"
sudo -v
touch "$state/pending"
switched=true
atomic_copy "$state/run.new" run
atomic_copy "$state/check.new" check
sudo systemctl restart "$unit"
"$base/check"
systemctl is-active --quiet "$unit"
if [[ -f "$state/legacy.running" ]]; then legacy stop mcp; fi
if [[ -f "$state/unit.running" || -f "$state/unit.enabled" ]]; then sudo systemctl disable --now "$old_unit"; fi
dc ps
mv "$state/pending" "$state/active"
trap - EXIT
echo 'Refresh tool discovery in ChatGPT and make a read-only call to verify the tunnel.'
