import React, { useState, useEffect, useMemo } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { assetUrl } from '../../utils/assetUrl';
import {
  IconUsers,
  IconMapPin,
  IconPhone,
  IconClock,
  IconWrench,
  IconBox,
  IconCheck,
  IconShield,
  IconMenu,
  IconClose,
  IconArrowRight,
  IconCopy,
  IconAward,
  IconZoomIn,
  IconWifi
} from '../common/Icons';

const LOGO_URL = assetUrl('/logo-klinik-ban.png');
const ANIMATED_LOGO_URL = assetUrl('/klinik-ban-animasi.gif');
const STOREFRONT_URL = assetUrl('/images/bengkel/storefront.jpg');
const MAPS_URL = 'https://maps.app.goo.gl/xhucBuvyNR9ENxvE7';
const WHATSAPP_NUMBER_DISPLAY = '+62 895-6174-33113';
const WHATSAPP_RAW = '62895617433113';

const getWaLink = (message) =>
  `https://wa.me/${WHATSAPP_RAW}?text=${encodeURIComponent(message)}`;

const BRAND_PARTNERS = [
  'BRIDGESTONE',
  'GT RADIAL',
  'MICHELIN',
  'MAXXIS',
  'IRC TIRE',
  'FDR',
  'CORSA',
  'SWALLOW',
  'YAMALUBE',
  'AHM OIL'
];

const WORKSHOP_GALLERY = [
  {
    id: 'storefront',
    image: STOREFRONT_URL,
    badge: 'Area Bengkel Dual-Bay',
    title: 'Tampak Depan Klinik Ban Langsa',
    subtitle: 'Melayani kendaraan motor & mobil di Jl. Jenderal Ahmad Yani (Depan Saqina Swalayan).',
    objectPosition: 'center center',
    featured: true
  },
  {
    id: 'mechanics',
    image: assetUrl('/images/bengkel/mechanics.jpg'),
    badge: 'Mekanik Berpengalaman',
    title: 'Area Kerja & Rak Stok Lengkap',
    subtitle: 'Ditangani teknisi ahli dengan mesin Tyre Changer modern & stok ban tertata rapi.',
    objectPosition: 'center center',
    featured: false
  },
  {
    id: 'waiting-room',
    image: assetUrl('/images/bengkel/waiting-room.jpg'),
    badge: 'Ruang Tunggu Eksklusif',
    title: 'Ruang Tunggu Full AC & Free WiFi',
    subtitle: 'Dilengkapi sofa nyaman, charging station, air mineral/kopi & kaca pantau langsung ke motor.',
    objectPosition: 'center center',
    featured: false
  }
];

const SERVICES_DATA = [
  {
    id: 'tip-top',
    category: 'Tambal Ban',
    featured: true,
    badge: 'Unggulan No. 1',
    title: 'Tambal Ban Tip Top (Press Dingin Dalam)',
    image: assetUrl('/images/layanan/tambal-tubeless.jpg'),
    objectPosition: 'center 25%',
    duration: '± 20 Menit',
    price: 'Mulai Rp 35.000',
    tag: 'Garansi Permanen',
    description:
      'Penambalan profesional dari dinding dalam ban menggunakan kompon Tip Top & roller khusus. Menjaga struktur kawat ban tetap utuh dan tahan seumur hidup ban.'
  },
  {
    id: 'hot-press',
    category: 'Tambal Ban',
    featured: false,
    badge: 'Vulkanisasi Karet',
    title: 'Tambal Hot Press (Bakar Dalam)',
    image: assetUrl('/images/layanan/tambal-hotpress.jpg'),
    objectPosition: 'center 25%',
    duration: '± 30 Menit',
    price: 'Mulai Rp 30.000',
    tag: 'Rekat Maksimal',
    description:
      'Teknik vulkanisasi termal bertekanan untuk memperbaiki luka robek lebih lebar atau bocor samping agar karet menyatu sempurna dengan struktur ban.'
  },
  {
    id: 'tyre-changer',
    category: 'Mesin & Nitrogen',
    featured: false,
    badge: 'Hidrolik & Nitrogen N2',
    title: 'Bongkar Pasang Mesin & Angin Nitrogen',
    image: assetUrl('/images/layanan/mesin-buka-ban.jpg'),
    objectPosition: 'center 25%',
    duration: '± 10–15 Menit',
    price: 'Mulai Rp 10.000',
    tag: 'Velg 100% Anti Lecet',
    description:
      'Ganti ban lebih aman tanpa congkelan besi berkat mesin hidrolik Tyre Changer, lengkap dengan pengisian Nitrogen murni untuk suhu ban tetap stabil.'
  },
  {
    id: 'ganti-oli',
    category: 'Ganti Oli',
    featured: false,
    badge: 'Performa Mesin',
    title: 'Kuras & Ganti Oli Mesin / Gardan',
    image: assetUrl('/images/layanan/ganti-oli.jpg'),
    objectPosition: 'center center',
    duration: '± 10 Menit',
    price: 'Rp 10.000 (Gratis*)',
    tag: 'Gratis Jasa Beli Oli',
    description:
      'Penggantian oli mesin dan gardan secara tuntas dan bersih, membantu menjaga suhu mesin tetap dingin, tarikan enteng, serta efisiensi BBM optimal.'
  },
  {
    id: 'tubeless-plug',
    category: 'Tambal Ban',
    featured: false,
    badge: 'Tanggap Darurat',
    title: 'Tambal Cacing Tubeless (Vacum Gun)',
    image: assetUrl('/images/layanan/tambal-tiptop.jpg'),
    objectPosition: 'center 25%',
    duration: '± 5 Menit',
    price: 'Mulai Rp 15.000',
    tag: 'Tanpa Bongkar Velg',
    description:
      'Penanganan cepat dan praktis untuk kebocoran akibat paku kecil di perjalanan agar Anda dapat segera melanjutkan aktivitas dengan aman.'
  }
];

