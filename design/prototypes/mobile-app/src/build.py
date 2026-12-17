"""Build the mobile app prototype: inline images and the privacy policy into ../index.html.
Run from this folder:  python3 build.py"""
import base64, json, pathlib
here = pathlib.Path(__file__).parent
s = (here / 'app.src.html').read_text(encoding='utf-8')
img = lambda f, t: f'data:image/{t};base64,' + base64.b64encode((here / f).read_bytes()).decode()
for k, v in {'__SBAR__': (here / 'sbar.txt').read_text().strip(), '__LOGO__': img('logo-t.png', 'png'), '__ICON__': img('icon.png', 'png'),
             '__COVT__': img('cov-tahseen.jpg', 'jpeg'), '__COVQ__': img('cov-qasas.jpg', 'jpeg'), '__COVF__': img('cov-fiqh.jpg', 'jpeg'), '__COVS__': img('cov-tasawwuf.jpg', 'jpeg')}.items():
    s = s.replace(k, v)
s = s.replace('"__POLICY__"', json.dumps((here / '../../../content/privacy-policy.txt').read_text(encoding='utf-8')))
(here / '../index.html').write_text(s, encoding='utf-8')
print('wrote', (here / '../index.html').resolve())
