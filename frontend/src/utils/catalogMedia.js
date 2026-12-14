import { assetUrl } from './assetUrl';

/**
 * Pemetaan foto resmi bengkel untuk produk dan layanan servis berdasarkan
 * nama, merek, atau kategori item di sistem Klinik Ban Langsa.
 */
const media = (path, position) => ({ src: assetUrl(path), position });

export function getCatalogItemMedia(item, explicitType) {
  const type = explicitType || item?.type || item?.tipe || 'produk';
  const name = (item?.nama || item?.name || '').toLowerCase();
  const brand = (item?.merk || item?.brand || '').toLowerCase();
  const category = (item?.kategori || item?.category || '').toLowerCase();

  if (type === 'layanan' || type === 'SERVICE') {
    if (name.includes('tip top') || name.includes('press dingin')) {
      return media('/images/layanan/tambal-tubeless.jpg', 'center 25%');
    }
    if (name.includes('hot press') || name.includes('bakar') || name.includes('vulkanisir')) {
      return media('/images/layanan/tambal-hotpress.jpg', 'center 25%');
    }
    if (name.includes('vacum') || name.includes('cacing')) {
      return media('/images/layanan/tambal-tiptop.jpg', 'center 25%');
    }
    if (name.includes('oli') || category.includes('ganti oli')) {
      return media('/images/layanan/ganti-oli.jpg', 'center center');
    }
    if (name.includes('nitrogen') || name.includes('angin')) {
      return media('/images/layanan/mesin-buka-ban.jpg', '80% 30%');
    }
    if (name.includes('bongkar') || name.includes('pasang') || category.includes('bongkar')) {
      return media('/images/layanan/mesin-buka-ban.jpg', 'center 25%');
    }
    if (name.includes('ban dalam')) {
      return media('/images/produk/sparepart-ban-dalam.jpg', 'center 30%');
    }
    return media('/images/bengkel/mechanics.jpg', 'center center');
  }

  // Produk suku cadang (Ban Luar, Ban Dalam, Oli, Sparepart)
  if (category.includes('oli') || name.includes('oli')) {
    if (brand.includes('yamalube') || name.includes('yamalube')) {
      return media('/images/produk/oli-yamalube.jpg', 'center center');
    }
    return media('/images/produk/oli-mesin.jpg', 'center 25%');
  }

  if (category.includes('ban dalam') || name.includes('ban dalam') || name.includes('pentil') || name.includes('sealant')) {
    return media('/images/produk/sparepart-ban-dalam.jpg', 'center 30%');
  }

  if (brand.includes('irc') || name.includes('irc')) {
    return media('/images/produk/ban-irc.jpg', 'center center');
  }

  if (brand.includes('maxxis') || name.includes('maxxis')) {
    return media('/images/produk/ban-maxxis.jpg', 'center 28%');
  }

  if (category.includes('ban luar') || name.includes('ban')) {
    return media('/images/produk/ban-tubeless.jpg', 'center 28%');
  }

  return media('/images/produk/sparepart-ban-dalam.jpg', 'center center');
}
