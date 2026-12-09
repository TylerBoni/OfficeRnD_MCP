#!/usr/bin/env python3
"""Forward MCP stdio to one Unix socket session without altering message framing."""
import os
import select
import socket
import sys
import time

def relay(path, stdin=0, stdout=None):
    stdout = sys.stdout.buffer if stdout is None else stdout
    with socket.socket(socket.AF_UNIX) as stream:
        for i in range(100):
            try:
                stream.connect(path)
                break
            except (FileNotFoundError, ConnectionRefusedError):
                if i == 99:
                    raise SystemExit('OfficeRnD socket unavailable')
                time.sleep(.2)
        readers = [stream, stdin]
        while True:
            for src in select.select(readers, [], [])[0]:
                if src == stdin:
                    data = os.read(stdin, 65536)
                    if not data:
                        stream.shutdown(socket.SHUT_WR)
                        readers.remove(stdin)
                    else:
                        stream.sendall(data)
                else:
                    data = stream.recv(65536)
                    if not data:
                        return
                    stdout.write(data)
                    stdout.flush()

if __name__ == '__main__':
    relay(sys.argv[1])
