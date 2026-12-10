Put your downloaded .glb files in this folder.

1. Optimize the GLTF.zip download:
   npm i -g @gltf-transform/cli
   gltf-transform optimize hoodie.gltf hoodie.glb --compress meshopt --texture-compress webp --texture-size 1024
2. Save the result here as web/public/models/hoodie.glb
3. Open web/lib/glbModels.js and add or edit one entry (hoodie is already there).

Model faces the wrong way or lies on its side: set rotate in its entry, e.g. rotate: [0, Math.PI, 0].
