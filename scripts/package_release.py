"""Build the standalone extension ZIP; no dependencies or network required."""
from pathlib import Path
import hashlib, json, zipfile
ROOT=Path(__file__).resolve().parents[1]
def main():
    manifest=json.loads((ROOT/'manifest.json').read_text(encoding='utf-8'))
    version=manifest.get('version_name',manifest['version'])
    assert version and all(c.isalnum() or c in '.-' for c in version)
    files=[ROOT/'manifest.json',ROOT/'worker.js']
    for folder in ('core','popup','editor'):
        files.extend(p for p in (ROOT/folder).rglob('*') if p.is_file() and p.suffix in {'.js','.html','.css'})
    files.extend(ROOT/'icons'/f'icon{n}.png' for n in (16,32,48,128,512))
    out=ROOT/'dist';out.mkdir(exist_ok=True);dest=out/f'PageSnap-v{version}.zip'
    with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for p in sorted(files):
            if p.is_symlink() or not p.resolve().is_relative_to(ROOT):raise ValueError(p)
            info=zipfile.ZipInfo(p.relative_to(ROOT).as_posix(),date_time=(2020,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16
            z.writestr(info,p.read_bytes())
    with zipfile.ZipFile(dest) as z:assert z.testzip() is None and 'manifest.json' in z.namelist()
    digest=hashlib.sha256(dest.read_bytes()).hexdigest();dest.with_suffix('.zip.sha256').write_text(f'{digest}  {dest.name}\n',encoding='ascii')
    print(dest)
if __name__=='__main__':main()
