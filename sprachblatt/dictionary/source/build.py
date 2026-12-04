"""Build a German–English search index from Frank Richter's Ding dictionary (GPL-2.0-or-later)."""
import collections
import gzip
import json
import lzma
import pathlib
import re
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_SIZE = 2048
ALTERNATIVES = re.compile(r"; (?![^{}]*\})(?![^\[\]]*\])(?![^()]*\))")
ANNOTATIONS = re.compile(r"\{[^{}]*\}|\[[^\[\]]*\]|<[^<>]*>|\([^()]*\)|(?<!\S)/[^/]+/(?!\S)")
GERMAN_ARTICLE = re.compile(r"^(der|die|das)\s+")
ENGLISH_VERB = re.compile(r"^to\s+")
SPACE = re.compile(r"\s+")
TRANSLITERATE = str.maketrans({'ä':'ae','ö':'oe','ü':'ue','ß':'ss','’':"'",'‘':"'",'‐':'-','‑':'-'})

def fold(s):
    s = s.lower().translate(TRANSLITERATE)
    s = ''.join(ch for ch in unicodedata.normalize('NFKD', s) if not unicodedata.combining(ch))
    return SPACE.sub(' ', s).strip(' \t.,!?;:„“”"…')

def aliases(side, de):
    for original in ALTERNATIVES.split(side):
        plain = fold(ANNOTATIONS.sub('', original))
        if plain:
            yield plain
            bare = (GERMAN_ARTICLE if de else ENGLISH_VERB).sub('', plain)
            if bare and bare != plain:
                yield bare

def write(relative, value):
    out = ROOT / (relative + '.gz')
    out.parent.mkdir(exist_ok=True)
    out.write_bytes(gzip.compress(json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode('utf-8'), compresslevel=7, mtime=0))

def main():
    rows, heads, secondary = [], [], []
    with lzma.open(ROOT / 'source' / 'de-en.txt.xz', 'rt', encoding='utf-8') as fd:
        for line in fd:
            if not line.strip() or line.startswith('#'):
                continue
            de, en = line.rstrip('\r\n').split(' :: ', 1)
            de_forms, en_forms = de.split(' | '), en.split(' | ')
            assert len(de_forms) == len(en_forms)
            heads.append((de_forms[0], en_forms[0]))
            secondary.extend(zip(de_forms[1:], en_forms[1:]))
    rows = heads + secondary
    assert len(rows) == 411972
    mapping = collections.defaultdict(lambda: collections.defaultdict(list))
    for i, (de, en) in enumerate(rows):
        for is_de, text in [(True,de),(False,en)]:
            posting = (i + 1) * (1 if is_de else -1)
            for key in set(aliases(text, is_de)):
                bucket = key[0] if 'a' <= key[0] <= 'z' else 'other'
                mapping[bucket][key].append(posting)
    for char, group in mapping.items():
        write('indexes/' + char + '.json', sorted((k, v[0] if len(v) == 1 else v) for k,v in group.items()))
    for offset in range(0, len(rows), DATA_SIZE):
        write(f'entries/{offset // DATA_SIZE}.json', rows[offset:offset+DATA_SIZE])
    print(f'{len(heads)} main groups, {len(secondary)} additional groups, {sum(len(x) for x in mapping.values())} indexed forms')

if __name__ == '__main__':
    main()
