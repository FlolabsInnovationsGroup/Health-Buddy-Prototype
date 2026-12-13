"""Build Health Flo's Human Atlas model folder (assets/models/atlas/).

Inputs:
  1. a healthbuddy-3d public/models folder (atlas.json + body-N.bin.gz, BodyParts3D 4.0, CC BY 4.0)
  2. Health Flo's assets/models/organs.glb (Z-Anatomy, CC BY-SA 4.0)
  3. js/muscle-atlas.jsx (muscle names used by the app)
Output folder gets: atlas.json.gz, body-N.bin.gz (copied), extras.bin.gz.

BodyParts3D has no thyroid gland, no lung surfaces and only part of the liver surface,
so those come from organs.glb, moved into the atlas frame with a least-squares fit on
organs both models share (kidneys, adrenals, gallbladder, pancreas, spleen, stomach, thymus).
Each part also gets: organ (key in organ-atlas.jsx), area (soreness area) and muscle
(muscle-atlas.jsx id) where they apply.

Usage: python3 -I scripts/build-atlas.py SRC_MODELS ORGANS_GLB MUSCLE_ATLAS_JSX OUT_DIR
"""
import gzip, json, re, shutil, struct, sys
from pathlib import Path
import numpy as np

src, organs_glb, ma_jsx, out = map(Path, sys.argv[1:5])
out.mkdir(parents=True, exist_ok=True)
atlas = json.loads((src / 'atlas.json').read_text())
P = {p['id']: p for p in atlas['parts']}
C = {c['name']: c for c in atlas['concepts']}

# ---------- read organs.glb (plain glTF, translation-only nodes)
def load_glb(path):
    b = path.read_bytes()
    jl = struct.unpack('<I', b[12:16])[0]; js = json.loads(b[20:20 + jl]); off = 20 + jl
    bl = struct.unpack('<I', b[off:off + 4])[0]; bin_ = b[off + 8:off + 8 + bl]
    def acc(i):
        a = js['accessors'][i]; v = js['bufferViews'][a['bufferView']]
        ct = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a['componentType']]
        n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        st = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        arr = np.frombuffer(bin_, ct, a['count'] * n, st)
        return (arr.reshape(a['count'], n) if n > 1 else arr).copy()
    res = {}
    for nd in js['nodes']:
        if 'mesh' not in nd: continue
        assert not any(k in nd for k in ('matrix', 'rotation', 'scale'))
        t = np.array(nd.get('translation', [0, 0, 0]))
        Ps, Ns, Is, base = [], [], [], 0
        for pr in js['meshes'][nd['mesh']]['primitives']:
            p = acc(pr['attributes']['POSITION']) + t
            Ps.append(p); Ns.append(acc(pr['attributes']['NORMAL'])); Is.append(acc(pr['indices']).astype(np.uint32) + base); base += len(p)
        res[nd['name']] = (np.concatenate(Ps), np.concatenate(Ns), np.concatenate(Is))
    return res
O = load_glb(organs_glb)

def abox(names):
    ps = [P[e] for n in names for e in C[n]['elements'] if e in P]
    return np.min([p['bounds'][0] for p in ps], 0), np.max([p['bounds'][1] for p in ps], 0)

def fit(pairs):
    X, Y = [], []
    for k, names in pairs:
        lo, hi = abox(names); p = O[k][0]; ol, oh = p.min(0), p.max(0)
        for f in (0, .5, 1): X.append(ol + (oh - ol) * f); Y.append(lo + (hi - lo) * f)
    X, Y = np.array(X), np.array(Y)
    return np.array([np.linalg.lstsq(np.c_[X[:, a], np.ones(len(X))], Y[:, a], rcond=None)[0] for a in range(3)])

TORSO = fit([('kidneys', ['kidney']), ('adrenals', ['adrenal gland']), ('gallbladder', ['gallbladder']), ('pancreas', ['pancreas']),
             ('spleen', ['spleen']), ('stomach', ['stomach']), ('thymus', ['thymus'])])
UPPER = fit([('thymus', ['thymus']), ('pituitary', ['pituitary gland']), ('brain', ['brain']), ('stomach', ['stomach']),
             ('spleen', ['spleen']), ('adrenals', ['adrenal gland'])])
