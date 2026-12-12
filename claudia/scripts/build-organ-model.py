# Builds assets/models/organs.glb from Z-Anatomy Startup.blend (see assets/models/ORGANS-LICENSE.md).
# Usage: blender --background --factory-startup --disable-autoexec --python scripts/build-organ-model.py -- /abs/Startup.blend /abs/organs.glb
# (or the pip 'bpy' module: python build-organ-model.py -- IN OUT)
import bpy,bmesh,sys
args=sys.argv[sys.argv.index('--')+1:]
SRC,OUT=args[0],args[1]
bpy.ops.wm.open_mainfile(filepath=SRC)
dg=bpy.context.evaluated_depsgraph_get()
G={'hypothalamus':['Hypothalamus'],'pituitary':['Adenohypophysis','Neurohypophysis'],'pineal':['Pineal gland'],
'thyroid':['Thyroid gland'],'parathyroid':['Inferior parathyroid gland.l','Inferior parathyroid gland.r','Superior parathyroid gland.l','Superior parathyroid gland.r'],
'thymus':['Left lobe of thymus','Right lobe of thymus'],'heart':['Left atrium','Right atrium','Left ventricle','Right ventricle'],
'lungs':['Superior lobe of left lung','Inferior lobe of left lung','Superior lobe of right lung','Middle lobe of right lung','Inferior lobe of right lung'],
'liver':['Liver'],'gallbladder':['Gallbladder'],'stomach':['Stomach'],'pancreas':['Pancreas'],'spleen':['Spleen'],
'intestines':['Duodenum','Ascending colon','Transverse colon','Descending colon','Sigmoid colon'],
'kidneys':['Kidney.l','Kidney.r'],'adrenals':['Suprarenal gland.l','Suprarenal gland.r'],'bladder':['Urinary bladder'],'testes':['Testis.l','Testis.r']}
# Brain: every mesh under the atlas's Brain group, minus the glands shown on their own and small internal parts.
import re
def _desc(o,out):
    for c in o.children:
        if c.type=='MESH' and len(c.data.polygons)>0: out.append(c.name)
        _desc(c,out)
    return out
_EXCL=re.compile(r'(?i)hypothal|hypophys|pineal|ventricle|nucleus|optic|lat_fis|commissure|stria|fissure|aqueduct|tract|lemniscus|fasciculus|funiculus|habenula|mamillary|geniculate|septal|amygdal|globus|putamen|lentiform|caudate|thalamus|capsule|corpus callosum|fornix|hippocamp|claustrum|insula|red nucleus|colliculus|olive|pyramid')
G['brain']=[n for n in dict.fromkeys(_desc(bpy.data.objects['Brain.g'],[])) if not _EXCL.search(n)]
print('brain parts',len(G['brain']))
BUDGET={'brain':16000}
# Z-Anatomy world (Z-up, metres, front=-y) -> muscles.glb native frame, fitted on rectus abdominis, glutes and pecs.
S=1.045
sc=bpy.context.scene
for o in bpy.context.view_layer.objects: o.select_set(False)
coll=bpy.data.collections.new('ORG');sc.collection.children.link(coll)
total=0
for key,names in G.items():
    bm=bmesh.new()
    for n in names:
        o=bpy.data.objects.get(n)
        if not o: print('MISSING',n);continue
        e=o.evaluated_get(dg);me=e.to_mesh()
        tmp=bmesh.new();tmp.from_mesh(me);bmesh.ops.transform(tmp,matrix=e.matrix_world,verts=tmp.verts)
        for v in tmp.verts:
            x,y,z=v.co; X=S*x; Y=S*z-0.8902; Z=-S*y-0.0022; v.co=(X,-Z,Y)
        m2=bpy.data.meshes.new('t');tmp.to_mesh(m2);tmp.free();e.to_mesh_clear()
        bm.from_mesh(m2)
    me=bpy.data.meshes.new(key);bm.to_mesh(me);bm.free()
    ob=bpy.data.objects.new(key,me);coll.objects.link(ob)
    n=len(me.polygons)
    lim=BUDGET.get(key,2500)
    if n>lim:
        md=ob.modifiers.new('d','DECIMATE');md.ratio=lim/n
    for p in me.polygons:p.use_smooth=True
    print(key,len(me.vertices),n)
for o in coll.objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_materials='NONE',export_normals=True,export_texcoords=False,export_draco_mesh_compression_enable=False)
