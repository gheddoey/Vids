"""Align a known script to ASR word times (for long voiceovers, any language).

Usage: python3 tools/align_vo.py <script.md> <asr_words.json> <out.json> [time_scale]

- script.md: '## ' headings start sections; paragraphs are blank-line separated;
  everything before the first '---' is ignored.
- asr_words.json: [{w, s, e}] from faster-whisper (word_timestamps=True).
- time_scale: multiply ASR times (e.g. 1.25 when the audio was slowed to 0.8x after ASR).

Script tokens are matched to ASR tokens with difflib; unmatched script words get
times interpolated between their matched neighbours. Output lines are sentences
with para/sec indices and per-word times, ready for prep_vo.py.
"""

import difflib
import json
import re
import sys


def norm(w):
    return re.sub(r"[^\w]", '', w.lower())


def toks(text):
    return [t for t in re.split(r"[\s\-]+", text) if norm(t)]


def main(md, asr, out, scale=1.0):
    body = open(md).read().split('---', 1)[1]
    paras, sec = [], -1
    for block in re.split(r'\n\s*\n', body):
        block = block.strip()
        if not block:
            continue
        if block.startswith('#'):
            sec += 1
            continue
        paras.append((sec, ' '.join(block.split())))

    words = []  # script words: (token, para, sec, sentence)
    sentences = []
    for pi, (si, text) in enumerate(paras):
        for sent in re.split(r'(?<=[.!?])\s+', text):
            sid = len(sentences)
            sentences.append({'text': sent, 'para': pi, 'sec': si})
            for t in toks(sent):
                words.append({'w': t, 'para': pi, 'sec': si, 'sent': sid})

    aw = [w for w in json.load(open(asr)) for _ in [0]]
    # split ASR hyphenated tokens the same way
    asr_t = []
    for w in aw:
        parts = toks(w['w'])
        n = max(1, len(parts))
        for k, p in enumerate(parts):
            d = (w['e'] - w['s']) / n
            asr_t.append({'w': p, 's': (w['s'] + d * k) * scale, 'e': (w['s'] + d * (k + 1)) * scale})

    a = [norm(w['w']) for w in words]
    b = [norm(w['w']) for w in asr_t]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            words[blk.a + k]['s'] = asr_t[blk.b + k]['s']
            words[blk.a + k]['e'] = asr_t[blk.b + k]['e']
    matched = sum('s' in w for w in words)

    # interpolate gaps by character weight
    i = 0
    n = len(words)
    while i < n:
        if 's' in words[i]:
            i += 1
            continue
        j = i
        while j < n and 's' not in words[j]:
            j += 1
        t0 = words[i - 1]['e'] if i > 0 else (words[j]['s'] - 0.4 * (j - i) if j < n else 0)
        t1 = words[j]['s'] if j < n else t0 + 0.35 * (j - i)
        wt = [len(words[k]['w']) + 2 for k in range(i, j)]
        tot = sum(wt)
        t = t0
        for k, ww in zip(range(i, j), wt):
            d = (t1 - t0) * ww / tot
            words[k]['s'], words[k]['e'] = t, t + d
            t += d
        i = j

    lines = []
    for sid, s in enumerate(sentences):
        ws = [w for w in words if w['sent'] == sid]
        lines.append({
            'text': s['text'], 'para': s['para'], 'sec': s['sec'],
            's': round(ws[0]['s'], 3), 'e': round(ws[-1]['e'], 3),
            'words': [{'w': w['w'], 's': round(w['s'], 3), 'e': round(w['e'], 3)} for w in ws],
        })
    keep = {}
    for i in range(1, len(lines)):
        if lines[i]['sec'] != lines[i - 1]['sec']:
            keep[str(i)] = 0.75
        elif lines[i]['para'] != lines[i - 1]['para']:
            keep[str(i)] = 0.4
    json.dump({'gap': 0.22, 'keepGapBefore': keep, 'lines': lines}, open(out, 'w'), indent=1, ensure_ascii=False)
    print(f'{matched}/{len(words)} script words matched to ASR; {len(lines)} lines, {len(paras)} paragraphs')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else 1.0)
