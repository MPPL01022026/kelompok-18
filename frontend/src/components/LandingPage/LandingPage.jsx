import React from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import {
  IconUsers,
  IconMapPin,
  IconPhone,
  IconClock,
  IconWrench,
  IconBox,
  IconCheck,
  IconShield
} from '../common/Icons';

const logo = "/logo-klinik-ban.png";

export default function LandingPage({ onEnterSystem }) {
  const { currentUser, openLoginModal } = useWorkshop();

  const handleCtaClick = (tab = 'dashboard') => {
    if (currentUser) {
      if (onEnterSystem) onEnterSystem(tab);
    } else {
      openLoginModal();
    }
  };

  return (
    <div className="site-shell">
      {/* ======================================================== */}
      {/* 1. NAVBAR PUBLIK WEBSITE KLINIK BAN                      */}
      {/* ======================================================== */}
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#beranda" aria-label="Klinik Ban Langsa — Beranda">
            <img src={logo} width="1200" height="600" alt="Klinik Ban Langsa" />
          </a>

          <nav aria-label="Navigasi utama" className="site-nav">
            <a href="#beranda">Beranda</a>
            <a href="#tentang">Tentang Bengkel</a>
            <a href="#layanan">Layanan Servis</a>
            <a href="#katalog">Katalog Ban &amp; Oli</a>
            <a href="#lokasi">Lokasi &amp; Kontak</a>
          </nav>

          <div className="site-header-actions">
            {currentUser ? (
              <div className="landing-user-badge">
                <span className="user-name-tag">{currentUser.name || currentUser.username}</span>
                <span className={`user-role-badge ${currentUser.role.toLowerCase()}`}>{currentUser.role}</span>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ fontSize: '13px', padding: '8px 18px', borderRadius: '20px' }}
                  onClick={() => onEnterSystem('dashboard')}
                >
                  Buka Sistem Kasir &rarr;
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-landing-login"
                onClick={openLoginModal}
              >
                <IconUsers size={16} />
                <span>Masuk Sistem (Login)</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ======================================================== */}
      {/* 2. HERO SECTION DENGAN ANIMASI LOGO & QUICK CTAS         */}
      {/* ======================================================== */}
      <main id="konten" className="landing-main-content">
        <section className="hero" id="beranda" aria-labelledby="hero-title">
          <div className="hero-rings" aria-hidden="true" />
          <div className="hero-content">
            <p className="eyebrow">LANGSA · SINCE 2020 · PROFESSIONAL MOTORCYCLE TIRE SPECIALIST</p>
            <h1 id="hero-title" className="sr-only">Klinik Ban Langsa — Tires Shop &amp; Repair</h1>

            <div className="hero-logo">
              <img
                className="animated-logo"
                src="/klinik-ban-animasi.gif"
                width="960"
                height="530"
                alt="Logo Klinik Ban dengan ban dan api yang bergerak"
                fetchPriority="high"
              />
              <img className="still-logo" src={logo} width="1200" height="600" alt="Logo Klinik Ban" />
            </div>

            <p className="hero-tagline-text">
              Pusat Penjualan Ban Luar, Ban Dalam, Oli Mesin Resmi, dan Layanan Servis Tambal Ban Modern Terbaik di Kota Langsa.
            </p>

            <div className="hero-cta-buttons">
              <button
                type="button"
                className="btn-primary btn-hero-cta"
                onClick={() => handleCtaClick('dashboard')}
              >
                {currentUser ? 'Buka Dashboard & Sistem Kasir Bengkel →' : '🔐 Masuk ke Sistem Aplikasi (Login)'}
              </button>

              <a
                href="https://wa.me/62895617433113?text=Halo%20Klinik%20Ban%20Langsa,%20saya%20ingin%20tanya%20stok%20ban%20dan%20servis"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-cta"
              >
                <IconPhone size={18} />
                <span>Chat WhatsApp (+62 895-6174-33113)</span>
              </a>

              <a
                href="https://maps.app.goo.gl/xhucBuvyNR9ENxvE7"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-maps-cta"
              >
                <IconMapPin size={18} />
                <span>Rute Google Maps</span>
              </a>
            </div>

            {/* HIGHLIGHT VALUES BAR */}
            <div className="hero-highlights-grid">
              <div className="highlight-pill">
                <span className="hl-icon">🛡️</span>
                <div className="hl-text">
                  <strong>Tambal Tip Top Bergaransi</strong>
                  <span>Press dingin dari dalam anti bocor</span>
                </div>
              </div>
              <div className="highlight-pill">
                <span className="hl-icon">⚙️</span>
                <div className="hl-text">
                  <strong>Mesin Bongkar Ban Otomatis</strong>
                  <span>Tyre changer modern, velg 100% aman</span>
                </div>
              </div>
              <div className="highlight-pill">
                <span className="hl-icon">🏷️</span>
                <div className="hl-text">
                  <strong>Ban &amp; Oli 100% Original SNI</strong>
                  <span>Distributor resmi IRC, Maxxis, Yamalube</span>
                </div>
              </div>
              <div className="highlight-pill">
                <span className="hl-icon">☕</span>
                <div className="hl-text">
                  <strong>Ruang Tunggu Nyaman</strong>
                  <span>Pengerjaan cepat &amp; mekanik ramah</span>
                </div>
              </div>
            </div>
          </div>
          <div className="brand-stripe" aria-hidden="true" />
        </section>

        {/* ======================================================== */}
        {/* 3. SECTION TENTANG BENGKEL & SUASANA (FOTO FISIK TOKO)    */}
        {/* ======================================================== */}
        <section className="content-section about-section" id="tentang">
          <div className="section-inner">
            <div className="section-heading">
              <span className="section-number">01 /</span>
              <h2>Tentang Kami &amp; Suasana Bengkel<span>.</span></h2>
            </div>

            <div className="about-intro-grid">
              <div className="about-text-col">
                <p className="lead-paragraph">
                  <strong>Klinik Ban Langsa</strong> berdiri sejak tahun 2020 di bawah kepemimpinan <strong>Furqan Nul Fatah (Owner)</strong> sebagai bengkel spesialis ban dan oli motor terkemuka di Kota Langsa.
                </p>
                <p>
                  Kami berkomitmen menghadirkan pengalaman servis terbaik dengan peralatan hidrolik modern, metode tambal ban berstandar industri otomotif, serta jaminan produk original tanpa kompromi. Pelanggan dapat beristirahat di area tunggu ber-AC yang nyaman selagi kendaraan kesayangan ditangani oleh teknisi terlatih.
                </p>
                <div className="about-quick-specs">
                  <div className="spec-badge">
                    <strong>5+ Tahun</strong>
                    <span>Melayani Warga Langsa</span>
                  </div>
                  <div className="spec-badge">
                    <strong>10.000+</strong>
                    <span>Ban Berhasil Terpasang</span>
                  </div>
                  <div className="spec-badge">
                    <strong>100%</strong>
                    <span>Kualitas Velg Terjaga</span>
                  </div>
                </div>
              </div>

              <div className="about-photos-grid">
                <div className="photo-card">
                  <img src="/images/bengkel/storefront.jpg" alt="Tampak Depan Klinik Ban Langsa" />
                  <div className="photo-caption">
                    <strong>Tampak Depan Bengkel</strong>
                    <span>Jl. Jenderal Ahmad Yani (Depan Saqina Swalayan)</span>
                  </div>
                </div>
                <div className="photo-card">
                  <img src="/images/bengkel/mechanics.jpg" alt="Mekanik Klinik Ban Langsa Berpengalaman" />
                  <div className="photo-caption">
                    <strong>Area Kerja Mekanik</strong>
                    <span>Teknisi terampil dengan SOP pengerjaan teliti</span>
                  </div>
                </div>
                <div className="photo-card">
                  <img src="/images/bengkel/waiting-room.jpg" alt="Ruang Tunggu Pelanggan Klinik Ban Langsa" />
                  <div className="photo-caption">
                    <strong>Ruang Tunggu Nyaman</strong>
                    <span>Fasilitas bersih &amp; santai selama motor diservis</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 4. SECTION LAYANAN SERVIS UNGGULAN (FOTO LAYANAN)        */}
        {/* ======================================================== */}
        <section className="content-section service-section" id="layanan">
          <div className="section-inner">
            <div className="section-heading">
              <span className="section-number">02 /</span>
              <h2>Layanan Servis Unggulan<span>.</span></h2>
            </div>
            <p className="section-sub-desc">
              Pilihan metode perawatan ban modern untuk motor matic, bebek, dan sport Anda dengan standar presisi tinggi.
            </p>

            <div className="services-cards-grid">
              {/* LAYANAN 1: TAMBAL TIP TOP */}
              <div className="service-feature-card highlight-card">
                <div className="service-card-media">
                  <img src="/images/layanan/tambal-tiptop.jpg" alt="Tambal Ban Tip Top Press Dingin" />
                  <span className="service-badge-popular">Unggulan No. 1</span>
                </div>
                <div className="service-card-body">
                  <h3>Tambal Ban Tip Top (Press Dingin Dalam)</h3>
                  <p>
                    Metode penambalan profesional dari dinding bagian dalam ban tubeless menggunakan karet kompon khusus. Tidak merusak struktur kawat ban dan tahan seumur hidup ban.
                  </p>
                  <div className="service-card-meta">
                    <span className="service-price">Mulai Rp 35.000</span>
                    <span className="service-tag">Garansi Kuat</span>
                  </div>
                </div>
              </div>

              {/* LAYANAN 2: HOT PRESS */}
              <div className="service-feature-card">
                <div className="service-card-media">
                  <img src="/images/layanan/tambal-hotpress.jpg" alt="Tambal Hot Press Bakar Dalam" />
                  <span className="service-badge-cat">Vulkanisasi Karet</span>
                </div>
                <div className="service-card-body">
                  <h3>Tambal Hot Press (Bakar Dalam)</h3>
                  <p>
                    Teknik pemanasan termal presisi untuk merapatkan robekan karet ban yang lebih dalam. Karet tambalan menyatu sempurna dengan ban luar.
                  </p>
                  <div className="service-card-meta">
                    <span className="service-price">Mulai Rp 30.000</span>
                    <span className="service-tag">Daya Rekat Tinggi</span>
                  </div>
                </div>
              </div>

              {/* LAYANAN 3: MESIN BUKA BAN */}
              <div className="service-feature-card">
                <div className="service-card-media">
                  <img src="/images/layanan/mesin-buka-ban.jpg" alt="Mesin Tyre Changer Otomatis" />
                  <span className="service-badge-cat">Teknologi Modern</span>
                </div>
                <div className="service-card-body">
                  <h3>Bongkar Pasang Ban Mesin Otomatis</h3>
                  <p>
                    Pelepasan dan pemasangan ban menggunakan mesin hidrolik <em>Tyre Changer</em>. Menjamin velg motor tidak lecet, penyok, atau baret akibat congkelan manual.
                  </p>
                  <div className="service-card-meta">
                    <span className="service-price">Mulai Rp 10.000</span>
                    <span className="service-tag">Anti Lecet Velg</span>
                  </div>
                </div>
              </div>

              {/* LAYANAN 4: GANTI OLI */}
              <div className="service-feature-card">
                <div className="service-card-media">
                  <img src="/images/layanan/ganti-oli.jpg" alt="Kuras dan Ganti Oli Mesin & Gardan" />
                  <span className="service-badge-cat">Performa Mesin</span>
                </div>
                <div className="service-card-body">
                  <h3>Kuras &amp; Ganti Oli Mesin / Gardan</h3>
                  <p>
                    Penggantian pelumas mesin berkala secara bersih dan tuntas. Menjaga suhu mesin tetap dingin, tarikan lebih enteng, dan transmisi matic terlindungi.
                  </p>
                  <div className="service-card-meta">
                    <span className="service-price">Mulai Rp 10.000 (Gratis bila beli oli)</span>
                    <span className="service-tag">Cepat &amp; Bersih</span>
                  </div>
                </div>
              </div>

              {/* LAYANAN 5: TAMBAL TUBELESS & NITROGEN */}
              <div className="service-feature-card">
                <div className="service-card-media">
                  <img src="/images/layanan/tambal-tubeless.jpg" alt="Tambal Vacum Gun Cacing Tubeless" />
                  <span className="service-badge-cat">Tanggap Darurat</span>
                </div>
                <div className="service-card-body">
                  <h3>Tambal Cacing Tubeless &amp; Angin Nitrogen</h3>
                  <p>
                    Penanganan instan untuk bocor paku kecil di perjalanan, serta pengisian angin Nitrogen murni untuk menjaga tekanan ban tetap stabil di cuaca panas.
                  </p>
                  <div className="service-card-meta">
                    <span className="service-price">Mulai Rp 15.000</span>
                    <span className="service-tag">Pengerjaan 5 Menit</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 5. SECTION KATALOG PRODUK PILIHAN (FOTO PRODUK ASLI)     */}
        {/* ======================================================== */}
        <section className="content-section tire-section" id="katalog">
          <div className="section-inner">
            <div className="section-heading">
              <span className="section-number">03 /</span>
              <h2>Katalog Produk Ban &amp; Oli Pilihan<span>.</span></h2>
            </div>
            <p className="section-sub-desc">
              Koleksi ban luar, ban dalam tubeless &amp; non-tubeless, serta oli pelumas berkualitas tinggi dari merek ternama.
            </p>

            <div className="products-cards-grid">
              {/* PRODUK 1: BAN IRC */}
              <div className="product-showcase-card">
                <div className="product-media-box">
                  <img src="/images/produk/ban-irc.jpg" alt="Ban Luar IRC Series" />
                  <span className="prod-badge-brand">IRC Tire</span>
                </div>
                <div className="product-card-info">
                  <span className="prod-category-tag">Ban Luar Matic &amp; Bebek</span>
                  <h4>Ban Luar IRC NR73 / Fasti Series</h4>
                  <p>Pattern tapak ban sporty, awet, dan stabil di jalan basah maupun kering.</p>
                  <div className="prod-specs-row">
                    <span>Ring 14 &amp; Ring 17</span>
                    <strong>Rp 180.000 – Rp 280.000</strong>
                  </div>
                </div>
              </div>

              {/* PRODUK 2: BAN MAXXIS */}
              <div className="product-showcase-card">
                <div className="product-media-box">
                  <img src="/images/produk/ban-maxxis.jpg" alt="Ban Luar Maxxis Victra" />
                  <span className="prod-badge-brand">Maxxis</span>
                </div>
                <div className="product-card-info">
                  <span className="prod-category-tag">Soft Compound Matic</span>
                  <h4>Ban Luar Maxxis Victra S98 / Diamond</h4>
                  <p>Daya cengkeram luar biasa untuk tikungan tajam dan pengereman responsif.</p>
                  <div className="prod-specs-row">
                    <span>Tubeless Ring 14</span>
                    <strong>Rp 220.000 – Rp 350.000</strong>
                  </div>
                </div>
              </div>

              {/* PRODUK 3: BAN TUBELESS ALL BRANDS */}
              <div className="product-showcase-card">
                <div className="product-media-box">
                  <img src="/images/produk/ban-tubeless.jpg" alt="Ban Luar Tubeless Populer" />
                  <span className="prod-badge-brand">Michelin / FDR</span>
                </div>
                <div className="product-card-info">
                  <span className="prod-category-tag">All-Weather Tubeless</span>
                  <h4>Ban Luar Tubeless Harian Pilihan</h4>
                  <p>Kombinasi kompon seimbang untuk pemakaian jarak jauh dan ketahanan gesekan tinggi.</p>
                  <div className="prod-specs-row">
                    <span>Tersedia Semua Ukuran</span>
                    <strong>Rp 175.000 – Rp 310.000</strong>
                  </div>
                </div>
              </div>

              {/* PRODUK 4: OLI YAMALUBE */}
              <div className="product-showcase-card">
                <div className="product-media-box">
                  <img src="/images/produk/oli-yamalube.jpg" alt="Oli Mesin Yamalube Matic" />
                  <span className="prod-badge-brand">Yamalube</span>
                </div>
                <div className="product-card-info">
                  <span className="prod-category-tag">Pelumas Resmi Yamaha</span>
                  <h4>Oli Mesin Yamalube Matic Silver 0.8L</h4>
                  <p>Perlindungan gesekan optimal mesin matic Yamaha Mio, Fazzio, NMAX, Aerox.</p>
                  <div className="prod-specs-row">
                    <span>SAE 20W-40 JASO MB</span>
                    <strong>Rp 55.000</strong>
                  </div>
                </div>
              </div>

              {/* PRODUK 5: OLI MESIN MULTI BRAND */}
              <div className="product-showcase-card">
                <div className="product-media-box">
                  <img src="/images/produk/oli-mesin.jpg" alt="Oli Mesin MPX2, Enduro, Shell" />
                  <span className="prod-badge-brand">AHM / Enduro</span>
                </div>
                <div className="product-card-info">
                  <span className="prod-category-tag">Pelumas Resmi Multi-Brand</span>
                  <h4>Oli Mesin AHM MPX2 &amp; Enduro Matic</h4>
                  <p>Formulasi khusus Honda BeAT, Vario, Scoopy agar konsumsi BBM lebih irit.</p>
                  <div className="prod-specs-row">
                    <span>0.8L &amp; 0.65L</span>
                    <strong>Rp 50.000 – Rp 65.000</strong>
                  </div>
                </div>
              </div>

              {/* PRODUK 6: SPAREPART & BAN DALAM */}
              <div className="product-showcase-card">
                <div className="product-media-box">
                  <img src="/images/produk/sparepart-ban-dalam.jpg" alt="Ban Dalam Swallow dan Pentil Tubeless" />
                  <span className="prod-badge-brand">Swallow</span>
                </div>
                <div className="product-card-info">
                  <span className="prod-category-tag">Suku Cadang &amp; Aksesoris</span>
                  <h4>Ban Dalam, Pentil Tubeless &amp; Sealant</h4>
                  <p>Ban dalam elastis kualitas ekspor, pentil besi kuningan, dan cairan anti-bocor.</p>
                  <div className="prod-specs-row">
                    <span>Sparepart Lengkap</span>
                    <strong>Rp 15.000 – Rp 45.000</strong>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '36px', textAlign: 'center' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ fontSize: '15px', padding: '14px 28px', borderRadius: '30px' }}
                onClick={() => handleCtaClick('products')}
              >
                {currentUser ? 'Kelola Master Data Produk di Sistem Bengkel →' : 'Lihat & Kelola Katalog di Sistem (Login) →'}
              </button>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 6. SECTION LOKASI, JAM OPERASIONAL & KONTAK TERPADU      */}
        {/* ======================================================== */}
        <section className="content-section contact-section" id="lokasi">
          <div className="section-inner">
            <div className="section-heading">
              <span className="section-number">04 /</span>
              <h2>Lokasi &amp; Kontak Bengkel<span>.</span></h2>
            </div>
            <p className="section-sub-desc">
              Kunjungi bengkel kami secara langsung di Kota Langsa atau hubungi WhatsApp resmi untuk info ketersediaan stok ban.
            </p>

            <div className="contact-cards-grid">
              {/* CARD 1: ALAMAT LENGKAP */}
              <div className="contact-info-card">
                <div className="contact-icon-box">
                  <IconMapPin size={24} />
                </div>
                <h3>Alamat Bengkel</h3>
                <p className="contact-address-text">
                  <strong>Jl. Jenderal Ahmad Yani</strong>, Gampong Jawa, Kec. Langsa Lama, Kota Langsa, Aceh 24354
                </p>
                <div className="landmark-badge">
                  📍 Patokan: Tepat di depan <strong>Saqina Swalayan</strong>
                </div>
                <a
                  href="https://maps.app.goo.gl/xhucBuvyNR9ENxvE7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-contact-action"
                >
                  Buka Rute Google Maps &rarr;
                </a>
              </div>

              {/* CARD 2: JAM OPERASIONAL */}
              <div className="contact-info-card">
                <div className="contact-icon-box" style={{ background: '#ecfdf5', color: '#059669' }}>
                  <IconClock size={24} />
                </div>
                <h3>Jam Operasional</h3>
                <ul className="hours-list">
                  <li>
                    <span>Senin – Kamis</span>
                    <strong>08.00 – 18.00 WIB</strong>
                  </li>
                  <li>
                    <span>Jumat</span>
                    <strong>08.00 – 11.30 &amp; 14.00 – 18.00 WIB</strong>
                  </li>
                  <li>
                    <span>Sabtu – Minggu</span>
                    <strong>08.00 – 18.00 WIB</strong>
                  </li>
                </ul>
                <div className="status-open-pill">
                  <span className="dot-pulse" />
                  <span>Buka Setiap Hari</span>
                </div>
              </div>

              {/* CARD 3: WHATSAPP & KONSULTASI */}
              <div className="contact-info-card highlight-contact">
                <div className="contact-icon-box" style={{ background: '#dcfce7', color: '#16a34a' }}>
                  <IconPhone size={24} />
                </div>
                <h3>Konsultasi &amp; Booking</h3>
                <p>
                  Ingin memastikan ketersediaan tipe atau ukuran ban motor Anda sebelum datang ke bengkel?
                </p>
                <div className="phone-number-display">
                  +62 895-6174-33113
                </div>
                <a
                  href="https://wa.me/62895617433113?text=Halo%20Klinik%20Ban%20Langsa,%20saya%20ingin%20tanya%20stok%20ban/jadwal%20servis"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp-direct"
                >
                  Hubungi via WhatsApp Sekarang &rarr;
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ======================================================== */}
      {/* 7. FOOTER RESMI KLINIK BAN LANGSA                        */}
      {/* ======================================================== */}
      <footer className="site-footer-complete">
        <div className="footer-inner-content">
          <div className="footer-col-brand">
            <img src={logo} alt="Logo Klinik Ban Langsa" className="footer-logo-img" />
            <p>
              Sistem Informasi Penjualan, Manajemen Stok, dan Layanan Servis Klinik Ban Langsa. Proyek Pengembangan Perangkat Lunak Terintegrasi.
            </p>
          </div>

          <div className="footer-col-info">
            <h4>Kemitraan &amp; Pengembangan</h4>
            <p><strong>Sponsor / Pemilik Usaha:</strong> Furqan Nul Fatah</p>
            <p><strong>Dosen Pengampu:</strong> Ibu Cut Alna Fadila</p>
            <p><strong>Tim Pengembang:</strong> Kelompok 18 (MPPL)</p>
          </div>

          <div className="footer-col-nav">
            <h4>Menu Cepat</h4>
            <a href="#beranda">Beranda</a>
            <a href="#tentang">Tentang Bengkel</a>
            <a href="#layanan">Layanan Servis</a>
            <a href="#katalog">Katalog Ban &amp; Oli</a>
            <a href="#lokasi">Lokasi &amp; Kontak</a>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <span>&copy; {new Date().getFullYear()} Klinik Ban Langsa. Hak Cipta Dilindungi Undang-Undang.</span>
          <span>Kota Langsa, Aceh, Indonesia</span>
        </div>
      </footer>
    </div>
  );
}
