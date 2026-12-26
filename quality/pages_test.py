from pathlib import Path
import unittest,tempfile,json
from pages import build,verify

class Publication(unittest.TestCase):
 def test_swapped_stale_and_broken(self):
  with tempfile.TemporaryDirectory(dir=Path.cwd()) as tmp:
   dst=Path(tmp)
   classic=dst/'classic'
   classic.mkdir()
   for ext in ['html','wasm','js','pck']:
    (classic/('index.'+ext)).write_text('Godot')
   build(dst)
   verify(dst)
   path=dst/'version.json'
   current=json.loads(path.read_text())
   self.assertEqual(current['schema'],13)
   path.write_text(json.dumps({**current,'schema':12}))
   with self.assertRaises(ValueError):verify(dst)
   build(dst)
   actual=(dst/'index.html').read_bytes()
   for data in [b'Godot',actual+b'<!--old-->']:
    (dst/'index.html').write_bytes(data)
    with self.assertRaises(ValueError):verify(dst)
   (dst/'index.html').write_bytes(actual)
   (classic/'index.pck').unlink()
   with self.assertRaises(ValueError):verify(dst)
if __name__=='__main__':unittest.main()
