# 3D organ layer: licence and attribution

File: `organs.glb` (sha256 `7c808c5121a28a1e2528b2c58b2ad908c49ea7b1ef2bd5b8dce34bede5b8c52f`, about 0.9 MB)
Source: **Z-Anatomy, The libre 3D atlas of anatomy**, by Gauthier Kervyn, based on **BodyParts3D, The Database Center for Life Science** (Kousaku Okubo).
Same source archive as `muscles.glb` (`Z-Anatomy.zip`, SHA-256 `e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736`), file `Z-Anatomy/Startup.blend`.

- Z-Anatomy: <https://github.com/Z-Anatomy/Models-of-human-anatomy>, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- BodyParts3D: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html>, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/)

`organs.glb` is an adapted work and is distributed under **CC BY-SA 4.0**. Keep these credits, the licence links and this modification notice when redistributing it.

## Changes

Selected only these named meshes and joined them into 18 organ nodes named by the app's organ id: hypothalamus, pituitary (adenohypophysis + neurohypophysis), pineal, thyroid, parathyroid (4 glands), thymus (2 lobes), heart (4 chambers), lungs (5 lobes), liver, gallbladder, stomach, pancreas, spleen, intestines (duodenum + ascending, transverse, descending and sigmoid colon), kidneys, adrenals, bladder, testes. Transformed into the coordinate frame of `muscles.glb` (scale 1.045, fitted on rectus abdominis, gluteals and pectorals), decimated meshes above 2,500 faces, removed materials and textures. No other atlas content is included.

The atlas is built on a male reference body, so ovaries and uterus are not in the model. The app lists ovaries in the organ list without a 3D shape. Organ positions are representative, not personalised.

Rebuild: `scripts/build-organ-model.py` (see its header).
