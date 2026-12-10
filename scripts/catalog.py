from pathlib import Path
from urllib.parse import quote
import json
root=Path(__file__).resolve().parents[1]
models=root/'models'
files=sorted((p for p in models.rglob('*') if p.is_file() and p.suffix.lower()=='.glb'),key=lambda p:str(p).lower())
(root/'models.json').write_text(json.dumps([{'name':p.relative_to(models).as_posix(),'url':'./'+quote(p.relative_to(root).as_posix(),safe='/'),'bytes':p.stat().st_size} for p in files],ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'{len(files)} GLB incluidos en el catálogo.')