# Thyroid: same scale as the upper fit, centred on the trachea just below the cricoid cartilage
# (isthmus over tracheal rings 2 to 4); parathyroids keep their place behind the thyroid lobes.
tp = O['thyroid'][0]; tc = (tp.min(0) + tp.max(0)) / 2
cric_lo, _ = abox(['cricoid cartilage']); tr_lo, tr_hi = abox(['trachea'])
goal = np.array([0.0, cric_lo[1] - 0.008, (tr_lo[2] + tr_hi[2]) / 2 + 0.012])
NECK = np.c_[UPPER[:, 0], goal - UPPER[:, 0] * tc]

EXTRA = [  # (part id, name, system, organ, source node, transform, split side, glass)
    ('HF-thyroid', 'Thyroid gland', 'endocrine', 'thyroid', 'thyroid', NECK, None, False),
    ('HF-parathyroid', 'Parathyroid glands', 'endocrine', 'parathyroid', 'parathyroid', NECK, None, False),
    ('HF-lung-right', 'Right lung', 'respiratory', 'lungs', 'lungs', TORSO, -1, True),
    ('HF-lung-left', 'Left lung', 'respiratory', 'lungs', 'lungs', TORSO, 1, True),
    ('HF-liver', 'Liver', 'digestive', 'liver', 'liver', TORSO, None, False),
]
buf = bytearray(); extra_parts = []
def align():
    while len(buf) % 4: buf.append(0)
for pid, name, system, organ, node, Tm, side, glass in EXTRA:
    p, n, idx = O[node]
    tri = idx.reshape(-1, 3)
    if side is not None:  # split both lungs by side (x>0 is the body's left in this frame)
        cx = p[tri].mean(1)[:, 0]; tri = tri[(cx * side) > 0]
        used = np.unique(tri); remap = np.full(len(p), -1, np.int64); remap[used] = np.arange(len(used))
        p, n, tri = p[used], n[used], remap[tri]
    q = (p * Tm[:, 0] + Tm[:, 1]).astype(np.float32)
    nn = n / Tm[:, 0]; nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-12
    ns = np.clip(np.round(nn * 32767), -32767, 32767).astype(np.int16)
    align(); po = len(buf); buf += q.tobytes()
    align(); no = len(buf); buf += ns.tobytes()
    align(); io = len(buf); buf += tri.astype(np.uint32).tobytes()
    part = {'id': pid, 'name': name, 'conceptId': pid, 'system': system, 'chunk': len(atlas['chunks']),
            'positions': po, 'normals': no, 'indices': io, 'vertexCount': len(q), 'indexCount': int(tri.size),
            'bounds': [q.min(0).round(5).tolist(), q.max(0).round(5).tolist()], 'organ': organ, 'added': 'Z-Anatomy'}
    if glass: part['glass'] = True
    extra_parts.append(part)

# ---------- copy chunks, add the extras chunk
chunks = []
for i, ch in enumerate(atlas['chunks']):
    fn = f'body-{i}.bin.gz'; shutil.copyfile(src / fn, out / fn)
    chunks.append({'url': fn, 'bytes': ch['bytes'], 'gzip': True})
(out / 'extras.bin.gz').write_bytes(gzip.compress(bytes(buf), 9, mtime=0))
chunks.append({'url': 'extras.bin.gz', 'bytes': len(buf), 'gzip': True})

# ---------- organ keys (organ-atlas.jsx) for atlas parts
def concept_parts(name, systems=None):
    return [e for e in C[name]['elements'] if e in P and (systems is None or P[e]['system'] in systems)]
ORG = {
    'kidneys': concept_parts('kidney'), 'adrenals': concept_parts('adrenal gland'), 'pancreas': concept_parts('pancreas'),
    'stomach': concept_parts('stomach'), 'spleen': concept_parts('spleen'), 'gallbladder': concept_parts('gallbladder'),
    'bladder': concept_parts('urinary bladder'), 'testes': concept_parts('testis'), 'pituitary': concept_parts('pituitary gland'),
    'pineal': concept_parts('pineal body'), 'hypothalamus': concept_parts('hypothalamus'), 'thymus': concept_parts('thymus'),
    'heart': concept_parts('heart', {'cardiac', 'muscular'}),
    'intestines': concept_parts('small intestine', {'digestive'}) + concept_parts('large intestine', {'digestive'}),
    'liver': concept_parts('liver', {'digestive'}),
    'lungs': concept_parts('left lung', {'respiratory'}) + concept_parts('right lung', {'respiratory'}),
}
taken = {e for v in ORG.values() for e in v}
ORG['brain'] = [e for e in concept_parts('brain', {'nervous'}) if e not in taken]
for k, ids in ORG.items():
    for e in ids: P[e].setdefault('organ', k)

