// web/lib/glbModels.js
// Registry of downloaded 3D models (.glb). Drop the file in web/public/models/ and add one entry here.
// Pure data, so it is safe to import anywhere (no three.js in this file).
//
//   file      path under /public, for example '/models/hoodie.glb'
//   label     name shown to sellers in the "Premade model" picker
//   shopTypes shop types that list this model (ids from lib/shopTypes.js)
//   wall      optional: use this model on a front-page wall ('clothing', 'shoes' or 'bags')
//   fallback  parametric model shown while loading or if the file is missing
//   rotate    optional [x, y, z] radians if the model loads sideways or facing away
//   tint      optional material names (from Blender) that take the seller's colour
//   recolorRed  repaint only the red parts of the texture
//   colors    optional list of colours used on the front-page wall
//   finishes  optional colour list [{ name, hex }] offered with the model
export const GLB_MODELS = {
  hoodie: {
    file: '/models/hoodie.glb',
    label: 'Hoodie',
    shopTypes: ['clothing', 'general'],
    wall: 'clothing',
    fallback: 'tshirt',
    rotate: [0, -0.7, 0],
    tint: ['K_Rib_100Ctn_200GSM_M_DF22014_FRONT_2704', 'Material1320639'],
    finishes: [],
  },
  tshirt: {
    file: '/models/tshirt3d.glb',
    label: 'T-shirt',
    shopTypes: ['clothing', 'general'],
    wall: 'clothing',
    fallback: 'tshirt',
    rotate: [0, 0, 0],
    tint: ['FABRIC 1_FRONT_2458'],
    finishes: [],
  },
  jeans: {
    file: '/models/jeans.glb',
    label: 'Cargo jeans',
    shopTypes: ['clothing', 'general'],
    wall: 'clothing',
    fallback: 'box',
    rotate: [0, 0, 0],
    tint: [],
    finishes: [],
  },
  jacket: {
    file: '/models/jacket.glb',
    label: 'Denim jacket',
    shopTypes: ['clothing', 'general'],
    wall: 'clothing',
    fallback: 'tshirt',
    rotate: [0, 0, 0],
    tint: ['DF Denim_FRONT_2670', 'Material1041664'],
    finishes: [],
  },
  shoe: {
    file: '/models/shoe.glb',
    label: 'Shoe',
    shopTypes: ['shoes', 'general'],
    wall: 'shoes',
    fallback: 'sneaker',
    rotate: [0, 0, 0],
    tint: [],
    recolorRed: true,
    // one colour per slot on the wall
    colors: ['#C40C0C', '#1D57C2', '#16794A', '#F26A0F', '#6B2FB3', '#E8B010', '#D9467A', '#0E8C99', '#7A4524'],
    finishes: [],
  },
  // bag: {
  //   file: '/models/bag.glb',
  //   label: 'Bag',
  //   shopTypes: ['bags', 'general'],
  //   wall: 'bags',
  //   fallback: 'handbag',
  // },
};

export const glbIdsFor = (shopTypeId) => Object.keys(GLB_MODELS).filter((id) => GLB_MODELS[id].shopTypes?.includes(shopTypeId));

// Every model shown on a wall; the wall takes turns between them.
export const wallPresetIds = (wallKey) => Object.keys(GLB_MODELS).filter((id) => GLB_MODELS[id].wall === wallKey);
export const wallPreset = (wallKey, fallback) => Object.keys(GLB_MODELS).find((id) => GLB_MODELS[id].wall === wallKey) || fallback;

// A whole row shown once on a wall (not one copy per product).
// width/height = space it may fill, y = height of its centre, rotate = fix if it lies or faces wrong.
export const WALL_RACKS = {
};
