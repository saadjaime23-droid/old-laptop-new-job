"""Follows the Pi-hole step the way the guide tells it: paste the command in an SSH session and answer the blue screens."""
import re, sys, time
import pexpect, pyte

COMMAND = sys.argv[1]
screen = pyte.Screen(110, 40)
stream = pyte.ByteStream(screen)
shell = pexpect.spawn('ssh', ['-tt', '-q', '-i', 'key', '-p', '2222', '-o', 'StrictHostKeyChecking=no', '-o', 'UserKnownHostsFile=/dev/null', 'mary@localhost'], dimensions=(40, 110), env={'TERM': 'xterm-256color', 'PATH': '/usr/bin:/bin'})


def look(quiet=4):
    """What is on the screen once it has been still for a few seconds."""
    last = time.time()
    while time.time() - last < quiet:
        try:
            stream.feed(shell.read_nonblocking(65536, timeout=1))
            last = time.time()
        except pexpect.TIMEOUT:
            pass
    return '\n'.join(line.rstrip() for line in screen.display if line.strip())


look()
shell.send(COMMAND + '\r')
answered = 0
for _ in range(120):
    text = look()
    if re.search(r'Installation complete!|Update complete!', text) and not re.search(r'<\s*OK\s*>', text):
        print(text, f'\nDone after {answered} screens.')
        sys.exit(0 if answered else 1)
    if re.search(r'exit(ed|ing) (at|installer)', text, re.I):
        print(text)
        sys.exit('The installer closed before the end.')
    if not re.search(r'<\s*(OK|Yes|Continue)\s*>', text):
        continue
    answered += 1
    print(f'---- screen {answered}\n{re.sub(r"password is .*", "password is ...", text)}', flush=True)
    # The guide: on "Static IP Needed" the marked button is Exit, so the left arrow comes first. On the others, Enter.
    if 'Static IP Needed' in text:
        shell.send('\x1bOD')
        look(2)
    shell.send('\r')
sys.exit('It never finished.')