# ---------- muscles: muscle-atlas id and soreness area
ma_src = ma_jsx.read_text()
MA = {name.lower(): mid for mid, name in re.findall(r"^\s*(\w+):\['((?:[^'\\]|\\.)*)'", ma_src, re.M)}
def ma(name): return MA.get(name.lower())
RULES = [  # (regex on cleaned name, muscle-atlas name or None)
    (r'^acromial part of deltoid', 'Deltoid, middle part'), (r'^clavicular part of deltoid', 'Deltoid, front part'), (r'^spinal part of deltoid', 'Deltoid, back part'),
    (r'^clavicular part of pectoralis major', 'Pectoralis major, upper (clavicular) part'), (r'^(sternocostal|abdominal) part of pectoralis major', 'Pectoralis major, lower (sternocostal) part'),
    (r'^descending part of trapezius', 'Trapezius, upper part'), (r'^transverse part of trapezius', 'Trapezius, middle part'), (r'^ascending part of trapezius', 'Trapezius, lower part'),
    (r'^long head of biceps brachii', 'Biceps brachii, long head'), (r'^short head of biceps brachii', 'Biceps brachii, short head'),
    (r'^lateral head of triceps', 'Triceps brachii, lateral head'), (r'^long head of triceps', 'Triceps brachii, long head'), (r'^medial head of triceps', 'Triceps brachii, medial head'),
    (r'^long head of biceps femoris', 'Biceps femoris, long head (hamstring)'), (r'^short head of biceps femoris', 'Biceps femoris, short head (hamstring)'),
    (r'^medial head of gastrocnemius', 'Gastrocnemius, inner head (calf)'), (r'^lateral head of gastrocnemius', 'Gastrocnemius, outer head (calf)'),
    (r'head of flexor carpi ulnaris', 'Flexor carpi ulnaris'), (r'head of pronator teres', 'Pronator teres'),
    (r'^iliocostalis', 'Iliocostalis (erector spinae)'), (r'^longissimus (thoracis|cervicis)', 'Longissimus (erector spinae)'), (r'^spinalis( thoracis)?$', 'Spinalis (erector spinae)'),
    (r'longus colli', 'Longus colli'), (r'^(rectus femoris|vastus \w+)$', None),
    (r'abductor digiti minimi of hand', 'Abductor digiti minimi (hand)'), (r'abductor digiti minimi of foot', 'Abductor digiti minimi (foot)'),
    (r'flexor digiti minimi brevis of hand', 'Flexor digiti minimi (hand)'), (r'flexor digiti minimi brevis of foot', 'Flexor digiti minimi (foot)'),
    (r'opponens digiti minimi of hand', 'Opponens digiti minimi (hand)'), (r'dorsal interossei of hand', 'Dorsal interossei (hand)'),
    (r'palmar interossei', 'Palmar interossei'), (r'lumbricals of hand', 'Lumbricals (hand)'), (r'lumbrical of foot', 'Lumbricals (foot)'),
    (r'plantar interosseous', 'Plantar interossei'), (r'adductor hallucis', 'Adductor hallucis'), (r'adductor pollicis', 'Adductor pollicis'),
    (r'flexor hallucis brevis', 'Flexor hallucis brevis'), (r'flexor pollicis brevis', 'Flexor pollicis brevis'), (r'^flexor accessorius', 'Quadratus plantae'),
    (r'^infraspinatus', 'Infraspinatus'),
]
QUAD = {'rectus femoris': 'Rectus femoris (quadriceps)', 'vastus lateralis': 'Vastus lateralis (quadriceps)', 'vastus medialis': 'Vastus medialis (quadriceps)', 'vastus intermedius': 'Vastus intermedius (quadriceps)',
        'semitendinosus': 'Semitendinosus (hamstring)', 'semimembranosus': 'Semimembranosus (hamstring)', 'soleus': 'Soleus (calf)'}
