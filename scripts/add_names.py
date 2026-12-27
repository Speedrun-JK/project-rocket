# Adds new people to Moon City. Names are only ever added at the END, so nobody's house moves.
# Usage: python scripts/add_names.py yt names.txt     (one username per line; yt or ig)
import json, os, re, sys
team, src = sys.argv[1], sys.argv[2]; assert team in ('yt', 'ig'), 'use yt or ig'
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'city', 'data', team + '.json'); d = json.load(open(f, encoding='utf8')); have = {n.lower() for n in d['names']}; new = []
for line in open(src, encoding='utf-8-sig'):
    n = line.strip().lstrip('@')
    if not n or n.lower() in have: continue
    if not re.fullmatch(r'[\w\u0e00-\u0e7f.\-]{2,30}', n): print('skipped:', n); continue
    have.add(n.lower()); new.append(n)
d['names'] += new; json.dump(d, open(f, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print('added', len(new), 'total', len(d['names']))
