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
   self.assertEqual(current['schema'],18)
   help_text = (dst / 'help/index.html').read_text(encoding='utf8')
   self.assertIn(f'存檔格式為 v{current["schema"]}', help_text)
   self.assertIn('U 開啟港區地圖', help_text)
   self.assertIn('M 開啟群島來信', help_text)
   self.assertNotIn('寫入 v9', help_text)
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
