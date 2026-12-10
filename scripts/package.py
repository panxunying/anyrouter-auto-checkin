from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
target = root.parent / 'anyrouter-auto-checkin.zip'
with ZipFile(target, 'w', ZIP_DEFLATED) as archive:
    for path in sorted(root.rglob('*')):
        relative = path.relative_to(root)
        if not path.is_file() or any(part in {'artifacts', 'node_modules', '.git', '__pycache__', 'tests', 'scripts'} for part in relative.parts):
            continue
        if path.name in {'.DS_Store', '.gitignore', 'package.json', 'package-lock.json'}:
            continue
        archive.write(path, Path(root.name) / relative)
print(target)
