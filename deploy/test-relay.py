#!/usr/bin/env python3
"""Start the real stdio relay and require an MCP handshake (no API requests)."""
import json
import pathlib
import select
import subprocess
import sys

p = subprocess.Popen([sys.executable, str(pathlib.Path(__file__).with_name('relay.py')), sys.argv[1]],
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE)
try:
    msg = dict(jsonrpc='2.0', id=1, method='initialize', params=dict(protocolVersion='2025-03-26',
               capabilities={}, clientInfo=dict(name='relay-test', version='1')))
    p.stdin.write(json.dumps(msg).encode() + b'\n')
    p.stdin.flush()
    if not select.select([p.stdout], [], [], 30)[0]:
        sys.exit('Relay timed out')
    res = json.loads(p.stdout.readline())
    if res.get('id') != 1 or 'capabilities' not in res.get('result', {}):
        sys.exit('Unexpected MCP handshake')
    print('Host stdio relay completed MCP handshake.')
finally:
    p.terminate()
    p.wait(timeout=5)