const PRODUCTS_DATA = [
  {
    id: 'ban-irc',
    filterCat: 'Ban Luar',
    brand: 'IRC Tire',
    categoryLabel: 'Ban Luar Matic & Bebek',
    title: 'Ban Luar IRC NR73 / Fasti Series',
    image: assetUrl('/images/produk/ban-irc.jpg'),
    objectPosition: 'center center',
    spec: 'Ring 14 & Ring 17 · Original SNI',
    price: 'Rp 180.000 – Rp 280.000',
    description:
      'Pattern tapak sporty dengan alur pembuangan air presisi, awet untuk harian dan stabil di jalan basah maupun kering.'
  },
  {
    id: 'ban-maxxis',
    filterCat: 'Ban Luar',
    brand: 'Maxxis',
    categoryLabel: 'Soft Compound Matic',
    title: 'Ban Luar Maxxis Victra S98 / Diamond',
    image: assetUrl('/images/produk/ban-maxxis.jpg'),
    objectPosition: 'center 30%',
    spec: 'Tubeless Ring 14 · Dual Compound',
    price: 'Rp 220.000 – Rp 350.000',
    description:
      'Daya cengkeram superior untuk manuver tikungan dan pengereman responsif pada Yamaha NMAX, Aerox, Vario, dan BeAT.'
  },
  {
    id: 'ban-michelin',
    filterCat: 'Ban Luar',
    brand: 'Michelin · FDR',
    categoryLabel: 'All-Weather Tubeless',
    title: 'Ban Luar Michelin Pilot / FDR & Corsa',
    image: assetUrl('/images/produk/ban-tubeless.jpg'),
    objectPosition: 'center 30%',
    spec: 'Semua Ukuran · Ready Stock',
    price: 'Rp 175.000 – Rp 320.000',
    description:
      'Pilihan ban harian premium dengan ketahanan keausan tinggi untuk jarak tempuh jauh serta kenyamanan berkendara maksimal.'
  },
  {
    id: 'oli-yamalube',
    filterCat: 'Oli Mesin',
    brand: 'Yamalube',
    categoryLabel: 'Pelumas Resmi Yamaha',
    title: 'Oli Mesin Yamalube Matic Silver 0.8L',
    image: assetUrl('/images/produk/oli-yamalube.jpg'),
    objectPosition: 'center center',
    spec: 'SAE 20W-40 · JASO MB',
    price: 'Rp 55.000',
    description:
      'Pelumas asli pabrikan untuk menjaga keawetan komponen mesin matic Mio, Fazzio, Lexi, hingga NMAX/Aerox.'
  },
  {
    id: 'oli-ahm',
    filterCat: 'Oli Mesin',
    brand: 'AHM Honda',
    categoryLabel: 'Pelumas Resmi Honda',
    title: 'Oli Mesin AHM Oil MPX2 Matic 0.8L',
    image: assetUrl('/images/produk/oli-mesin.jpg'),
    objectPosition: 'center 25%',
    spec: '0.8L & Gardan Tersedia',
    price: 'Rp 50.000 – Rp 65.000',
    description:
      'Formulasi pelumas resmi Honda dengan aditif pembersih kerak untuk BeAT, Vario, dan Scoopy agar mesin tetap halus & hemat BBM.'
  },
  {
    id: 'sparepart-swallow',
    filterCat: 'Sparepart',
    brand: 'Swallow & Part',
    categoryLabel: 'Ban Dalam & Aksesoris',
    title: 'Ban Dalam Swallow, Sealant & Pentil',
    image: assetUrl('/images/produk/sparepart-ban-dalam.jpg'),
    objectPosition: 'center 30%',
    spec: 'Karet Elastis & Pentil Kuningan',
    price: 'Rp 15.000 – Rp 45.000',
    description:
      'Ban dalam karet elastis berkualitas ekspor, cairan anti-bocor sealant, hingga pentil besi kuningan anti rembes.'
  }
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Inspeksi & Konsultasi Gratis',
    desc: 'Mekanik memeriksa tekanan angin, ketebalan alur ban, dan kelayakan oli tanpa biaya cek awal.'
  },
  {
    num: '02',
    title: 'Eksekusi Mesin Hidrolik Modern',
    desc: 'Pembongkaran ban memakai Tyre Changer profesional sehingga velg casting maupun jari-jari aman bebas gores.'
  },
  {
    num: '03',
    title: 'Nyaman di Ruang Tunggu Full AC',
    desc: 'Nikmati sofa nyaman, Free WiFi, kopi hangat, serta kaca transparan untuk memantau pengerjaan kendaraan Anda.'
  },
  {
    num: '04',
    title: 'Bayar Tunai / QRIS & Nota Resmi',
    desc: 'Sistem kasir terdigitalisasi mencatat transaksi dan pengingat servis oli berikutnya secara transparan.'
  }
];

