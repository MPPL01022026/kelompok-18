import React, { useState } from 'react';
import { useWorkshop } from '../../context/WorkshopContext';
import {
  IconShoppingCart,
  IconSearch,
  IconPlus,
  IconTrash,
  IconUsers,
  IconReceipt,
  IconClose,
  IconSmartphone,
  IconAlertTriangle,
  IconCheck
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
    completeTransaction,
    activeRole
  } = useWorkshop();

  const [activeCatalogTab, setActiveCatalogTab] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  
  // Checkout Modal State
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [amountPaid, setAmountPaid] = useState('');
  const [discount, setDiscount] = useState(0);

  const formatRp = (num) => 'Rp ' + Number(num || 0).toLocaleString('id-ID');

  // Combined Catalog
  const catalogItems = [
    ...products.map((p) => ({ ...p, type: 'produk' })),
    ...services.map((s) => ({ ...s, type: 'layanan' }))
  ];

  const filteredItems = catalogItems.filter((item) => {
    const isProduct = item.type === 'produk';
    const matchesTab =
      activeCatalogTab === 'Semua' ||
      (activeCatalogTab === 'Jasa Servis' && item.type === 'layanan') ||
      (isProduct && item.kategori === activeCatalogTab);

    const matchesSearch =
      item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.merk && item.merk.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.kategori && item.kategori.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesTab && matchesSearch;
  });

  const cartSubtotal = cart.reduce((acc, item) => acc + item.subtotal, 0);
  const cartTotal = Math.max(0, cartSubtotal - discount);
  const totalItemCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const openCheckout = () => {
    if (cart.length === 0) return;
    setDiscount(0);
    setAmountPaid(cartTotal);
    setPaymentMethod('Tunai');
    setCheckoutModalOpen(true);
  };

  const handleFinishPayment = (e) => {
    e.preventDefault();
    const paidNum = paymentMethod === 'Tunai' ? Number(amountPaid) : cartTotal;
    if (paymentMethod === 'Tunai' && paidNum < cartTotal) {
      alert('Uang yang dibayarkan kurang dari total tagihan!');
      return;
    }

    const tx = completeTransaction({
      paymentMethod,
      amountPaid: paidNum,
      discount: Number(discount) || 0
    });

    if (tx) {
      setCheckoutModalOpen(false);
      setMobileCartOpen(false);
    }
  };

  const setExactPayment = (amount) => {
    setAmountPaid(amount);
  };

  return (
    <div className="pos-container">
      {/* Banner Sprint Info */}
      <div className="pos-top-info">
        <div className="pos-info-left">
          <span className="badge-sprint">Sprint 3 · Modul [3.3 &amp; 3.4]</span>
          <h1 className="pos-main-title">Point of Sale (Kasir Bengkel)</h1>
          <p className="pos-main-sub">
            Dirancang responsif untuk kasir di Desktop &amp; Smartphone HP. Transaksi atomik otomatis memotong stok barang.
          </p>
        </div>

        {/* Mobile View Indicator */}
        <div className="mobile-toggle-wrapper">
          <button
            type="button"
            className="btn-mobile-cart-toggle"
            onClick={() => setMobileCartOpen(!mobileCartOpen)}
          >
            <IconShoppingCart size={20} />
            <span>Keranjang Kasir</span>
            <span className="cart-badge-count">{totalItemCount}</span>
          </button>
        </div>
      </div>

      <div className="pos-layout">
        {/* LEFT COLUMN: Catalog (Products & Services) */}
        <div className="pos-catalog-panel">
          {/* Search & Quick Category Filters */}
          <div className="pos-filter-area">
            <div className="search-box">
              <IconSearch size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Cari ban luar, oli, tambal tip top..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="catalog-tabs-scroll">
              {['Semua', 'Ban Luar', 'Ban Dalam', 'Oli', 'Jasa Servis'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`catalog-tab-btn ${activeCatalogTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveCatalogTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog Grid */}
          <div className="catalog-items-grid">
            {filteredItems.map((item) => {
              const isProd = item.type === 'produk';
              const price = isProd ? item.hargaJual : item.tarif;
              const isOutOfStock = isProd && item.stok <= 0;
              const isLowStock = isProd && item.stok > 0 && item.stok <= item.stokMin;
              const inCartCount = cart.find((c) => c.id === item.id)?.qty || 0;

              return (
                <div
                  key={item.id}
                  className={`catalog-item-card ${isOutOfStock ? 'out-of-stock' : ''} ${inCartCount > 0 ? 'selected-in-cart' : ''}`}
                  onClick={() => !isOutOfStock && addToCart(item, item.type)}
                >
                  <div className="item-card-top">
                    <span className={`item-type-badge ${isProd ? 'badge-prod' : 'badge-serv'}`}>
                      {isProd ? item.kategori : 'Jasa Servis'}
                    </span>
                    {isProd && (
                      <span className={`stock-pill ${isOutOfStock ? 'pill-empty' : isLowStock ? 'pill-low' : 'pill-safe'}`}>
                        {isOutOfStock ? 'Habis' : `Stok: ${item.stok}`}
                      </span>
                    )}
                  </div>

                  <h4 className="item-name">{item.nama}</h4>
                  {isProd ? (
                    <div className="item-sub-spec">{item.spesifikasi}</div>
                  ) : (
                    <div className="item-sub-spec">⏱ ±{item.durasiMenit} menit · {item.keterangan?.slice(0, 48)}...</div>
                  )}

                  <div className="item-card-bottom">
                    <span className="item-price">{formatRp(price)}</span>
                    <button
                      type="button"
                      className="btn-add-item"
                      disabled={isOutOfStock}
                      title="Tambah ke Keranjang"
                    >
                      <IconPlus size={16} />
                      {inCartCount > 0 && <span className="in-cart-indicator">{inCartCount}</span>}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: POS Order Summary & Cart */}
        <div className={`pos-cart-panel ${mobileCartOpen ? 'mobile-drawer-open' : ''}`}>
          <div className="cart-header">
            <div className="cart-header-title">
              <IconShoppingCart size={20} />
              <h2>Keranjang Kasir</h2>
            </div>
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
            >
              <IconClose size={20} />
            </button>
          </div>

          {/* Customer Selection Section */}
          <div className="pos-customer-box">
            <div className="customer-box-header">
              <IconUsers size={16} />
              <span>Data Pelanggan &amp; Kendaraan</span>
            </div>

            <div className="customer-select-row">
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
                <optgroup label="Pelanggan Terdaftar Bengkel:">
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nama} — {c.platNomor} ({c.kendaraan})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {!selectedCustomer ? (
              <div className="walkin-input-grid">
                <input
                  type="text"
                  placeholder="Nama Pelanggan Umum"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Nomor Plat (BL ...)"
                  value={walkInPlate}
                  onChange={(e) => setWalkInPlate(e.target.value.toUpperCase())}
                />
              </div>
            ) : (
              <div className="selected-customer-pill">
                <span className="customer-info-tag">
                  <strong>{selectedCustomer.nama}</strong> ({selectedCustomer.platNomor})
                </span>
                <span className="customer-vehicle-tag">{selectedCustomer.kendaraan}</span>
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="cart-items-list">
            {cart.length === 0 ? (
              <div className="empty-cart-state">
                <IconShoppingCart size={40} className="empty-icon" />
                <p>Belum ada produk atau jasa servis yang dipilih.</p>
                <span>Klik item pada katalog di sebelah kiri untuk memasukkannya ke transaksi.</span>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="cart-item-row">
                  <div className="cart-item-info">
                    <span className="cart-item-name">{item.nama}</span>
                    <span className="cart-item-price-unit">
                      {formatRp(item.harga)} / {item.tipe === 'produk' ? 'unit' : 'jasa'}
                    </span>
                  </div>

                  <div className="cart-item-actions">
                    <div className="qty-control">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.qty - 1)}
                        className="btn-qty"
                      >
                        -
                      </button>
                      <span className="qty-display">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.qty + 1)}
                        className="btn-qty"
                      >
                        +
                      </button>
                    </div>

                    <span className="cart-item-subtotal">{formatRp(item.subtotal)}</span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="btn-remove-item"
                      title="Hapus"
                    >
                      <IconTrash size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Summary & Payment Trigger */}
          <div className="cart-footer">
            <div className="summary-line">
              <span>Subtotal ({totalItemCount} item):</span>
              <span>{formatRp(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-line text-green">
                <span>Diskon / Potongan:</span>
                <span>-{formatRp(discount)}</span>
              </div>
            )}
            <div className="summary-line total-line">
              <span>Total Tagihan:</span>
              <span className="total-highlight">{formatRp(cartTotal)}</span>
            </div>

            <button
              type="button"
              className="btn-checkout-primary"
              disabled={cart.length === 0}
              onClick={openCheckout}
            >
              <span>Bayar Transaksi</span>
              <span className="checkout-price-preview">{formatRp(cartTotal)}</span>
            </button>
          </div>
        </div>
      </div>

      {/* MODAL CHECKOUT & PEMBAYARAN */}
      {checkoutModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card modal-checkout">
            <div className="modal-header">
              <h2>Proses Pembayaran Transaksi</h2>
              <button
                type="button"
                className="btn-close"
                onClick={() => setCheckoutModalOpen(false)}
              >
                <IconClose size={20} />
              </button>
            </div>

            <form onSubmit={handleFinishPayment} className="modal-form">
              {/* Ringkasan Singkat */}
              <div className="checkout-summary-box">
                <div className="checkout-cust-line">
                  <span>Pelanggan:</span>
                  <strong>
                    {selectedCustomer ? selectedCustomer.nama : walkInName} (
                    {selectedCustomer ? selectedCustomer.platNomor : walkInPlate})
                  </strong>
                </div>
                <div className="checkout-total-bill">
                  <span>Total yang Harus Dibayar:</span>
                  <div className="bill-amount">{formatRp(cartTotal)}</div>
                </div>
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
                      onClick={() => setPaymentMethod(method)}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Uang Bayar jika Tunai */}
              {paymentMethod === 'Tunai' ? (
                <div className="form-group">
                  <label>Uang Tunai Diterima (Rp) *</label>
                  <input
                    type="number"
                    min={cartTotal}
                    required
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="input-amount-paid"
                    placeholder="Masukkan jumlah uang pelanggan..."
                  />

                  {/* Tombol Cepat Uang Pas / Pecahan */}
                  <div className="quick-cash-row">
                    <button
                      type="button"
                      onClick={() => setExactPayment(cartTotal)}
                      className="cash-pill"
                    >
                      Uang Pas
                    </button>
                    {[50000, 100000, 200000, 500000].map((nominal) => {
                      if (nominal >= cartTotal) {
                        return (
                          <button
                            key={nominal}
                            type="button"
                            onClick={() => setExactPayment(nominal)}
                            className="cash-pill"
                          >
                            {formatRp(nominal)}
                          </button>
                        );
                      }
                      return null;
                    })}
                  </div>

                  {/* Kalkulasi Kembalian */}
                  <div className="change-calculation-box">
                    <span>Kembalian:</span>
                    <strong className="change-value">
                      {Number(amountPaid) >= cartTotal
                        ? formatRp(Number(amountPaid) - cartTotal)
                        : 'Rp 0'}
                    </strong>
                  </div>
                </div>
              ) : (
                <div className="non-cash-info">
                  <IconCheck size={20} className="text-green" />
                  <p>
                    Pembayaran menggunakan <strong>{paymentMethod}</strong> sejumlah{' '}
                    <strong>{formatRp(cartTotal)}</strong>. Pastikan dana sudah berhasil masuk ke rekening Klinik Ban Langsa.
                  </p>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setCheckoutModalOpen(false)}
                >
                  Kembali
                </button>
                <button type="submit" className="btn-primary-finish">
                  <IconReceipt size={18} />
                  <span>Selesaikan &amp; Cetak Struk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

