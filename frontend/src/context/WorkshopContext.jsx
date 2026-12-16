import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  initialProducts,
  initialServices,
  initialCustomers,
  initialStockInHistory,
  initialTransactions
} from '../data/mockData';
import {
  authApi,
  productApi,
  serviceApi,
  customerApi,
  stockApi,
  transactionApi,
  hasConfiguredBackend
} from '../services/api';

const WorkshopContext = createContext();

// Helper to normalize product fields from API / Mock
const normalizeProduct = (p) => ({
  id: p.id,
  code: p.code || p.id,
  nama: p.nama || p.name,
  name: p.name || p.nama,
  kategori: p.kategori || p.category,
  category: p.category || p.kategori,
  merk: p.merk || p.brand,
  brand: p.brand || p.merk,
  spesifikasi: p.spesifikasi || p.specification || '',
  specification: p.specification || p.spesifikasi || '',
  hargaBeli: Number(p.hargaBeli !== undefined ? p.hargaBeli : p.costPrice) || 0,
  costPrice: Number(p.costPrice !== undefined ? p.costPrice : p.hargaBeli) || 0,
  hargaJual: Number(p.hargaJual !== undefined ? p.hargaJual : p.sellingPrice) || 0,
  sellingPrice: Number(p.sellingPrice !== undefined ? p.sellingPrice : p.hargaJual) || 0,
  stok: Number(p.stok !== undefined ? p.stok : p.stock) || 0,
  stock: Number(p.stock !== undefined ? p.stock : p.stok) || 0,
  stokMin: Number(p.stokMin !== undefined ? p.stokMin : p.minStock) || 5,
  minStock: Number(p.minStock !== undefined ? p.minStock : p.stokMin) || 5,
  satuan: p.satuan || p.unit || 'pcs',
  unit: p.unit || p.satuan || 'pcs'
});

// Helper to normalize service fields
const normalizeService = (s) => ({
  id: s.id,
  code: s.code || s.id,
  nama: s.nama || s.name,
  name: s.name || s.nama,
  kategori: s.kategori || s.category,
  category: s.category || s.kategori,
  durasiMenit: Number(s.durasiMenit !== undefined ? s.durasiMenit : s.durationMinutes) || 15,
  durationMinutes: Number(s.durationMinutes !== undefined ? s.durationMinutes : s.durasiMenit) || 15,
  tarif: Number(s.tarif !== undefined ? s.tarif : s.price) || 0,
  price: Number(s.price !== undefined ? s.price : s.tarif) || 0,
  keterangan: s.keterangan || s.description || '',
  description: s.description || s.keterangan || ''
});

// Helper to normalize customer fields
const normalizeCustomer = (c) => ({
  id: c.id,
  code: c.code || c.id,
  nama: c.nama || c.name,
  name: c.name || c.nama,
  noHp: c.noHp || c.phone || '',
  phone: c.phone || c.noHp || '',
  alamat: c.alamat || c.address || '',
  address: c.address || c.alamat || '',
  platNomor: c.platNomor || (c.vehicles && c.vehicles[0]?.plateNumber) || 'BL ---- --',
  kendaraan: c.kendaraan || (c.vehicles && c.vehicles[0]?.model) || 'Sepeda Motor',
  tipeKendaraan: c.tipeKendaraan || (c.vehicles && c.vehicles[0]?.vehicleType) || 'MOTOR',
  totalKunjungan: Number(c.totalKunjungan !== undefined ? c.totalKunjungan : c.totalVisits) || 1,
  totalVisits: Number(c.totalVisits !== undefined ? c.totalVisits : c.totalKunjungan) || 1,
  terakhirServis: c.terakhirServis || (c.lastVisit ? new Date(c.lastVisit).toISOString().split('T')[0] : '2026-10-31')
});