function getWibOpenStatus() {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 10);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    const totalMinutes = hour * 60 + minute;

    const isFriday = weekday === 'Fri';
    const dayGroup = isFriday
      ? 'friday'
      : weekday === 'Sat' || weekday === 'Sun'
      ? 'weekend'
      : 'weekday';

    if (totalMinutes >= 8 * 60 && totalMinutes < 18 * 60) {
      if (isFriday && totalMinutes >= 11 * 60 + 30 && totalMinutes < 14 * 60) {
        return {
          isOpen: false,
          tone: 'break',
          label: 'Istirahat Sholat Jumat · Buka Kembali 14.00 WIB',
          dayGroup
        };
      }
      return {
        isOpen: true,
        tone: 'open',
        label: 'Buka Sekarang · Tutup Pukul 18.00 WIB',
        dayGroup
      };
    }

    return {
      isOpen: false,
      tone: 'closed',
      label: 'Tutup · Buka Setiap Hari Pukul 08.00 WIB',
      dayGroup
    };
  } catch {
    return {
      isOpen: true,
      tone: 'open',
      label: 'Buka Setiap Hari · 08.00 – 18.00 WIB',
      dayGroup: 'weekday'
    };
  }
}

export default function LandingPage({ onEnterSystem }) {
  const { currentUser, openLoginModal, products, services, showToast } = useWorkshop();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [serviceFilter, setServiceFilter] = useState('Semua');
  const [productFilter, setProductFilter] = useState('Semua');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const openStatus = useMemo(() => getWibOpenStatus(), []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!lightboxItem && !mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem, mobileMenuOpen]);

  const handleCtaClick = (tab = 'dashboard') => {
    if (currentUser) {
      if (onEnterSystem) onEnterSystem(tab);
    } else {
      openLoginModal();
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(WHATSAPP_NUMBER_DISPLAY);
      setCopiedPhone(true);
      if (showToast) {
        showToast('Nomor WhatsApp Klinik Ban (+62 895-6174-33113) berhasil disalin!');
      }
      setTimeout(() => setCopiedPhone(false), 2500);
    } catch {
      if (showToast) {
        showToast(`Nomor WhatsApp Resmi: ${WHATSAPP_NUMBER_DISPLAY}`);
      }
    }
  };

  const filteredServices = useMemo(() => {
    if (serviceFilter === 'Semua') return SERVICES_DATA;
    return SERVICES_DATA.filter((item) => item.category === serviceFilter);
  }, [serviceFilter]);

  const filteredProducts = useMemo(() => {
    if (productFilter === 'Semua') return PRODUCTS_DATA;
    return PRODUCTS_DATA.filter((item) => item.filterCat === productFilter);
  }, [productFilter]);

  const serviceCategories = ['Semua', 'Tambal Ban', 'Mesin & Nitrogen', 'Ganti Oli'];
  const productCategories = ['Semua', 'Ban Luar', 'Oli Mesin', 'Sparepart'];

  return (
    <div className="site-shell lp-luxury-shell">
      {/* ======================================================== */}
      {/* 1. NAVBAR PUBLIK FROSTED OBSIDIAN                        */}
      {/* ======================================================== */}
      <header className={`lp-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="lp-header-inner">
          <a className="lp-brand" href="#beranda" aria-label="Klinik Ban Langsa — Beranda">
            <img
              className="lp-brand-logo-img"
              src={LOGO_URL}
              width="1200"
              height="600"
              alt="Logo Klinik Ban Langsa"
            />
            <div className="lp-brand-wordmark">
              <strong>KLINIK BAN</strong>
              <span>LANGSA · SINCE 2020</span>
            </div>
          </a>

          <nav aria-label="Navigasi utama" className="lp-nav">
            <a href="#beranda">Beranda</a>
            <a href="#tentang">Fasilitas</a>
            <a href="#layanan">Layanan</a>
            <a href="#katalog">Katalog</a>
            <a href="#lokasi">Lokasi &amp; Kontak</a>
          </nav>

          <div className="lp-header-actions">
            {currentUser ? (
              <div className="lp-user-pill">
                <div className="lp-user-meta">
                  <span className="lp-user-name">{currentUser.name || currentUser.username}</span>
                  <span className={`lp-role-tag ${currentUser.role.toLowerCase()}`}>{currentUser.role}</span>
                </div>
                <button
                  type="button"
                  className="lp-btn-gold"
                  onClick={() => onEnterSystem('dashboard')}
                >
                  <span>Buka Sistem Kasir</span>
                  <IconArrowRight size={15} />
                </button>
              </div>
            ) : (
              <>
                <a
                  href={getWaLink('Halo Klinik Ban Langsa, saya ingin bertanya stok ban atau layanan servis.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-btn-nav-wa"
                >
                  <IconPhone size={15} />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  className="lp-btn-gold"
                  onClick={openLoginModal}
                >
                  <IconUsers size={15} />
                  <span>Masuk Sistem</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="lp-mobile-toggle"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lp-mobile-drawer">
            <a href="#beranda" onClick={() => setMobileMenuOpen(false)}>Beranda</a>
            <a href="#tentang" onClick={() => setMobileMenuOpen(false)}>Tentang &amp; Fasilitas</a>
            <a href="#layanan" onClick={() => setMobileMenuOpen(false)}>Layanan Servis</a>
            <a href="#katalog" onClick={() => setMobileMenuOpen(false)}>Katalog Ban &amp; Oli</a>
            <a href="#lokasi" onClick={() => setMobileMenuOpen(false)}>Lokasi &amp; Kontak</a>
            <div className="lp-mobile-drawer-actions">
              <button
                type="button"
                className="lp-btn-gold full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleCtaClick('dashboard');
                }}
              >
                <IconUsers size={16} />
                <span>{currentUser ? 'Buka Dashboard Sistem' : 'Masuk Sistem Bengkel'}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ======================================================== */}
      {/* 2. HERO SECTION SPLIT AUTOMOTIVE LUXURY THEME            */}
      {/* ======================================================== */}
      <main id="konten" className="lp-main">
        <section className="lp-hero" id="beranda" aria-labelledby="hero-title">
          {/* Ambient Background Layers */}
          <div
            className="lp-hero-bg-photo"
            style={{ backgroundImage: `url('${STOREFRONT_URL}')` }}
            aria-hidden="true"
          />
          <div className="lp-hero-gradient" aria-hidden="true" />
          <div className="lp-hero-glow lp-glow-blue" aria-hidden="true" />
          <div className="lp-hero-glow lp-glow-amber" aria-hidden="true" />
          <div className="lp-hero-rings" aria-hidden="true" />

          <div className="lp-hero-container">
            {/* LEFT EDITORIAL COLUMN */}
            <div className="lp-hero-editorial">
              <div className="lp-live-status-row">
                <span className={`lp-status-chip ${openStatus.tone}`}>
                  <span className="lp-beacon" />
                  <span>{openStatus.label}</span>
                </span>
                <span className="lp-loc-chip">
                  <IconMapPin size={13} />
                  <span>Depan Saqina Swalayan · Langsa</span>
                </span>
              </div>

              <h1 id="hero-title" className="lp-hero-headline">
                Spesialis Ban, Spooring &amp;{' '}
                <span className="lp-headline-accent">Perawatan Berkualitas</span>{' '}
                di Kota Langsa.
              </h1>

              <p className="lp-hero-subcopy">
                Pusat ban luar &amp; ban dalam original, pelumas resmi, pengisian angin
                <strong> Nitrogen (N₂)</strong>, hingga tambal ban metode{' '}
                <strong>Tip Top Press Dingin &amp; Hot Press</strong> menggunakan mesin
                hidrolik <em>Tyre Changer</em> berstandar bengkel modern.
              </p>

              <div className="lp-hero-cta-group">
                <a
                  href={getWaLink(
                    'Halo Klinik Ban Langsa, saya ingin konsultasi ban/oli atau jadwalkan servis kendaraan.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-cta-whatsapp"
                >
                  <IconPhone size={18} />
                  <span>Konsultasi &amp; Booking WA</span>
                  <IconArrowRight size={16} />
                </a>

                <a href="#katalog" className="lp-cta-glass">
                  <IconBox size={18} />
                  <span>Lihat Katalog &amp; Harga</span>
                </a>

                <button
                  type="button"
                  className="lp-cta-system"
                  onClick={() => handleCtaClick('dashboard')}
                >
                  <IconUsers size={17} />
                  <span>{currentUser ? 'Masuk Dashboard Kasir' : 'Login Sistem Bengkel'}</span>
                </button>
              </div>

              {/* HERO KEY STATS METRICS */}
              <div className="lp-hero-metrics">
                <div className="lp-metric-item">
                  <strong>Sejak 2020</strong>
                  <span>Berpengalaman di Langsa</span>
                </div>
                <div className="lp-metric-divider" />
                <div className="lp-metric-item">
                  <strong>10.000+</strong>
                  <span>Ban Berhasil Terpasang</span>
                </div>
                <div className="lp-metric-divider" />
                <div className="lp-metric-item">
                  <strong>100% Aman</strong>
                  <span>Mesin Bongkar Hidrolik</span>
                </div>
                <div className="lp-metric-divider" />
                <div className="lp-metric-item">
                  <strong>Free WiFi</strong>
                  <span>Ruang Tunggu Ber-AC</span>
                </div>
              </div>
            </div>

            {/* RIGHT ARCHITECTURAL SHOWCASE STAGE */}
            <div className="lp-hero-showcase">
              {/* Bespoke Transparent Animated Logo (Besar, Bebas Latar Putih & Bebas Tumpang Tindih) */}
              <div className="lp-hero-logo-spotlight">
                <div className="lp-logo-halo" aria-hidden="true" />
                <img
                  className="animated-logo lp-hero-anim-logo"
                  src={ANIMATED_LOGO_URL}
                  width="960"
                  height="530"
                  alt="Animasi Logo Klinik Ban Langsa"
                  fetchPriority="high"
                />
                <img
                  className="still-logo lp-hero-anim-logo"
                  src={LOGO_URL}
                  width="1200"
                  height="600"
                  alt="Logo Klinik Ban Langsa"
                />
              </div>

              {/* Unobstructed Real Workshop Card Stacked Cleanly Underneath */}
              <button
                type="button"
                className="lp-hero-workshop-card"
                onClick={() =>
                  setLightboxItem({
                    image: STOREFRONT_URL,
                    title: 'Klinik Ban Langsa — Tampak Depan Bengkel',
                    subtitle: 'Jl. Jenderal Ahmad Yani (Depan Saqina Swalayan), Kota Langsa'
                  })
                }
                aria-label="Perbesar foto Klinik Ban Langsa"
              >
                <div className="lp-workshop-photo-wrap">
                  <img
                    src={STOREFRONT_URL}
                    alt="Bengkel Resmi Klinik Ban Langsa — Spooring, Balancing & Tambal Ban"
                    fetchPriority="high"
                  />
                  <span className="lp-zoom-hint top-right">
                    <IconZoomIn size={15} />
                  </span>
                </div>

                <div className="lp-workshop-card-footer">
                  <div className="lp-workshop-loc">
                    <span className="lp-photo-badge">LOKASI FISIK RESMI</span>
                    <strong>Jl. Jenderal Ahmad Yani · Depan Saqina Swalayan</strong>
                  </div>
                  <div className="lp-workshop-telemetry">
                    <IconShield size={14} />
                    <span>{products.length} SKU · {services.length} Layanan · QRIS</span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="lp-hero-brand-stripe" aria-hidden="true" />
        </section>

        {/* ======================================================== */}
        {/* 2B. AUTHORIZED BRAND TRUST BAR                           */}
        {/* ======================================================== */}
        <section className="lp-brands-strip" aria-label="Merek ban dan pelumas resmi">
          <div className="lp-container lp-brands-inner">
            <span className="lp-brands-label">MEREK RESMI TERSEDIA:</span>
            <div className="lp-brands-list">
              {BRAND_PARTNERS.map((brand) => (
                <span key={brand} className="lp-brand-tag">
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 3. SECTION TENTANG & FASILITAS (BENTO PHOTO GALLERY)     */}
        {/* ======================================================== */}
        <section className="lp-section lp-about-section" id="tentang">
          <div className="lp-container">
            <div className="lp-section-header-split">
              <div>
                <span className="lp-section-kicker">01 / PROFIL &amp; FASILITAS</span>
                <h2 className="lp-section-title">
                  Standar Bengkel Modern untuk Kendaraan Kesayangan<span>.</span>
                </h2>
              </div>
              <p className="lp-section-lead">
                Didirikan sejak 2020 di bawah kepemimpinan <strong>Furqan Nul Fatah (Owner)</strong>,
                Klinik Ban Langsa menggabungkan kecepatan layanan, peralatan hidrolik modern, serta kenyamanan ruang tunggu ber-AC.
              </p>
            </div>

            {/* 3 ARCHITECTURAL PILLAR CARDS */}
            <div className="lp-pillars-grid">
              <div className="lp-pillar-card">
                <div className="lp-pillar-icon blue">
                  <IconWrench size={22} />
                </div>
                <h3>Teknologi Tyre Changer &amp; N₂</h3>
                <p>
                  Bongkar pasang ban dilakukan menggunakan mesin hidrolik berpresisi tinggi agar cat dan bibir velg terbebas dari lecet congkelan manual.
                </p>
              </div>
              <div className="lp-pillar-card">
                <div className="lp-pillar-icon amber">
                  <IconAward size={22} />
                </div>
                <h3>Tambal Tip Top Bergaransi</h3>
                <p>
                  Metode tambal dingin dari dalam ban tubeless menjaga serat kawat tetap rapat tanpa merusak struktur kompon ban luar Anda.
                </p>
              </div>
              <div className="lp-pillar-card">
                <div className="lp-pillar-icon cyan">
                  <IconWifi size={22} />
                </div>
                <h3>Ruang Tunggu Nyaman &amp; Transparan</h3>
                <p>
                  Dilengkapi pendingin ruangan (AC), Free WiFi, sofa bersih, charging station, dan kaca bening agar Anda bisa memantau langsung proses servis.
                </p>
              </div>
            </div>

            {/* BENTO INTERACTIVE GALLERY */}
            <div className="lp-bento-gallery">
              {WORKSHOP_GALLERY.map((photo) => (
                <button
                  type="button"
                  key={photo.id}
                  className={`lp-bento-card ${photo.featured ? 'is-featured' : ''}`}
                  onClick={() => setLightboxItem(photo)}
                >
                  <img
                    src={photo.image}
                    alt={photo.title}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: photo.objectPosition }}
                  />
                  <div className="lp-bento-overlay">
                    <div className="lp-bento-top-bar">
                      <span className="lp-bento-badge">{photo.badge}</span>
                      <span className="lp-bento-zoom">
                        <IconZoomIn size={16} />
                      </span>
                    </div>
                    <div className="lp-bento-caption">
                      <strong>{photo.title}</strong>
                      <span>{photo.subtitle}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 4. SECTION LAYANAN SERVIS UNGGULAN (FILTERABLE)          */}
        {/* ======================================================== */}
        <section className="lp-section lp-services-section" id="layanan">
          <div className="lp-container">
            <div className="lp-section-header-split">
              <div>
                <span className="lp-section-kicker amber">02 / LAYANAN SERVIS UNGGULAN</span>
                <h2 className="lp-section-title">
                  Perawatan Presisi, Pengerjaan Cepat<span>.</span>
                </h2>
              </div>

              {/* Filter Pills */}
              <div className="lp-filter-tabs" role="tablist" aria-label="Filter kategori layanan">
                {serviceCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={serviceFilter === cat}
                    className={`lp-filter-tab ${serviceFilter === cat ? 'active' : ''}`}
                    onClick={() => setServiceFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="lp-services-grid">
              {filteredServices.map((srv) => (
                <article
                  key={srv.id}
                  className={`lp-service-card ${srv.featured ? 'is-flagship' : ''}`}
                >
                  <button
                    type="button"
                    className="lp-card-media-btn"
                    onClick={() => setLightboxItem(srv)}
                    aria-label={`Perbesar foto ${srv.title}`}
                  >
                    <img
                      src={srv.image}
                      alt={srv.title}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: srv.objectPosition }}
                    />
                    <div className="lp-media-vignette" />
                    <span className={`lp-media-badge ${srv.featured ? 'gold' : 'dark'}`}>
                      {srv.badge}
                    </span>
                    <span className="lp-duration-pill">
                      <IconClock size={12} />
                      <span>{srv.duration}</span>
                    </span>
                  </button>

                  <div className="lp-service-body">
                    <span className="lp-card-cat">{srv.category}</span>
                    <h3>{srv.title}</h3>
                    <p>{srv.description}</p>

                    <div className="lp-service-footer">
                      <div className="lp-price-block">
                        <span className="lp-price-label">Tarif Layanan</span>
                        <strong className="lp-price-value">{srv.price}</strong>
                      </div>
                      <a
                        href={getWaLink(
                          `Halo Klinik Ban Langsa, saya ingin tanya/booking layanan: ${srv.title}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lp-btn-card-wa"
                      >
                        <span>Booking WA</span>
                        <IconArrowRight size={14} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 5. SECTION KATALOG PRODUK BAN & OLI (FILTERABLE)         */}
        {/* ======================================================== */}
        <section className="lp-section lp-catalog-section" id="katalog">
          <div className="lp-container">
            <div className="lp-section-header-split">
              <div>
                <span className="lp-section-kicker cyan">03 / KATALOG BAN &amp; OLI PILIHAN</span>
                <h2 className="lp-section-title">
                  Produk Original SNI &amp; Bergaransi Resmi<span>.</span>
                </h2>
              </div>

              <div className="lp-filter-tabs" role="tablist" aria-label="Filter kategori produk">
                {productCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={productFilter === cat}
                    className={`lp-filter-tab ${productFilter === cat ? 'active' : ''}`}
                    onClick={() => setProductFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="lp-products-grid">
              {filteredProducts.map((prod) => (
                <article key={prod.id} className="lp-product-card">
                  <button
                    type="button"
                    className="lp-product-media-btn"
                    onClick={() => setLightboxItem(prod)}
                    aria-label={`Perbesar foto ${prod.title}`}
                  >
                    <img
                      src={prod.image}
                      alt={prod.title}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: prod.objectPosition }}
                    />
                    <div className="lp-media-vignette" />
                    <span className="lp-prod-brand-pill">{prod.brand}</span>
                    <span className="lp-stock-ready-pill">Original · SNI</span>
                  </button>

                  <div className="lp-product-body">
                    <span className="lp-prod-cat">{prod.categoryLabel}</span>
                    <h3>{prod.title}</h3>
                    <p>{prod.description}</p>
                    <div className="lp-prod-spec-line">{prod.spec}</div>

                    <div className="lp-product-footer">
                      <strong className="lp-prod-price">{prod.price}</strong>
                      <a
                        href={getWaLink(
                          `Halo Klinik Ban Langsa, apakah stok produk "${prod.title}" sedang tersedia?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lp-btn-prod-inquire"
                      >
                        Tanya Stok
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* INTEGRATED SYSTEM BANNER */}
            <div className="lp-erp-callout">
              <div className="lp-erp-callout-text">
                <span className="lp-erp-tag">SISTEM BENGKEL TERINTEGRASI</span>
                <h3>Kelola Stok Suku Cadang, Kasir POS, dan Riwayat Servis Secara Real-Time</h3>
                <p>
                  Saat ini tersedia <strong>{products.length} item produk</strong> dan{' '}
                  <strong>{services.length} layanan servis</strong> yang terhubung langsung dengan sistem kasir &amp; laporan keuangan bengkel.
                </p>
              </div>
              <button
                type="button"
                className="lp-btn-gold large"
                onClick={() => handleCtaClick('products')}
              >
                <span>{currentUser ? 'Buka Master Katalog Sistem' : 'Masuk ke Sistem Aplikasi'}</span>
                <IconArrowRight size={18} />
              </button>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 6. DARK EXPERIENCE STRIP (ALUR PELAYANAN PROFESIONAL)    */}
        {/* ======================================================== */}
        <section className="lp-experience-strip" aria-label="Standar alur pelayanan Klinik Ban Langsa">
          <div className="lp-container">
            <div className="lp-exp-header">
              <span>STANDAR OPERASIONAL KLINIK BAN LANGSA</span>
              <h2>4 Langkah Servis Nyaman &amp; Transparan</h2>
            </div>

            <div className="lp-steps-grid">
              {WORKFLOW_STEPS.map((step) => (
                <div key={step.num} className="lp-step-card">
                  <div className="lp-step-num">{step.num}</div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 7. SECTION LOKASI, JADWAL LIVE & KONTAK VIP              */}
        {/* ======================================================== */}
        <section className="lp-section lp-contact-section" id="lokasi">
          <div className="lp-container">
            <div className="lp-section-header-split">
              <div>
                <span className="lp-section-kicker">04 / LOKASI &amp; KONTAK RESMI</span>
                <h2 className="lp-section-title">
                  Kunjungi Bengkel Kami di Kota Langsa<span>.</span>
                </h2>
              </div>
              <p className="lp-section-lead">
                Akses jalan utama dua arah yang luas, mudah dijangkau dari pusat Kota Langsa maupun jalur lintas timur Sumatera.
              </p>
            </div>

            <div className="lp-contact-layout">
              {/* LEFT: ARCHITECTURAL LOCATION & VISUAL DIRECTIONS CARD */}
              <div className="lp-location-card">
                <div className="lp-location-preview">
                  <img
                    src={STOREFRONT_URL}
                    alt="Lokasi Klinik Ban Langsa Depan Saqina Swalayan"
                    loading="lazy"
                  />
                  <div className="lp-location-pin-badge">
                    <IconMapPin size={16} />
                    <span>Klinik Ban Langsa · Depan Saqina Swalayan</span>
                  </div>
                </div>

                <div className="lp-location-body">
                  <div className="lp-landmark-highlight">
                    <IconMapPin size={18} />
                    <span>
                      Patokan Utama: <strong>Tepat di Depan Saqina Swalayan</strong>
                    </span>
                  </div>

                  <h3>Alamat Lengkap Bengkel</h3>
                  <p className="lp-address-paragraph">
                    <strong>Jl. Jenderal Ahmad Yani</strong>, Gampong Jawa, Kec. Langsa Lama,
                    Kota Langsa, Aceh 24354
                  </p>

                  <div className="lp-location-actions">
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lp-btn-maps-primary"
                    >
                      <IconMapPin size={18} />
                      <span>Buka Navigasi Google Maps</span>
                      <IconArrowRight size={16} />
                    </a>
                  </div>
                </div>
              </div>

              {/* RIGHT: OPERATING HOURS + WHATSAPP VIP CONCIERGE */}
              <div className="lp-contact-side-stack">
                {/* OPERATING HOURS */}
                <div className="lp-hours-card">
                  <div className="lp-hours-top">
                    <div className="lp-hours-title-wrap">
                      <div className="lp-hours-icon">
                        <IconClock size={20} />
                      </div>
                      <div>
                        <h3>Jam Operasional</h3>
                        <span>Buka Setiap Hari</span>
                      </div>
                    </div>
                    <span className={`lp-status-pill-inline ${openStatus.tone}`}>
                      <span className="lp-beacon" />
                      <span>{openStatus.isOpen ? 'Sedang Buka' : openStatus.tone === 'break' ? 'Istirahat' : 'Tutup'}</span>
                    </span>
                  </div>

                  <ul className="lp-hours-schedule">
                    <li className={openStatus.dayGroup === 'weekday' ? 'today' : ''}>
                      <span>Senin – Kamis</span>
                      <strong>08.00 – 18.00 WIB</strong>
                    </li>
                    <li className={openStatus.dayGroup === 'friday' ? 'today' : ''}>
                      <span>Jumat (Istirahat Sholat Jumat)</span>
                      <strong>08.00 – 11.30 &amp; 14.00 – 18.00 WIB</strong>
                    </li>
                    <li className={openStatus.dayGroup === 'weekend' ? 'today' : ''}>
                      <span>Sabtu – Minggu</span>
                      <strong>08.00 – 18.00 WIB</strong>
                    </li>
                  </ul>
                </div>

                {/* WHATSAPP CONCIERGE CARD */}
                <div className="lp-wa-vip-card">
                  <div className="lp-wa-vip-header">
                    <div className="lp-wa-vip-icon">
                      <IconPhone size={22} />
                    </div>
                    <div>
                      <span className="lp-wa-kicker">KONSULTASI &amp; BOOKING CEPAT</span>
                      <h3>WhatsApp Resmi Bengkel</h3>
                    </div>
                  </div>

                  <p>
                    Pastikan ketersediaan ukuran ban atau konsultasi kendala ban &amp; oli sebelum datang ke lokasi.
                  </p>

                  <div className="lp-phone-copy-bar">
                    <strong className="lp-phone-digits">{WHATSAPP_NUMBER_DISPLAY}</strong>
                    <button
                      type="button"
                      className="lp-btn-copy-phone"
                      onClick={handleCopyPhone}
                      aria-label="Salin nomor WhatsApp"
                    >
                      {copiedPhone ? <IconCheck size={15} /> : <IconCopy size={15} />}
                      <span>{copiedPhone ? 'Tersalin!' : 'Salin'}</span>
                    </button>
                  </div>

                  <a
                    href={getWaLink(
                      'Halo Klinik Ban Langsa, saya ingin tanya stok ban/jadwal servis kendaraan.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lp-btn-wa-concierge"
                  >
                    <IconPhone size={18} />
                    <span>Chat via WhatsApp Sekarang</span>
                    <IconArrowRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ======================================================== */}
      {/* 8. FOOTER RESMI KLINIK BAN LANGSA                        */}
      {/* ======================================================== */}
      <footer className="lp-footer">
        <div className="lp-container lp-footer-grid">
          <div className="lp-footer-brand">
            <img className="lp-footer-logo-raw" src={LOGO_URL} alt="Logo Klinik Ban Langsa" />
            <p>
              Bengkel spesialis ban, oli pelumas resmi, dan perawatan modern di Kota Langsa sejak 2020. Terintegrasi dengan Sistem Informasi Penjualan, Inventaris, dan Kasir Digital.
            </p>
          </div>

          <div className="lp-footer-col">
            <h4>Profil Perusahaan</h4>
            <ul>
              <li>
                <span>Pemilik Usaha:</span> <strong>Furqan Nul Fatah</strong>
              </li>
              <li>
                <span>Layanan Utama:</span> <strong>Ban, Oli Resmi, Nitrogen N₂ &amp; Servis</strong>
              </li>
              <li>
                <span>Jam Operasional:</span> <strong>Setiap Hari · 08.00 – 18.00 WIB</strong>
              </li>
              <li>
                <span>Lokasi:</span> <strong>Depan Saqina Swalayan, Kota Langsa</strong>
              </li>
            </ul>
          </div>

          <div className="lp-footer-col">
            <h4>Navigasi Halaman</h4>
            <div className="lp-footer-links">
              <a href="#beranda">Beranda Utama</a>
              <a href="#tentang">Tentang &amp; Fasilitas</a>
              <a href="#layanan">Layanan Servis</a>
              <a href="#katalog">Katalog Ban &amp; Oli</a>
              <a href="#lokasi">Lokasi &amp; Kontak</a>
            </div>
          </div>
        </div>

        <div className="lp-container lp-footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} Klinik Ban Langsa. Seluruh Hak Cipta Dilindungi.
          </span>
          <span>Jl. Jenderal Ahmad Yani · Kota Langsa, Aceh 24354</span>
        </div>
      </footer>

      {/* ======================================================== */}
      {/* 9. FLOATING WHATSAPP ACTION BUTTON                       */}
      {/* ======================================================== */}
      <a
        href={getWaLink('Halo Klinik Ban Langsa, saya ingin konsultasi ban/servis.')}
        target="_blank"
        rel="noopener noreferrer"
        className={`lp-floating-wa ${scrolled ? 'is-visible' : ''}`}
        aria-label="Chat WhatsApp Klinik Ban Langsa"
      >
        <IconPhone size={20} />
        <span>Chat WA</span>
      </a>

      {/* ======================================================== */}
      {/* 10. PHOTO LIGHTBOX MODAL                                 */}
      {/* ======================================================== */}
      {lightboxItem && (
        <div
          className="lp-lightbox-backdrop"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <div className="lp-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lp-lightbox-close"
              onClick={() => setLightboxItem(null)}
              aria-label="Tutup tampilan foto"
            >
              <IconClose size={20} />
            </button>
            <img src={lightboxItem.image} alt={lightboxItem.title} />
            <div className="lp-lightbox-caption">
              <strong>{lightboxItem.title}</strong>
              <span>{lightboxItem.subtitle || lightboxItem.description || ''}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
