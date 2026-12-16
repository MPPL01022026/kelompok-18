import React, { useState, useMemo, useEffect } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import { getCatalogItemMedia } from '../../utils/catalogMedia';
import {
  IconShoppingCart,
  IconSearch,
  IconPlus,
  IconTrash,
  IconUsers,
  IconReceipt,
  IconClose,
  IconCheck,
  IconClock
} from '../common/Icons';

export default function CashierPOS() {
  const {
    products,
    services,
    customers,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    selectedCustomer,
    setSelectedCustomer,
    walkInName,
    setWalkInName,
    walkInPlate,
    setWalkInPlate,
    completeTransaction
  } = useWorkshop();

  const [activeCatalogTab, setActiveCatalogTab] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  // Checkout Modal State
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [amountPaid, setAmountPaid] = useState('');
  const [discount, setDiscount] = useState(0);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  const catalogItems = useMemo(
    () => [
      ...products.map((p) => ({ ...p, type: 'produk' })),
      ...services.map((s) => ({ ...s, type: 'layanan' }))
    ],
    [products, services]
  );

  const categoryCounts = useMemo(() => {
    const counts = {
      Semua: catalogItems.length,
      'Ban Luar': 0,
      'Ban Dalam': 0,
      Oli: 0,
      'Jasa Servis': services.length
    };
    products.forEach((p) => {
      if (counts[p.kategori] !== undefined) {
        counts[p.kategori] += 1;
      }
    });
    return counts;
  }, [catalogItems, products, services]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      const isProduct = item.type === 'produk';
      const matchesTab =
        activeCatalogTab === 'Semua' ||
        (activeCatalogTab === 'Jasa Servis' && !isProduct) ||
        (isProduct && item.kategori === activeCatalogTab);

      const matchesSearch =
        !q ||
        (item.nama || '').toLowerCase().includes(q) ||
        (item.merk || '').toLowerCase().includes(q) ||
        (item.spesifikasi || '').toLowerCase().includes(q) ||
        (item.kategori || '').toLowerCase().includes(q);

      return matchesTab && matchesSearch;
    });
  }, [catalogItems, activeCatalogTab, searchQuery]);

  const cartSubtotal = cart.reduce((acc, item) => acc + item.subtotal, 0);
  const discountNum = Math.max(0, Math.min(cartSubtotal, Number(discount) || 0));
  const finalTotal = Math.max(0, cartSubtotal - discountNum);
  const totalItemCount = cart.reduce((acc, item) => acc + item.qty, 0);

  useEffect(() => {
    if (!checkoutModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !checkoutLoading) {
        setCheckoutModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checkoutModalOpen, checkoutLoading]);

  const openCheckout = () => {
    if (cart.length === 0) return;
    setDiscount(0);
    setAmountPaid(cartSubtotal);
    setPaymentMethod('Tunai');
    setCheckoutModalOpen(true);
  };

  const handleDiscountChange = (val) => {
    const numeric = Math.max(0, Number(val) || 0);
    const clamped = Math.min(cartSubtotal, numeric);
    setDiscount(clamped);
    const updatedTotal = Math.max(0, cartSubtotal - clamped);
    if (paymentMethod === 'Tunai' && Number(amountPaid) === finalTotal) {
      setAmountPaid(updatedTotal);
    }
  };

  const handleFinishPayment = async (e) => {
    e.preventDefault();
    if (checkoutLoading) return;
    const paidNum = paymentMethod === 'Tunai' ? Number(amountPaid) : finalTotal;
    if (paymentMethod === 'Tunai' && paidNum < finalTotal) {
      return;
    }

    setCheckoutLoading(true);
    const tx = await completeTransaction({
      paymentMethod,
      amountPaid: paidNum,
      discount: discountNum
    });
    setCheckoutLoading(false);

    if (tx) {
      setCheckoutModalOpen(false);
      setMobileCartOpen(false);
    }
  };

  const tabOptions = ['Semua', 'Ban Luar', 'Ban Dalam', 'Oli', 'Jasa Servis'];

  return (
    <div className="pos-container">
      {/* Header Kasir POS */}
      <div className="pos-top-info">
        <div className="pos-info-left">
          <h1 className="pos-main-title">Point of Sale (Kasir Bengkel)</h1>
          <p className="pos-main-sub">
            Etalase produk &amp; layanan bengkel. Klik kartu item untuk menambahkan ke transaksi kasir secara langsung.
          </p>
        </div>

        <div className="mobile-toggle-wrapper">
          <button
            type="button"
            className="btn-mobile-cart-toggle"
            onClick={() => setMobileCartOpen(!mobileCartOpen)}
          >
            <IconShoppingCart size={18} />
            <span>Keranjang</span>
            <span className="cart-badge-count">{totalItemCount}</span>
          </button>
        </div>
      </div>

      <div className="pos-layout">
        {/* LEFT COLUMN: ETALASE CATALOG */}
        <div className="pos-catalog-panel">
          {/* Search & Category Tabs Bar */}
          <div className="pos-filter-area">
            <div className="pos-filter-top-row">
              <div className="search-box pos-search-box">
                <IconSearch size={17} className="search-icon" />
                <input
                  type="text"
                  placeholder="Cari nama ban, merek (IRC, Maxxis), oli, atau jasa servis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="pos-search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                  >
                    <IconClose size={14} />
                  </button>
                )}
              </div>

              <span className="pos-result-counter">
                <strong>{filteredItems.length}</strong> item ditampilkan
              </span>
            </div>

            <div className="catalog-tabs-scroll" role="tablist" aria-label="Kategori Etalase">
              {tabOptions.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeCatalogTab === tab}
                  className={`catalog-tab-btn ${activeCatalogTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveCatalogTab(tab)}
                >
                  <span>{tab}</span>
                  <span className="tab-count-badge">{categoryCounts[tab] ?? 0}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Showcase Cards Grid */}
          {filteredItems.length === 0 ? (
            <div className="pos-empty-catalog">
              <IconSearch size={32} />
              <h3>Produk atau layanan tidak ditemukan</h3>
              <p>Coba kata kunci lain atau tampilkan semua kategori etalase.</p>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCatalogTab('Semua');
                }}
              >
                Tampilkan Semua Item
              </button>
            </div>
          ) : (
            <div className="pos-etalase-grid">
              {filteredItems.map((item) => {
                const isProd = item.type === 'produk';
                const price = isProd ? item.hargaJual : item.tarif;
                const isOutOfStock = isProd && item.stok <= 0;
                const isLowStock = isProd && item.stok > 0 && item.stok <= item.stokMin;
                const inCartCount = cart.find((c) => c.id === item.id)?.qty || 0;
                const media = getCatalogItemMedia(item, item.type);

                return (
                  <article
                    key={item.id}
                    role="button"
                    tabIndex={isOutOfStock ? -1 : 0}
                    aria-disabled={isOutOfStock}
                    className={`pos-showcase-card ${isOutOfStock ? 'out-of-stock' : ''} ${
                      inCartCount > 0 ? 'selected-in-cart' : ''
                    }`}
                    onClick={() => !isOutOfStock && addToCart(item, item.type)}
                    onKeyDown={(e) => {
                      if (!isOutOfStock && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        addToCart(item, item.type);
                      }
                    }}
                  >
                    {/* Etalase Visual Photo Header */}
                    <div className="pos-showcase-media">
                      <img
                        src={media.src}
                        alt={item.nama}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: media.position }}
                      />
                      <span className={`pos-media-cat-badge ${isProd ? 'prod' : 'serv'}`}>
                        {isProd ? item.kategori : 'Jasa Servis'}
                      </span>

                      {isProd ? (
                        <span
                          className={`pos-media-stock-pill ${
                            isOutOfStock ? 'empty' : isLowStock ? 'low' : 'safe'
                          }`}
                        >
                          {isOutOfStock ? 'Habis' : `Stok ${item.stok}`}
                        </span>
                      ) : (
                        <span className="pos-media-dur-pill">
                          <IconClock size={11} />
                          <span>±{item.durasiMenit} mnt</span>
                        </span>
                      )}

                      {inCartCount > 0 && (
                        <span className="pos-in-cart-chip">{inCartCount}× di keranjang</span>
                      )}
                    </div>

                    {/* Details */}
                    <div className="pos-showcase-body">
                      <span className="pos-showcase-brand">
                        {isProd ? item.merk || 'Original' : item.kategori || 'Layanan Bengkel'}
                      </span>
                      <h4 className="pos-showcase-title">{item.nama}</h4>
                      <p className="pos-showcase-spec">
                        {isProd
                          ? item.spesifikasi || 'Suku cadang resmi bergaransi'
                          : item.keterangan || 'Dikerjakan mekanik berpengalaman'}
                      </p>

                      <div className="pos-showcase-footer">
                        <span className="pos-showcase-price">{formatRp(price)}</span>
                        <span className={`pos-showcase-add ${isOutOfStock ? 'disabled' : ''}`}>
                          <IconPlus size={15} />
                          <span>Tambah</span>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: STICKY CASHIER REGISTER & CART */}
        <aside className={`pos-cart-panel ${mobileCartOpen ? 'mobile-drawer-open' : ''}`}>
          <div className="cart-header">
            <div className="cart-header-title">
              <IconShoppingCart size={18} />
              <h2>Keranjang Kasir</h2>
              {totalItemCount > 0 && <span className="cart-title-count">{totalItemCount}</span>}
            </div>
            <div className="cart-header-right">
              {cart.length > 0 && (
                <button
                  type="button"
                  className="btn-clear-cart"
                  onClick={clearCart}
                  title="Kosongkan Keranjang"
                >
                  Kosongkan
                </button>
              )}
              <button
                type="button"
                className="btn-close-mobile-cart"
                onClick={() => setMobileCartOpen(false)}
                aria-label="Tutup keranjang"
              >
                <IconClose size={20} />
              </button>
            </div>
          </div>

          {/* Customer & Vehicle Selection */}
          <div className="pos-customer-box">
            <div className="customer-box-header">
              <IconUsers size={14} />
              <span>Pelanggan &amp; Kendaraan</span>
            </div>

            <select
              value={selectedCustomer ? selectedCustomer.id : 'umum'}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'umum') {
                  setSelectedCustomer(null);
                } else {
                  const cust = customers.find((c) => c.id === val);
                  setSelectedCustomer(cust || null);
                }
              }}
              className="customer-select-dropdown"
            >
              <option value="umum">Pelanggan Umum (Walk-in)</option>
              <optgroup label="Pelanggan Terdaftar Bengkel">
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nama} — {c.platNomor} ({c.kendaraan})
                  </option>
                ))}
              </optgroup>
            </select>

            {!selectedCustomer ? (
              <div className="walkin-input-grid">
                <input
                  type="text"
                  placeholder="Nama Pelanggan"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Plat (BL ...)"
                  value={walkInPlate}
                  onChange={(e) => setWalkInPlate(e.target.value.toUpperCase())}
                />
              </div>
            ) : (
              <div className="selected-customer-pill">
                <span className="customer-info-tag">
                  <strong>{selectedCustomer.nama}</strong> · {selectedCustomer.platNomor}
                </span>
                <span className="customer-vehicle-tag">{selectedCustomer.kendaraan}</span>
              </div>
            )}
          </div>

          {/* Cart Items List with Mini Thumbnails */}
          <div className="cart-items-list">
            {cart.length === 0 ? (
              <div className="empty-cart-state">
                <IconShoppingCart size={36} className="empty-icon" />
                <p>Keranjang masih kosong</p>
                <span>Klik produk atau layanan di etalase sebelah kiri untuk memulai transaksi.</span>
              </div>
            ) : (
              cart.map((item) => {
                const thumb = getCatalogItemMedia(item, item.tipe);
                return (
                  <div key={item.id} className="cart-item-row">
                    <div className="cart-item-top-flex">
                      <img
                        src={thumb.src}
                        alt={item.nama}
                        className="cart-item-thumb"
                        style={{ objectPosition: thumb.position }}
                      />
                      <div className="cart-item-info-col">
                        <span className="cart-item-name">{item.nama}</span>
                        <span className="cart-item-price-unit">
                          {formatRp(item.harga)} / {item.tipe === 'produk' ? 'pcs' : 'jasa'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="btn-remove-item"
                        title="Hapus item"
                        aria-label={`Hapus ${item.nama}`}
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>

                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.qty - 1)}
                          className="btn-qty"
                          aria-label="Kurangi jumlah"
                        >
                          -
                        </button>
                        <span className="qty-display">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.qty + 1)}
                          className="btn-qty"
                          aria-label="Tambah jumlah"
                        >
                          +
                        </button>
                      </div>

                      <span className="cart-item-subtotal">{formatRp(item.subtotal)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Cart Summary & Payment CTA */}
          <div className="cart-footer">
            <div className="summary-line">
              <span>Subtotal ({totalItemCount} item)</span>
              <span>{formatRp(cartSubtotal)}</span>
            </div>
            <div className="summary-line total-line">
              <span>Total Tagihan</span>
              <span className="total-highlight">{formatRp(cartSubtotal)}</span>
            </div>

            <button
              type="button"
              className="btn-checkout-primary"
              disabled={cart.length === 0}
              onClick={openCheckout}
            >
              <span>Bayar Transaksi</span>
              <span className="checkout-price-preview">{formatRp(cartSubtotal)}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* MODAL CHECKOUT & PEMBAYARAN */}
      {checkoutModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => !checkoutLoading && setCheckoutModalOpen(false)}
        >
          <div className="modal-card modal-checkout" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Pembayaran Transaksi</h2>
              <button
                type="button"
                className="btn-close"
                onClick={() => setCheckoutModalOpen(false)}
                disabled={checkoutLoading}
              >
                <IconClose size={20} />
              </button>
            </div>

            <form onSubmit={handleFinishPayment} className="modal-form">
              {/* Ringkasan Singkat */}
              <div className="checkout-summary-box">
                <div className="checkout-cust-line">
                  <span>Pelanggan</span>
                  <strong>
                    {selectedCustomer ? selectedCustomer.nama : walkInName || 'Pelanggan Umum'} (
                    {selectedCustomer ? selectedCustomer.platNomor : walkInPlate || 'BL ---- --'})
                  </strong>
                </div>
                <div className="checkout-cust-line">
                  <span>Subtotal Belanja</span>
                  <span>{formatRp(cartSubtotal)}</span>
                </div>
                {discountNum > 0 && (
                  <div className="checkout-cust-line text-discount">
                    <span>Diskon / Potongan</span>
                    <span>-{formatRp(discountNum)}</span>
                  </div>
                )}
                <div className="checkout-total-bill">
                  <span>Total Tagihan</span>
                  <div className="bill-amount">{formatRp(finalTotal)}</div>
                </div>
              </div>

              {/* Potongan / Diskon Opsional */}
              <div className="form-group">
                <label htmlFor="pos-discount-input">Potongan Harga / Diskon (Opsional)</label>
                <input
                  id="pos-discount-input"
                  type="number"
                  min={0}
                  max={cartSubtotal}
                  value={discount || ''}
                  onChange={(e) => handleDiscountChange(e.target.value)}
                  placeholder="0"
                />
              </div>

              {/* Metode Pembayaran */}
              <div className="form-group">
                <label>Metode Pembayaran</label>
                <div className="payment-method-options">
                  {['Tunai', 'QRIS', 'Transfer Bank'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      className={`method-btn ${paymentMethod === method ? 'active' : ''}`}
                      onClick={() => {
                        setPaymentMethod(method);
                        if (method === 'Tunai') {
                          setAmountPaid(finalTotal);
                        }
                      }}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Uang Bayar jika Tunai */}
              {paymentMethod === 'Tunai' ? (
                <div className="form-group">
                  <label htmlFor="pos-amount-paid">Uang Tunai Diterima (Rp) *</label>
                  <input
                    id="pos-amount-paid"
                    type="number"
                    min={finalTotal}
                    required
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="input-amount-paid"
                    placeholder="Masukkan nominal uang diterima..."
                  />

                  <div className="quick-cash-row">
                    <button
                      type="button"
                      onClick={() => setAmountPaid(finalTotal)}
                      className="cash-pill"
                    >
                      Uang Pas
                    </button>
                    {[50000, 100000, 200000, 500000].map((nominal) => {
                      if (nominal >= finalTotal) {
                        return (
                          <button
                            key={nominal}
                            type="button"
                            onClick={() => setAmountPaid(nominal)}
                            className="cash-pill"
                          >
                            {formatRp(nominal)}
                          </button>
                        );
                      }
                      return null;
                    })}
                  </div>

                  <div className="change-calculation-box">
                    <span>Kembalian</span>
                    <strong className="change-value">
                      {Number(amountPaid) >= finalTotal
                        ? formatRp(Number(amountPaid) - finalTotal)
                        : 'Nominal kurang'}
                    </strong>
                  </div>
                </div>
              ) : (
                <div className="non-cash-info">
                  <IconCheck size={18} />
                  <p>
                    Pembayaran via <strong>{paymentMethod}</strong> sebesar{' '}
                    <strong>{formatRp(finalTotal)}</strong>. Pastikan transaksi berhasil diverifikasi sebelum mencetak nota.
                  </p>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setCheckoutModalOpen(false)}
                  disabled={checkoutLoading}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary-finish" disabled={checkoutLoading}>
                  <IconReceipt size={17} />
                  <span>{checkoutLoading ? 'Memproses...' : 'Selesaikan & Cetak Struk'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
