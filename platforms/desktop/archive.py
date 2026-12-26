"""Create portable offline downloads. Keep the Linux executable bits."""
from pathlib import Path
from hashlib import sha256
from shutil import make_archive

root = Path(__file__).resolve().parent / "dist" / "offline"
hashes = []
for target, name, fmt, exe in [
    ("linux", "linux", "gztar", "LastBeacon"),
    ("win32", "windows", "zip", "LastBeacon.exe"),
]:
    folder = f"The Last Beacon-{target}-x64"
    if not (root / folder / exe).is_file():
        raise SystemExit(f"Run npm run package first. Missing {folder}/{exe}.")
    path = Path(make_archive(str(root / f"LastBeacon-{name}-x64"), fmt, root, folder))
    digest = sha256()
    with path.open("rb") as file:
        for block in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(block)
    hashes.append(f"{digest.hexdigest()}  {path.name}\n")
    print(path)
(root / "SHA256SUMS").write_text("".join(hashes), encoding="ascii")
