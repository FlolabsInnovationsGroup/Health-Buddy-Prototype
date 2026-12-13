"""Organ tag fixes for the Human Atlas (assets/models/atlas/atlas.json.gz).

BodyParts3D files the brain's ventricles (fluid spaces) under the heart system, and many
deep brain structures carry no organ tag, so they showed up as "heart" pieces or as loose
untagged pieces when the anatomy was exploded. This moves them to the brain.

Used by build-atlas.py; can also be run on its own:  python3 atlas_organ_fix.py atlas.json.gz
"""
import gzip, json, re, sys

NOT_BRAIN = re.compile(r'nerve|ganglion|ciliary|tentorium|central canal of spinal')

def fix(atlas):
    parts = atlas['parts']
    brain = [p for p in parts if p.get('organ') == 'brain']
    lo = [min(p['bounds'][0][i] for p in brain) for i in range(3)]
    hi = [max(p['bounds'][1][i] for p in brain) for i in range(3)]
    moved = 0
    for p in parts:
        if p.get('organ') or p['system'] not in ('cardiac', 'nervous'):
            continue
        c = [(p['bounds'][0][i] + p['bounds'][1][i]) / 2 for i in range(3)]
        if all(lo[i] <= c[i] <= hi[i] for i in range(3)):
            if NOT_BRAIN.search(p['name'].lower()):
                continue
            p['system'] = 'nervous'; p['organ'] = 'brain'; moved += 1
        elif p['system'] == 'cardiac' and p['name'].lower() == 'wall of ventricle':
            p['organ'] = 'heart'; moved += 1
    organs = {}
    for p in parts:
        if p.get('organ'): organs.setdefault(p['organ'], []).append(p['id'])
    atlas['organs'] = organs
    return moved

if __name__ == '__main__':
    path = sys.argv[1]
    atlas = json.load(gzip.open(path))
    n = fix(atlas)
    with gzip.open(path, 'wt', compresslevel=9) as f:
        json.dump(atlas, f, separators=(',', ':'))
    print('re-tagged', n, {k: len(v) for k, v in atlas['organs'].items()})
