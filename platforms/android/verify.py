"""Compare the contents of the actual app archives with the browser build."""

from pathlib import Path
from zipfile import ZipFile
import json
import sys

root = Path(__file__).resolve().parent
web = root.parents[1] / 'play'
outputs = root / 'android/app/build/outputs'
archives = {
    outputs / 'apk/debug/app-debug.apk': 'assets/',
    outputs / 'bundle/release/app-release.aab': 'base/assets/',
}
if len(sys.argv) == 2:
    archives = {Path(sys.argv[1]): 'assets/'}
for archive, assets in archives.items():
    with ZipFile(archive) as app:
        config = json.loads(app.read(assets + 'capacitor.config.json'))
        if config['appId'] != 'games.kaosjammo.lastbeacon' or config.get('server', {}).get('url'):
            raise SystemExit(f'Unexpected application or remote origin in {archive}')
        for extra in ['licences/Capacitor.txt', 'licences/The-Last-Beacon.txt', 'licences/Apache-2.0.txt', 'public/unsupported.html']:
            if not app.read(assets + extra):
                raise SystemExit(f'Empty Android resource in {archive.name} at {extra}')
        files = [file for file in web.rglob('*') if file.is_file() and not file.name.startswith('.')]
        for file in files:
            name = assets + 'public/' + file.relative_to(web).as_posix()
            if name not in app.namelist() or file.read_bytes() != app.read(name):
                raise SystemExit(f'Stale game asset in {archive.name} at {name}')
        print(f'{archive.name} matches all {len(files)} game files')
