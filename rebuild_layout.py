import pathlib, zlib, hashlib
parts = pathlib.Path('layoutparts')
data = zlib.decompress(b''.join(p.read_bytes() for p in sorted(parts.glob('layoutpart*.bin'))))
assert hashlib.sha256(data).hexdigest() == 'cfb3868fc43e2280d1465575c2a3dfe184f545762fa4103914e009b7670a8998'
target = pathlib.Path('models/Layout.glb')
target.parent.mkdir(exist_ok=True)
target.write_bytes(data)
