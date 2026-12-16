#!/usr/bin/env python3
"""Build js/i18n/vi/mXX.js from src/index_vi.txt (titles) and src/vi/mXX.txt (lesson content).

Usage: python3 tools/i18n/gen.py [m01 m02 ...]
"""
import json, re, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, 'src')
OUT = os.path.join(HERE, '..', '..', 'js', 'i18n', 'vi')
J = lambda s: json.dumps(s, ensure_ascii=False)


def read_index():
    mods, cur = {}, None
    for line in open(f'{ROOT}/index_vi.txt', encoding='utf-8').read().strip().split('\n'):
        if line.startswith('## '):
            mid, title, blurb = [x.strip() for x in line[3:].split(' | ')]
            cur = mods[mid] = {'title': title, 'blurb': blurb, 'lessons': {}}
        else:
            lid, title, summary, learn = [x.strip() for x in line.strip().split(' | ')]
            cur['lessons'][lid] = {'title': title, 'summary': summary, 'learn': [x.strip() for x in learn.split(' ; ')]}
    return mods


def parse_fields(lines):
    """Turn ['::k v', '::k2', 'line', ...] into [(k, v)] keeping multi-line values."""
    out, key, buf = [], None, []
    def flush():
        if key is not None:
            out.append((key, '\n'.join(buf).strip('\n')))
    for ln in lines:
        m = re.match(r'^::([\w.\-]+)(?: (.*))?$', ln)
        if m:
            flush(); key = m.group(1); buf = [m.group(2)] if m.group(2) is not None else []
        else:
            buf.append(ln)
    flush()
    return out


def parse_content(path):
    text = open(path, encoding='utf-8').read().rstrip('\n')
    lessons, quiz = {}, []
    blocks = re.split(r'^@@ ', text, flags=re.M)
    for b in blocks:
        if not b.strip():
            continue
        head, *rest = b.split('\n')
        lid = head.strip()
        if lid == 'quiz':
            cur = None
            for k, v in parse_fields(rest):
                if k == 'q':
                    cur = {'q': v}; quiz.append(cur)
                elif k == 'o':
                    cur['o'] = [x.strip() for x in v.split('||')]
                elif k == 'e':
                    cur['e'] = v
            continue
        L = lessons[lid] = {'steps': []}
        parts = re.split(r'^## (\d+)\s*$', '\n'.join(rest), flags=re.M)
        pre = parts[0].split('\n')
        for k, v in parse_fields(pre):
            if k == 'metrics':
                L['metrics'] = {a.split('=', 1)[0].strip(): a.split('=', 1)[1].strip() for a in v.split(' | ')}
            elif k.startswith('lab.'):
                put_lab(L.setdefault('lab', {}), k[4:], v)
        for i in range(1, len(parts), 2):
            idx = int(parts[i]) - 1
            while len(L['steps']) <= idx:
                L['steps'].append({})
            S = L['steps'][idx]
            for k, v in parse_fields(parts[i + 1].split('\n')):
                m = re.match(r'note(\d+)\.(title|text)$', k)
                if m:
                    notes = S.setdefault('notes', [])
                    j = int(m.group(1)) - 1
                    while len(notes) <= j:
                        notes.append({})
                    notes[j][m.group(2)] = v
                elif k.startswith('lab.'):
                    put_lab(S.setdefault('lab', {}), k[4:], v)
                elif k in ('title', 'text', 'key'):
                    S[k] = v
                else:
                    raise SystemExit(f'{path}: unknown field {k} in {lid} step {idx + 1}')
    return lessons, quiz


def put_lab(lab, k, v):
    if k == 'title':
        lab['title'] = v; return
    parts = k.split('.', 1)
    ctl = lab.setdefault('controls', {})
    if len(parts) == 1:
        cur = ctl.get(parts[0])
        if isinstance(cur, list):
            cur[0] = v
        else:
            ctl[parts[0]] = v
    else:
        cur = ctl.get(parts[0])
        if not isinstance(cur, list):
            cur = ctl[parts[0]] = [cur, {}]
        cur[1][parts[1]] = v


def js_value(v, ind):
    pad = '  ' * ind
    if isinstance(v, dict):
        if not v:
            return '{}'
        items = [f"{pad}  {J(k) if not re.match(r'^[A-Za-z_]\w*$', k) else k}: {js_value(x, ind + 1)}," for k, x in v.items()]
        return '{\n' + '\n'.join(items) + f'\n{pad}}}'
    if isinstance(v, list):
        if all(isinstance(x, str) for x in v) and sum(len(x) for x in v) < 160:
            return J(v)
        if not v:
            return '[]'
        items = [f'{pad}  {js_value(x, ind + 1)},' for x in v]
        return '[\n' + '\n'.join(items) + f'\n{pad}]'
    if v is None:
        return 'null'
    return J(v)


def main(only=None):
    idx = read_index()
    for mid, d in idx.items():
        if only and mid not in only:
            continue
        mod = {'title': d['title'], 'blurb': d['blurb'], 'lessons': {}}
        cpath = f'{ROOT}/vi/{mid}.txt'
        content, quiz = parse_content(cpath) if os.path.exists(cpath) else ({}, [])
        for lid, l in d['lessons'].items():
            mod['lessons'][lid] = {**l, **content.get(lid, {})}
        for lid in content:
            if lid not in d['lessons']:
                raise SystemExit(f'{mid}: content for unknown lesson {lid}')
        if quiz:
            mod['quiz'] = quiz
        body = js_value(mod, 0)
        open(f'{OUT}/{mid}.js', 'w', encoding='utf-8').write(
            f'// Vietnamese text for {mid}. Keys match the English module; anything missing falls back to English.\n'
            f'// Generated from i18n source files; edit the source, not this file.\nexport default {body};\n')
    print('ok')


if __name__ == '__main__':
    main(set(sys.argv[1:]) or None)