export function WorkshopProvider({ children }) {
  // Backend Connection Status
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  
  // Persisted Current User & Role [Sprint 2.5]
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('kb_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Role: 'admin' (Pemilik) atau 'kasir'
  const [activeRole, setActiveRole] = useState(() => {
    try {
      const saved = localStorage.getItem('kb_current_user');
      if (saved) {
        const u = JSON.parse(saved);
        return (u.role || 'admin').toLowerCase();
      }
      return 'admin';
    } catch {
      return 'admin';
    }
  });
  
  // Active Navigation Tab
  // Sprint 2: 'products' | 'services' | 'customers'
  // Sprint 3: 'pos' | 'inventory' | 'history'
  const [activeTab, setActiveTab] = useState('pos');

  // Master Data State
  const [products, setProducts] = useState(initialProducts.map(normalizeProduct));
  const [services, setServices] = useState(initialServices.map(normalizeService));
  const [customers, setCustomers] = useState(initialCustomers.map(normalizeCustomer));

  // Sprint 3 State
  const [stockInHistory, setStockInHistory] = useState(initialStockInHistory);
  const [transactions, setTransactions] = useState(initialTransactions);

  // POS Cart State
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [walkInName, setWalkInName] = useState('Pelanggan Umum');
  const [walkInPlate, setWalkInPlate] = useState('BL ---- --');

  // Modal Cetak Nota / Struk
  const [activeReceipt, setActiveReceipt] = useState(null);

  // Modal Login Otentikasi
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const openLoginModal = () => setLoginModalOpen(true);
  const closeLoginModal = () => setLoginModalOpen(false);

  // Toast / Notification banner
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((messageOrConfig, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    const isObj = typeof messageOrConfig === 'object' && messageOrConfig !== null;
    const payload = isObj
      ? {
          id: Date.now(),
          type: messageOrConfig.type || type || 'success',
          title: messageOrConfig.title || '',
          message: messageOrConfig.message || '',
          badge: messageOrConfig.badge || '',
          duration: messageOrConfig.duration || 4200
        }
      : {
          id: Date.now(),
          type,
          title: type === 'warning' ? 'Perhatian Sistem' : 'Berhasil Diproses',
          message: String(messageOrConfig || ''),
          badge: '',
          duration: 4000
        };

    setToast(payload);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, payload.duration);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sync initial data from Backend API on mount
  useEffect(() => {
    const checkAndFetchBackend = async () => {
      if (!hasConfiguredBackend) {
        setIsBackendConnected(false);
        return;
      }

      try {
        const prodRes = await productApi.getAll();
        if (prodRes && prodRes.data) {
          setProducts(prodRes.data.map(normalizeProduct));
          setIsBackendConnected(true);
        }

        const srvRes = await serviceApi.getAll();
        if (srvRes && srvRes.data) {
          setServices(srvRes.data.map(normalizeService));
        }

        const custRes = await customerApi.getAll();
        if (custRes && custRes.data) {
          setCustomers(custRes.data.map(normalizeCustomer));
        }

        const stkRes = await stockApi.getAllStockIn();
        if (stkRes && stkRes.data) {
          setStockInHistory(stkRes.data.map(s => ({
            id: s.id,
            noFaktur: s.invoiceNumber,
            namaPemasok: s.supplierName,
            tanggal: new Date(s.date).toISOString().split('T')[0],
            idProduk: s.items[0]?.productId || '',
            namaProduk: s.items[0]?.product?.name || s.items[0]?.itemName || 'Produk Suku Cadang',
            jumlahMasuk: s.items.reduce((acc, curr) => acc + curr.quantity, 0),
            hargaBeliSatuan: s.items[0]?.costPrice || 0,
            totalBiaya: s.totalCost,
            penerima: s.receiverName,
            catatan: s.notes
          })));
        }

        const txRes = await transactionApi.getAll();
        if (txRes && txRes.data) {
          setTransactions(txRes.data.map(t => ({
            id: t.id,
            invoiceNumber: t.invoiceNumber,
            tanggal: `${new Date(t.date).toISOString().split('T')[0]} ${String(new Date(t.date).getHours()).padStart(2, '0')}:${String(new Date(t.date).getMinutes()).padStart(2, '0')}`,
            kasir: t.cashierName,
            pelanggan: t.customerName,
            platNomor: t.plateNumber,
            tipePelanggan: t.customerType === 'TERDAFTAR' ? 'Terdaftar' : 'Umum (Walk-in)',
            items: t.items.map(i => ({
              id: i.productId || i.serviceId || i.id,
              nama: i.itemName,
              kategori: i.itemCategory || (i.itemType === 'PRODUCT' ? 'Produk' : 'Layanan'),
              tipe: i.itemType === 'PRODUCT' ? 'produk' : 'layanan',
              harga: i.price,
              qty: i.quantity,
              subtotal: i.subtotal
            })),
            subtotal: t.subtotal,
            diskon: t.discount,
            total: t.total,
            metodeBayar: t.paymentMethod,
            jumlahBayar: t.amountPaid,
            kembalian: t.change,
            status: t.status === 'VOID' ? 'Dibatalkan (Void)' : 'Lunas',
            voidReason: t.voidReason
          })));
        }

        console.log('Koneksi Backend REST API Berhasil! Sinkronisasi database aktif.');
      } catch (err) {
        console.log('Backend API offline / belum dinyalakan. Menggunakan mode Standalone Mock State.');
        setIsBackendConnected(false);
      }
    };

    checkAndFetchBackend();
  }, []);

  // --- CRUD PRODUK [Sprint 2.6] ---
  const addProduct = async (productData) => {
    try {
      if (isBackendConnected) {
        const res = await productApi.create({
          name: productData.nama,
          category: productData.kategori,
          brand: productData.merk,
          specification: productData.spesifikasi,
          costPrice: Number(productData.hargaBeli),
          sellingPrice: Number(productData.hargaJual),
          stock: Number(productData.stok),
          minStock: Number(productData.stokMin),
          unit: productData.satuan
        });
        if (res.data) {
          const norm = normalizeProduct(res.data);
          setProducts((prev) => [norm, ...prev]);
          showToast(`Produk "${norm.nama}" berhasil disimpan ke Database.`);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend call failed, using client state:', e.message);
    }

    // Client state fallback
    const newId = `PRD-${String(products.length + 1).padStart(3, '0')}`;
    const newProduct = normalizeProduct({
      ...productData,
      id: newId,
      code: newId,
      stok: Number(productData.stok) || 0,
      stokMin: Number(productData.stokMin) || 5,
      hargaBeli: Number(productData.hargaBeli) || 0,
      hargaJual: Number(productData.hargaJual) || 0
    });
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Produk "${newProduct.nama}" berhasil ditambahkan.`);
  };

  const updateProduct = async (id, updatedData) => {
    try {
      if (isBackendConnected) {
        await productApi.update(id, {
          name: updatedData.nama,
          category: updatedData.kategori,
          brand: updatedData.merk,
          specification: updatedData.spesifikasi,
          costPrice: Number(updatedData.hargaBeli),
          sellingPrice: Number(updatedData.hargaJual),
          stock: Number(updatedData.stok),
          minStock: Number(updatedData.stokMin),
          unit: updatedData.satuan
        });
      }
    } catch (e) {
      console.warn('Backend update failed:', e.message);
    }

    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? normalizeProduct({
              ...p,
              ...updatedData,
              stok: Number(updatedData.stok !== undefined ? updatedData.stok : p.stok),
              stokMin: Number(updatedData.stokMin !== undefined ? updatedData.stokMin : p.stokMin),
              hargaBeli: Number(updatedData.hargaBeli !== undefined ? updatedData.hargaBeli : p.hargaBeli),
              hargaJual: Number(updatedData.hargaJual !== undefined ? updatedData.hargaJual : p.hargaJual)
            })
          : p
      )
    );
    showToast(`Data produk berhasil diperbarui.`);
  };

  const deleteProduct = async (id) => {
    try {
      if (isBackendConnected) {
        await productApi.delete(id);
      }
    } catch (e) {
      console.warn('Backend delete failed:', e.message);
    }
    const target = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast(`Produk "${target?.nama || id}" telah dihapus.`, 'warning');
  };

  // --- CRUD LAYANAN [Sprint 2.7] ---
  const addService = async (serviceData) => {
    try {
      if (isBackendConnected) {
        const res = await serviceApi.create({
          name: serviceData.nama,
          category: serviceData.kategori,
          durationMinutes: Number(serviceData.durasiMenit),
          price: Number(serviceData.tarif),
          description: serviceData.keterangan
        });
        if (res.data) {
          const norm = normalizeService(res.data);
          setServices((prev) => [...prev, norm]);
          showToast(`Layanan "${norm.nama}" berhasil disimpan.`);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend service add failed:', e.message);
    }

    const newId = `SRV-${String(services.length + 1).padStart(3, '0')}`;
    const newService = normalizeService({
      ...serviceData,
      id: newId,
      code: newId,
      tarif: Number(serviceData.tarif) || 0,
      durasiMenit: Number(serviceData.durasiMenit) || 15
    });
    setServices((prev) => [...prev, newService]);
    showToast(`Layanan "${newService.nama}" berhasil ditambahkan.`);
  };

  const updateService = async (id, updatedData) => {
    try {
      if (isBackendConnected) {
        await serviceApi.update(id, {
          name: updatedData.nama,
          category: updatedData.kategori,
          durationMinutes: Number(updatedData.durasiMenit),
          price: Number(updatedData.tarif),
          description: updatedData.keterangan
        });
      }
    } catch (e) {
      console.warn('Backend service update failed:', e.message);
    }

    setServices((prev) =>
      prev.map((s) =>
        s.id === id
          ? normalizeService({
              ...s,
              ...updatedData,
              tarif: Number(updatedData.tarif !== undefined ? updatedData.tarif : s.tarif),
              durasiMenit: Number(updatedData.durasiMenit !== undefined ? updatedData.durasiMenit : s.durasiMenit)
            })
          : s
      )
    );
    showToast(`Data layanan servis berhasil diperbarui.`);
  };

  const deleteService = async (id) => {
    try {
      if (isBackendConnected) {
        await serviceApi.delete(id);
      }
    } catch (e) {
      console.warn('Backend service delete failed:', e.message);
    }
    const target = services.find((s) => s.id === id);
    setServices((prev) => prev.filter((s) => s.id !== id));
    showToast(`Layanan "${target?.nama || id}" telah dihapus.`, 'warning');
  };

  // --- CRUD PELANGGAN & KENDARAAN [Sprint 2.8] ---
  const addCustomer = async (customerData) => {
    try {
      if (isBackendConnected) {
        const res = await customerApi.create({
          name: customerData.nama,
          phone: customerData.noHp,
          address: customerData.alamat,
          plateNumber: customerData.platNomor,
          model: customerData.kendaraan,
          vehicleType: customerData.tipeKendaraan
        });
        if (res.data) {
          const norm = normalizeCustomer(res.data);
          setCustomers((prev) => [norm, ...prev]);
          showToast(`Pelanggan "${norm.nama}" (${norm.platNomor}) berhasil disimpan.`);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend customer add failed:', e.message);
    }

    const newId = `CUST-${String(customers.length + 1).padStart(3, '0')}`;
    const newCustomer = normalizeCustomer({
      ...customerData,
      id: newId,
      code: newId,
      totalKunjungan: 1,
      terakhirServis: new Date().toISOString().split('T')[0]
    });
    setCustomers((prev) => [newCustomer, ...prev]);
    showToast(`Pelanggan "${newCustomer.nama}" (${newCustomer.platNomor}) berhasil disimpan.`);
  };

  const updateCustomer = async (id, updatedData) => {
    try {
      if (isBackendConnected) {
        await customerApi.update(id, {
          name: updatedData.nama,
          phone: updatedData.noHp,
          address: updatedData.alamat,
          plateNumber: updatedData.platNomor,
          model: updatedData.kendaraan,
          vehicleType: updatedData.tipeKendaraan
        });
      }
    } catch (e) {
      console.warn('Backend customer update failed:', e.message);
    }

    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? normalizeCustomer({ ...c, ...updatedData }) : c))
    );
    showToast(`Data pelanggan berhasil diperbarui.`);
  };

  const deleteCustomer = async (id) => {
    try {
      if (isBackendConnected) {
        await customerApi.delete(id);
      }
    } catch (e) {
      console.warn('Backend customer delete failed:', e.message);
    }
    const target = customers.find((c) => c.id === id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showToast(`Data pelanggan "${target?.nama || id}" dihapus.`, 'warning');
  };

  // --- PENCATATAN STOK MASUK [Sprint 3.1] ---
  const addStockIn = async (stockData) => {
    const qty = Number(stockData.jumlahMasuk) || 1;
    const price = Number(stockData.hargaBeliSatuan) || 0;
    const invoiceNum = stockData.noFaktur || `INV-SUP-${Date.now().toString().slice(-6)}`;

    try {
      if (isBackendConnected) {
        await stockApi.recordStockIn({
          invoiceNumber: invoiceNum,
          supplierName: stockData.namaPemasok,
          date: stockData.tanggal || new Date(),
          notes: stockData.catatan,
          items: [
            {
              productId: stockData.idProduk,
              quantity: qty,
              costPrice: price
            }
          ]
        });
      }
    } catch (e) {
      console.warn('Backend stock in failed:', e.message);
    }

    const newId = `STK-IN-${String(stockInHistory.length + 1).padStart(3, '0')}`;
    const newEntry = {
      id: newId,
      noFaktur: invoiceNum,
      namaPemasok: stockData.namaPemasok,
      tanggal: stockData.tanggal || new Date().toISOString().split('T')[0],
      idProduk: stockData.idProduk,
      namaProduk: stockData.namaProduk,
      jumlahMasuk: qty,
      hargaBeliSatuan: price,
      totalBiaya: qty * price,
      penerima: activeRole === 'admin' ? 'Furqan (Owner)' : 'Kasir',
      catatan: stockData.catatan || 'Penerimaan stok dari supplier'
    };

    setStockInHistory((prev) => [newEntry, ...prev]);

    // Tambah stok ke produk terkait secara otomatis
    setProducts((prev) =>
      prev.map((p) =>
        p.id === stockData.idProduk
          ? { ...p, stok: p.stok + qty, stock: p.stok + qty, hargaBeli: price || p.hargaBeli }
          : p
      )
    );

    showToast(`Stok masuk berhasil dicatat! (+${qty} ${stockData.namaProduk}).`);
  };

  // --- PERINGATAN STOK MENIPIS [Sprint 3.2] ---
  const lowStockProducts = useMemo(() => {
    return products.filter((p) => p.stok <= p.stokMin);
  }, [products]);

  // --- POS CART ACTIONS [Sprint 3.3 & 3.4] ---
  const addToCart = (item, type = 'produk') => {
    if (type === 'produk') {
      const currentInCart = cart.find((c) => c.id === item.id)?.qty || 0;
      if (currentInCart + 1 > item.stok) {
        showToast(`Stok tidak mencukupi! Sisa stok "${item.nama}" hanya ${item.stok}.`, 'warning');
        return;
      }
    }

    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id
            ? { ...c, qty: c.qty + 1, subtotal: (c.qty + 1) * c.harga }
            : c
        );
      } else {
        const price = type === 'produk' ? item.hargaJual : item.tarif;
        return [
          ...prev,
          {
            id: item.id,
            productId: type === 'produk' ? item.id : null,
            serviceId: type === 'layanan' ? item.id : null,
            nama: item.nama,
            kategori: item.kategori,
            tipe: type,
            harga: price,
            qty: 1,
            subtotal: price,
            maxStok: type === 'produk' ? item.stok : null
          }
        ];
      }
    });
  };

  const updateCartQty = (itemId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          if (item.tipe === 'produk' && item.maxStok !== null && newQty > item.maxStok) {
            showToast(`Maksimal stok tercapai (${item.maxStok}).`, 'warning');
            return item;
          }
          return { ...item, qty: newQty, subtotal: newQty * item.harga };
        }
        return item;
      })
    );
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // --- LOGIKA TRANSAKSI ATOMIK (prisma.$transaction) [Sprint 3.4] ---
  const completeTransaction = async ({ paymentMethod, amountPaid, discount = 0 }) => {
    if (cart.length === 0) {
      showToast('Keranjang masih kosong.', 'warning');
      return null;
    }

    const subtotal = cart.reduce((acc, item) => acc + item.subtotal, 0);
    const total = Math.max(0, subtotal - discount);

    if (paymentMethod === 'Tunai' && amountPaid < total) {
      showToast('Jumlah uang tunai yang dibayarkan kurang dari total transaksi.', 'warning');
      return null;
    }

    const kembalian = paymentMethod === 'Tunai' ? amountPaid - total : 0;
    const now = new Date();
    const dateFormatted = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const txId = `TRX-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(transactions.length + 1).padStart(3, '0')}`;

    let backendTx = null;
    try {
      if (isBackendConnected) {
        const payload = {
          customerId: selectedCustomer?.id || null,
          customerName: selectedCustomer ? selectedCustomer.nama : walkInName || 'Pelanggan Umum',
          plateNumber: selectedCustomer ? selectedCustomer.platNomor : walkInPlate || 'BL ---- --',
          customerType: selectedCustomer ? 'TERDAFTAR' : 'UMUM',
          discount: Number(discount) || 0,
          paymentMethod: paymentMethod.toUpperCase(),
          amountPaid: Number(paymentMethod === 'Tunai' ? amountPaid : total),
          items: cart.map(c => ({
            itemType: c.tipe === 'produk' ? 'PRODUCT' : 'SERVICE',
            productId: c.productId,
            serviceId: c.serviceId,
            price: c.harga,
            quantity: c.qty
          }))
        };
        const res = await transactionApi.create(payload);
        backendTx = res.data;
      }
    } catch (e) {
      console.warn('Backend transaction failed, using local transaction:', e.message);
    }

    const newTx = {
      id: backendTx ? backendTx.id : txId,
      invoiceNumber: backendTx ? backendTx.invoiceNumber : txId,
      tanggal: dateFormatted,
      kasir: activeRole === 'admin' ? 'Admin / Furqan' : 'Kasir Klinik Ban',
      pelanggan: selectedCustomer ? selectedCustomer.nama : walkInName || 'Pelanggan Umum',
      platNomor: selectedCustomer ? selectedCustomer.platNomor : walkInPlate || 'BL ---- --',
      tipePelanggan: selectedCustomer ? 'Terdaftar' : 'Umum (Walk-in)',
      items: [...cart],
      subtotal,
      diskon: discount,
      total,
      metodeBayar: paymentMethod,
      jumlahBayar: paymentMethod === 'Tunai' ? amountPaid : total,
      kembalian,
      status: 'Lunas',
      voidReason: null
    };

    // 1. Simpan Transaksi ke state
    setTransactions((prev) => [newTx, ...prev]);

    // 2. Potong Stok Produk Otomatis
    setProducts((prevProducts) =>
      prevProducts.map((prod) => {
        const itemSold = cart.find((c) => c.tipe === 'produk' && c.id === prod.id);
        if (itemSold) {
          const newStk = Math.max(0, prod.stok - itemSold.qty);
          return {
            ...prod,
            stok: newStk,
            stock: newStk
          };
        }
        return prod;
      })
    );

    // 3. Update riwayat kunjungan jika pelanggan terdaftar
    if (selectedCustomer) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === selectedCustomer.id
            ? {
                ...c,
                totalKunjungan: c.totalKunjungan + 1,
                totalVisits: c.totalVisits + 1,
                terakhirServis: now.toISOString().split('T')[0]
              }
            : c
        )
      );
    }

    // Reset Cart
    clearCart();
    setSelectedCustomer(null);
    setWalkInPlate('BL ---- --');

    showToast(`Transaksi ${newTx.invoiceNumber || newTx.id} berhasil diselesaikan!`);
    setActiveReceipt(newTx);
    return newTx;
  };

  // --- PEMBATALAN TRANSAKSI (VOID) & ROLLBACK STOK [Sprint 3.5] ---
  const voidTransaction = async (txId, reason = 'Permintaan pembatalan kasir / salah input') => {
    const targetTx = transactions.find((t) => t.id === txId || t.invoiceNumber === txId);
    if (!targetTx) return;

    if (targetTx.status === 'Dibatalkan (Void)' || targetTx.status === 'VOID') {
      showToast('Transaksi ini sudah berstatus Void sebelumnya.', 'warning');
      return;
    }

    try {
      if (isBackendConnected) {
        await transactionApi.void(targetTx.id, reason);
      }
    } catch (e) {
      console.warn('Backend void failed, using local rollback:', e.message);
    }

    // Rollback stok untuk setiap produk dalam transaksi
    setProducts((prevProducts) =>
      prevProducts.map((prod) => {
        const itemToReturn = targetTx.items.find(
          (item) => (item.tipe === 'produk' || item.itemType === 'PRODUCT') && (item.id === prod.id || item.productId === prod.id)
        );
        if (itemToReturn) {
          const returnQty = itemToReturn.qty || itemToReturn.quantity || 1;
          const restoredStk = prod.stok + returnQty;
          return {
            ...prod,
            stok: restoredStk,
            stock: restoredStk
          };
        }
        return prod;
      })
    );

    // Update status transaksi menjadi Dibatalkan
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txId || t.invoiceNumber === txId
          ? {
              ...t,
              status: 'Dibatalkan (Void)',
              voidReason: reason,
              voidAt: new Date().toLocaleTimeString('id-ID')
            }
          : t
      )
    );

    showToast(`Transaksi ${targetTx.invoiceNumber || targetTx.id} telah di-VOID. Stok barang berhasil di-rollback otomatis!`, 'warning');
  };

  // Real Authentication with Standalone Offline Fallback [Sprint 2.5]
  const loginUser = async (username, password, options = {}) => {
    const { silentToast = false } = options;
    const cleanUser = (username || '').toLowerCase().trim();
    const cleanPass = (password || '').trim();

    // 1. Coba koneksi ke backend REST API jika aktif
    if (hasConfiguredBackend) {
      try {
        const res = await authApi.login({ username: cleanUser, password: cleanPass });
        if (res && res.data) {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('kb_current_user', JSON.stringify(res.data.user));
          setCurrentUser(res.data.user);
          const role = res.data.user.role.toLowerCase();
          setActiveRole(role);
          setIsBackendConnected(true);
          if (!silentToast) {
            const roleLabel = role === 'admin' ? 'Owner / Admin' : 'Kasir POS';
            showToast({
              type: 'auth-success',
              title: `Selamat Datang, ${res.data.user.name || res.data.user.username}!`,
              message: `Autentikasi berhasil sebagai ${roleLabel}. Sistem operasional bengkel siap digunakan.`,
              badge: 'Database Online',
              duration: 5000
            });
          }
          return true;
        }
      } catch (e) {
        console.warn('Backend REST API belum aktif atau koneksi gagal, mengaktifkan autentikasi demo mandiri:', e.message);
      }
    }

    // 2. Standalone Fallback Authentication (Akun Resmi Sistem Demo)
    if (cleanUser === 'admin' && cleanPass === 'admin123') {
      const adminUser = {
        id: 'usr-admin-01',
        username: 'admin',
        name: 'Furqan Nul Fatah (Owner)',
        role: 'ADMIN',
        phone: '0852-6012-3456'
      };
      localStorage.setItem('token', 'mock-jwt-token-admin-standalone');
      localStorage.setItem('kb_current_user', JSON.stringify(adminUser));
      setCurrentUser(adminUser);
      setActiveRole('admin');
      if (!silentToast) {
        showToast({
          type: 'auth-success',
          title: `Selamat Datang, ${adminUser.name}!`,
          message: '',
          badge: '',
          duration: 4500
        });
      }
      return true;
    } else if (cleanUser === 'kasir' && cleanPass === 'kasir123') {
      const kasirUser = {
        id: 'usr-kasir-01',
        username: 'kasir',
        name: 'Ammra Musharra (Kasir)',
        role: 'KASIR',
        phone: '0812-3456-7890'
      };
      localStorage.setItem('token', 'mock-jwt-token-kasir-standalone');
      localStorage.setItem('kb_current_user', JSON.stringify(kasirUser));
      setCurrentUser(kasirUser);
      setActiveRole('kasir');
      if (!silentToast) {
        showToast({
          type: 'auth-success',
          title: `Selamat Datang, ${kasirUser.name}!`,
          message: '',
          badge: '',
          duration: 4500
        });
      }
      return true;
    } else {
      if (!silentToast) {
        showToast({
          type: 'auth-error',
          title: 'Autentikasi Akun Gagal',
          message: 'Username atau kata sandi tidak cocok. Periksa kembali kredensial akun Klinik Ban Anda.',
          badge: 'Akses Ditolak',
          duration: 4800
        });
      }
      return false;
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('kb_current_user');
    setCurrentUser(null);
    setActiveRole('admin');
    showToast('Anda telah logout dari sesi aplikasi.');
  };

  const value = {
    isBackendConnected,
    currentUser,
    loginUser,
    logoutUser,
    activeRole,
    setActiveRole,
    activeTab,
    setActiveTab,
    // Products
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    // Services
    services,
    addService,
    updateService,
    deleteService,
    // Customers
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    // Stock In & Inventory
    stockInHistory,
    addStockIn,
    lowStockProducts,
    // POS Cart & Checkout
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
    // Transactions & Void
    transactions,
    voidTransaction,
    // Receipt Modal
    activeReceipt,
    setActiveReceipt,
    // Login Modal
    loginModalOpen,
    setLoginModalOpen,
    openLoginModal,
    closeLoginModal,
    // Toast
    toast,
    showToast,
    dismissToast
  };

  return (
    <WorkshopContext.Provider value={value}>
      {children}
    </WorkshopContext.Provider>
  );
}

export function useWorkshop() {
  const context = useContext(WorkshopContext);
  if (!context) {
    throw new Error('useWorkshop must be used within a WorkshopProvider');
  }
  return context;
}