AREA = [  # first match wins
    (r'papillary|ventricle|uvul|palat|glossus|arytenoid|vocalis|crico|^(superior|inferior) (oblique|rectus)$|^(lateral|medial) rectus$|levator palpebrae|sphincter|perine|coccyg|puborectalis', None),
    (r'deltoid|supraspinatus|infraspinatus|teres|subscapularis', 'Shoulder'),
    (r'of (left |right )?hand|pollicis brevis|opponens pollicis|adductor pollicis', 'Wrist / hand'),
    (r'biceps brachii|triceps|brachialis|brachioradialis|anconeus|coracobrachialis|pronator|supinator|carpi|palmaris|digitorum (superficialis|profundus)|flexor pollicis longus|extensor (digitorum|digiti minimi|indicis|pollicis)$|extensor pollicis|abductor pollicis longus', 'Arm / elbow'),
    (r'pectoralis|serratus anterior|subclavius|intercostal|transversus thoracis|diaphragm', 'Chest'),
    (r'lumbor|lumbar|serratus posterior inferior|quadratus lumborum', 'Lower back'),
    (r'^spinalis$|trapezius|rhomboid|levator scapulae|serratus posterior superior|levatores costarum|thorac', 'Upper back'),
    (r'abdomin|external oblique|internal oblique', 'Core'),
    (r'cervic|capitis|scalen|sternocleidomastoid|hyoid|digastric|platysma|longus colli|sternothyroid', 'Neck'),
    (r'glute|piriformis|gemellus|obturator|quadratus femoris|iliacus|psoas|pectineus|adductor (longus|brevis|magnus|minimus)|gracilis|sartorius', 'Hip / groin'),
    (r'rectus femoris|vastus', 'Quad'), (r'biceps femoris|semitendinosus|semimembranosus', 'Hamstring'), (r'popliteus', 'Knee'),
    (r'gastrocnemius|soleus|plantaris|tibialis|fibularis|peroneus|digitorum longus|hallucis longus', 'Calf / shin'),
    (r'of (left |right )?foot|hallucis|digitorum brevis|flexor accessorius|quadratus plantae', 'Foot'),
]
stats = {'muscle': 0, 'area': 0, 'parts': 0}
for p in atlas['parts']:
    if p['system'] != 'muscular' or p.get('organ'): continue
    stats['parts'] += 1
    clean = re.sub(r'\b(left|right) ', '', p['name'].lower()).strip()
    hit = None
    for rx, nm in RULES:
        if re.search(rx, clean): hit = nm; break
    mid = ma(hit) if hit else ma(QUAD.get(clean, clean)) or ma(clean.replace(' muscle', ''))
    if mid: p['muscle'] = mid; stats['muscle'] += 1
    for rx, area in AREA:
        if re.search(rx, clean):
            if area: p['area'] = area; stats['area'] += 1
            break

atlas['parts'] += extra_parts
for c in atlas['concepts']:
    if c['name'] == 'liver': c['elements'].append('HF-liver')
    if c['name'] == 'left lung': c['elements'].append('HF-lung-left')
    if c['name'] == 'right lung': c['elements'].append('HF-lung-right')
atlas['concepts'] += [{'id': 'HF-thyroid', 'name': 'thyroid gland', 'elements': ['HF-thyroid']},
                      {'id': 'HF-parathyroid', 'name': 'parathyroid glands', 'elements': ['HF-parathyroid']},
                      {'id': 'HF-lungs', 'name': 'lungs', 'elements': ['HF-lung-left', 'HF-lung-right']}]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from atlas_organ_fix import fix as fix_organs  # brain ventricles and deep brain parts; also rebuilds atlas['organs']
fix_organs(atlas)
atlas['chunks'] = chunks
atlas['triangles'] += sum(p['indexCount'] // 3 for p in extra_parts)
atlas['healthFlo'] = {'added': 'Thyroid gland, parathyroid glands, lung surfaces and liver from Z-Anatomy (CC BY-SA 4.0), fitted to the BodyParts3D frame.'}
(out / 'atlas.json.gz').write_bytes(gzip.compress(json.dumps(atlas, separators=(',', ':')).encode(), 9, mtime=0))
print('torso fit', TORSO.round(4).tolist()); print('neck fit', NECK.round(4).tolist())
print('muscle parts', stats, {k: len(v) for k, v in organs.items()})
for p in extra_parts: print(p['id'], p['bounds'])
