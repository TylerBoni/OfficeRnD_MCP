#!/usr/bin/env python3
"""Exercise discovery and one real read. Never display member details."""
import argparse
import json
import socket
import time

def check(path, discovery_only=False):
    with socket.socket(socket.AF_UNIX) as sock:
        sock.settimeout(50)
        for i in range(100):
            try:
                sock.connect(path)
                break
            except (FileNotFoundError, ConnectionRefusedError):
                if i == 99:
                    raise SystemExit('OfficeRnD socket unavailable')
                time.sleep(.2)
        with sock.makefile('r', encoding='utf-8') as reader:
            def rpc(method, params, ident=None):
                req = dict(jsonrpc='2.0', method=method, params=params)
                if ident is not None:
                    req['id'] = ident
                sock.sendall((json.dumps(req)+'\n').encode())
                if ident is None:
                    return
                for line in reader:
                    r = json.loads(line)
                    if r.get('id') == ident:
                        if 'error' in r:
                            raise SystemExit('MCP error during '+method)
                        return r['result']
                raise SystemExit('Connection closed during '+method)
            rpc('initialize', dict(protocolVersion='2025-03-26', capabilities={}, clientInfo=dict(name='check', version='1')), 1)
            rpc('notifications/initialized', {})
            names = {t['name'] for t in rpc('tools/list', {}, 2)['tools']}
            if 'configure_officernd' in names or 'list_members' not in names:
                raise SystemExit('Unexpected MCP registry for a preconfigured server')
            if discovery_only:
                print(f'{len(names)} preconfigured MCP tools discovered. No OfficeRnD request made.')
                return
            result = rpc('tools/call', dict(name='list_members', arguments={'limit': 1}), 3)
            if result.get('isError'):
                raise SystemExit('Member read failed. Check credentials and flex.community.members.read.')
            records = json.loads(result['content'][0]['text'])
            if not isinstance(records, list) or len(records) > 1:
                raise SystemExit('Unexpected members response or ignored limit')
            print(f'{len(names)} MCP tools discovered. Member read returned {len(records)} record(s).')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('socket')
    parser.add_argument('--discovery-only', action='store_true')
    args = parser.parse_args()
    check(args.socket, args.discovery_only)
