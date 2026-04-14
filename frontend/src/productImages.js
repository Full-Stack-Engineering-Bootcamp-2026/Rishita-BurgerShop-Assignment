const imageModules = import.meta.glob('./assets/product-images/*.{png,jpg,jpeg,webp,avif,svg}', {
  eager: true,
  import: 'default'
});

export const getProductImageSlug = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const productImages = Object.entries(imageModules).reduce((map, [path, imageUrl]) => {
  const fileName = path.split('/').pop()?.replace(/\.[^.]+$/, '');
  if (fileName) {
    map[fileName] = imageUrl;
  }
  return map;
}, {});

export const getProductImage = (productName) => productImages[getProductImageSlug(productName)] || null;
