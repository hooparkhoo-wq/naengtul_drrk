# 명예의 전당 레시피 사진 목록 만들기 (GitHub Actions에서 실행)
# 만개의레시피 원문 페이지의 대표 사진(og:image) 주소를 모아 assets/hall-img.json 으로 저장해요.
# 앱은 이 파일(같은 사이트 안의 파일)을 읽어서 사진을 띄우므로, 아이폰 웹에서도 브라우저 차단(CORS) 없이 동작해요.
# 이미 찾은 주소는 캐시(.hall-img-cache.json)로 다음 실행에 재사용하고, 새로 읽는 건 한 번에 최대 MAX개까지만 읽어요.
import os, re, json, glob, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

MAX = 700
CACHE = '.hall-img-cache.json'
found = glob.glob('**/src/main/assets/hall.js', recursive=True)
if not found:
    raise SystemExit('hall.js 없음')
assets = os.path.dirname(found[0])
ids = list(dict.fromkeys(re.findall(r'\[(\d{4,9}),"', open(found[0], encoding='utf-8').read())))
old = {}
for p in (CACHE, os.path.join(assets, 'hall-img.json')):
    try:
        old.update({k: v for k, v in json.load(open(p, encoding='utf-8')).items() if v})
    except Exception:
        pass
UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
PATS = [re.compile(r'<meta[^>]+property=["\']og:image["\'][^>]*content=["\']([^"\']+)', re.I),
        re.compile(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*property=["\']og:image', re.I),
        re.compile(r'id=["\']main_thumbs["\'][^>]*src=["\']([^"\']+)', re.I)]

def photo(i):
    try:
        req = urllib.request.Request(f'https://m.10000recipe.com/recipe/{i}', headers={'User-Agent': UA, 'Accept-Language': 'ko-KR,ko;q=0.9'})
        html = urllib.request.urlopen(req, timeout=15).read().decode('utf-8', 'ignore')
        for p in PATS:
            m = p.search(html)
            if m:
                u = m.group(1).replace('&amp;', '&').strip()
                if u.startswith('//'):
                    u = 'https:' + u
                u = re.sub(r'^http://', 'https://', u, flags=re.I)
                if re.match(r'^https://[^\s"\'<>]{4,600}$', u):
                    return i, u
    except Exception:
        pass
    finally:
        time.sleep(0.2)
    return i, ''

todo = [i for i in ids if not old.get(i)][:MAX]
print(f'{len(ids)} recipes, cached {len(ids) - len(todo)}, fetching {len(todo)}')
with ThreadPoolExecutor(4) as ex:
    for i, u in ex.map(photo, todo):
        if u:
            old[i] = u
res = {i: old[i] for i in ids if old.get(i)}
print(f'new photos found: {sum(1 for i in todo if old.get(i))}/{len(todo)}')
for p in (CACHE, os.path.join(assets, 'hall-img.json')):
    with open(p, 'w', encoding='utf-8') as fp:
        json.dump(res, fp, ensure_ascii=False)
print(f'hall-img.json: {len(res)}/{len(ids)} photos')
