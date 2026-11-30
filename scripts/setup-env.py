from pathlib import Path
from urllib.parse import urlsplit, quote
from getpass import getpass
import re, secrets
root = Path(__file__).resolve().parent.parent
file = root / 'backend' / '.env'
if file.exists():
    raise SystemExit('backend/.env already exists. Edit it manually rather than overwriting your secrets.')
host = None
for parent in root.parents:
    previous = parent / 'Task-03-FinanceFlow' / 'Task-03-FinanceFlow' / 'backend' / '.env'
    alternate = parent / 'Task-03-FinanceFlow' / 'backend' / '.env'
    student = parent / 'Task-02-StudentHub' / 'backend' / '.env'
    for candidate in (previous, alternate, student):
        if candidate.is_file():
            match = re.search(r'^MONGODB_URI\s*=\s*(.+)$', candidate.read_text(), re.M)
            if match:
                try:
                    h = urlsplit(match.group(1).strip().strip('"\'')).hostname
                    if h and h.endswith('.mongodb.net'):
                        host = h; break
                except ValueError: pass
    if host: break
if host:
    print('Existing Atlas hostname detected:', host)
    use = input('Use this cluster for CareerConnect? [Y/n] ').strip().lower()
    if use not in ('','y','yes'): host=None
if not host: host=input('Atlas SRV hostname (from Connect > Drivers): ').strip()
if not re.fullmatch(r'[a-zA-Z0-9.-]+\.mongodb\.net',host): raise SystemExit('Enter only the real Atlas hostname, not a URL or placeholder.')
pw=getpass('Password for careerconnect_user: ')
if not pw: raise SystemExit('Password cannot be empty.')
uri=f'mongodb+srv://careerconnect_user:{quote(pw,safe="")}@{host}/careerconnect?retryWrites=true&w=majority'
file.write_text(f'PORT=5004\nNODE_ENV=development\nAPP_ORIGIN=http://localhost:5176\nMONGODB_URI={uri}\nJWT_SECRET={secrets.token_hex(64)}\n');file.chmod(0o600)
print('CareerConnect .env created. Secrets were not printed.')
