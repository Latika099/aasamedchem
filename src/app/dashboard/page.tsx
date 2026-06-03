"use client";

import React, { useState, useEffect } from 'react';

/**
 * AasaMedChem Full Admin/Seller/Buyer Dashboard
 * Optimized for Hackathon Completion.
 */

export default function DashboardPage() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('PRODUCTS'); // PRODUCTS, INVENTORY, ORDERS, ANALYTICS, MARKETPLACE

  useEffect(() => {
    const role = localStorage.getItem('userRole')?.toLowerCase();
    if (!role) { window.location.href = '/auth'; return; }
    setUserRole(role);
    // Force default tab for Buyers
    if (role === 'buyer') setActiveTab('MARKETPLACE');
    refreshAllData();
  }, []);

  const refreshAllData = async () => {
    try {
      setLoading(true);
      const [prodRes, orderRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders')
      ]);
      const prods = await prodRes.json();
      const ords = await orderRes.json();
      setInventory(Array.isArray(prods) ? prods : []);
      setOrders(Array.isArray(ords) ? ords : []);
    } catch (err) { console.error('Data Sync Error:', err); }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '/auth';
  };

  const style = {
    card: { backgroundColor: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' },
    btn: (bg: string, disabled?: boolean) => ({ backgroundColor: disabled ? '#cbd5e1' : bg, color: '#fff', padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: '0.85rem' }),
    input: { width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' },
    tab: (active: boolean) => ({ padding: '0.8rem 1.5rem', borderBottom: active ? '3px solid #2563eb' : 'none', color: active ? '#2563eb' : '#64748b', fontWeight: 700, cursor: 'pointer', backgroundColor: 'transparent', transition: 'all 0.2s' })
  };

  if (!userRole) return null;

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '"Inter", sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2.5rem', backgroundColor: '#fff', borderBottom: '1px solid #e2e8f0' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900 }}>AASA <span style={{ color: '#2563eb' }}>PORTAL</span></h1>
          <p style={{ margin: 0, fontSize: '0.65rem', fontWeight: 800, color: '#94a3b8' }}>USER: <span style={{ color: '#2563eb' }}>{userRole.toUpperCase()}</span></p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={refreshAllData} style={style.btn('#fff', false)}>🔄 Refresh</button>
          <button onClick={handleLogout} style={style.btn('#0f172a', false)}>Logout</button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div style={{ backgroundColor: '#fff', padding: '0 2.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '1rem' }}>
        {userRole === 'admin' && (
          <>
            <div onClick={() => setActiveTab('PRODUCTS')} style={style.tab(activeTab === 'PRODUCTS')}>Products</div>
            <div onClick={() => setActiveTab('INVENTORY')} style={style.tab(activeTab === 'INVENTORY')}>Inventory</div>
            <div onClick={() => setActiveTab('ORDERS')} style={style.tab(activeTab === 'ORDERS')}>Orders</div>
            <div onClick={() => setActiveTab('ANALYTICS')} style={style.tab(activeTab === 'ANALYTICS')}>Analytics</div>
          </>
        )}
        {(userRole === 'admin' || userRole === 'seller') && userRole !== 'admin' && (
           <div onClick={() => setActiveTab('PRODUCTS')} style={style.tab(activeTab === 'PRODUCTS')}>Seller Panel</div>
        )}
        {(userRole === 'admin' || userRole === 'buyer') && (
          <div onClick={() => setActiveTab('MARKETPLACE')} style={style.tab(activeTab === 'MARKETPLACE')}>Marketplace</div>
        )}
      </div>

      <div style={{ padding: '2.5rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', fontWeight: 800 }}>Synchronizing Data Registry...</div>
        ) : (
          <>
            {activeTab === 'PRODUCTS' && <ProductManager inventory={inventory} refresh={refreshAllData} setStatus={setStatus} style={style} />}
            {activeTab === 'INVENTORY' && <InventoryView inventory={inventory} refresh={refreshAllData} setStatus={setStatus} style={style} />}
            {activeTab === 'ORDERS' && <OrderManager orders={orders} refresh={refreshAllData} setStatus={setStatus} style={style} />}
            {activeTab === 'ANALYTICS' && <AnalyticsView inventory={inventory} orders={orders} style={style} />}
            {activeTab === 'MARKETPLACE' && <BuyerMarketplace inventory={inventory} refresh={refreshAllData} setStatus={setStatus} style={style} />}
          </>
        )}
      </div>

      {status && (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', backgroundColor: '#1e293b', color: '#fff', padding: '1rem 2rem', borderRadius: '10px', boxShadow: '0 10px 30px rgba(0,0,0,0.4)', zIndex: 9999 }}>{status}</div>
      )}
    </div>
  );
}

// 1. PRODUCT MANAGEMENT COMPONENT
function ProductManager({ inventory, refresh, setStatus, style }: any) {
  const [form, setForm] = useState({ id: '', name: '', sku: '', balance: '0', baseUnit: 'g', basePrice: '0', category: 'General' });
  const [isEdit, setIsEdit] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(isEdit ? `/api/products/${form.id}` : '/api/products', {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setStatus(isEdit ? '✅ Product Updated' : '✅ Product Created');
      setForm({ id: '', name: '', sku: '', balance: '0', baseUnit: 'g', basePrice: '0', category: 'General' });
      setIsEdit(false);
      refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this product permanently?')) {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) { setStatus('✅ Product Deleted'); refresh(); }
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '2rem' }}>
      <div style={style.card}>
        <h3 style={{ marginTop: 0 }}>Manage Product</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input required placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={style.input} />
          <input required placeholder="SKU" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} style={style.input} />
          <div style={{ display: 'flex', gap: '10px' }}>
             <select value={form.baseUnit} onChange={e => setForm({...form, baseUnit: e.target.value})} style={style.input}><option value="g">g</option><option value="kg">kg</option><option value="ml">ml</option><option value="L">L</option><option value="unit">unit</option></select>
             <input required type="number" placeholder="Init Stock" value={form.balance} onChange={e => setForm({...form, balance: e.target.value})} style={style.input} />
          </div>
          <input required type="number" placeholder="Price per Unit" value={form.basePrice} onChange={e => setForm({...form, basePrice: e.target.value})} style={style.input} />
          <button type="submit" style={style.btn('#2563eb', false)}>{isEdit ? 'Update' : 'Create'}</button>
          {isEdit && <button onClick={() => setIsEdit(false)} style={style.btn('#64748b', false)}>Cancel</button>}
        </form>
      </div>
      <div style={style.card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}><th style={{ padding: '0.8rem' }}>NAME</th><th style={{ padding: '0.8rem' }}>SKU</th><th style={{ padding: '0.8rem' }}>BASE PRICE</th><th style={{ padding: '0.8rem' }}>ACTIONS</th></tr></thead>
          <tbody>
            {inventory.map((p: any) => (
              <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '0.8rem' }}>{p.name}</td>
                <td style={{ padding: '0.8rem' }}>{p.sku}</td>
                <td style={{ padding: '0.8rem' }}>₹{Number(p.basePricePerUnit).toFixed(2)}</td>
                <td style={{ padding: '0.8rem', display: 'flex', gap: '5px' }}>
                  <button onClick={() => { setForm({ id: p.id, name: p.name, sku: p.sku, balance: String(p.stockQty), baseUnit: p.baseUnit, basePrice: String(p.basePricePerUnit), category: p.category }); setIsEdit(true); }} style={style.btn('#0ea5e9', false)}>Edit</button>
                  <button onClick={() => handleDelete(p.id)} style={style.btn('#ef4444', false)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 2. INVENTORY & STOCK MANAGEMENT
function InventoryView({ inventory, refresh, setStatus, style }: any) {
  const handleStockAdj = async (p: any, delta: number) => {
    const newQty = Math.max(0, Number(p.stockQty) + delta);
    if (newQty === 0 && delta < 0) setStatus('⚠️ Warning: Stock clamped to 0');
    
    await fetch(`/api/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...p, balance: String(newQty), basePrice: String(p.basePricePerUnit) })
    });
    refresh();
  };

  return (
    <div style={style.card}>
      <h3 style={{ marginTop: 0 }}>Stock Management</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}><th style={{ padding: '0.8rem' }}>ITEM</th><th style={{ padding: '0.8rem' }}>CURRENT STOCK</th><th style={{ padding: '0.8rem' }}>ADJUSTMENT</th></tr></thead>
        <tbody>
          {inventory.map((p: any) => (
            <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
               <td style={{ padding: '0.8rem' }}>{p.name} <br/><small style={{ color: '#94a3b8' }}>{p.sku}</small></td>
               <td style={{ padding: '0.8rem' }}><strong>{Number(p.stockQty).toFixed(2)} {p.baseUnit}</strong></td>
               <td style={{ padding: '0.8rem', display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleStockAdj(p, 10)} style={style.btn('#059669', false)}>+10</button>
                  <button onClick={() => handleStockAdj(p, 1)} style={style.btn('#059669', false)}>+1</button>
                  <button onClick={() => handleStockAdj(p, -1)} style={style.btn('#dc2626', false)}>-1</button>
                  <button onClick={() => handleStockAdj(p, -10)} style={style.btn('#dc2626', false)}>-10</button>
               </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 4. ORDER & QUOTATION MANAGEMENT
function OrderManager({ orders, refresh, setStatus, style }: any) {
  const updateStatus = async (id: string, newStatus: string) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) { setStatus(`✅ Order ${newStatus}`); refresh(); }
  };

  return (
    <div style={style.card}>
      <h3 style={{ marginTop: 0 }}>Orders & Quotations</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}><th>REF</th><th>BUYER</th><th>PRODUCT</th><th>QTY</th><th>TOTAL</th><th>STATUS</th><th>ACTION</th></tr></thead>
        <tbody>
          {orders.map((o: any) => (
            <tr key={o.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '0.8rem', fontSize: '0.7rem' }}>{o.id.slice(0,8)}</td>
              <td style={{ padding: '0.8rem' }}>{o.buyer?.email}</td>
              <td style={{ padding: '0.8rem' }}>{o.items?.[0]?.product?.name}</td>
              <td style={{ padding: '0.8rem' }}>{Number(o.items?.[0]?.orderedQty).toFixed(2)} {o.items?.[0]?.orderedUnit}</td>
              <td style={{ padding: '0.8rem', fontWeight: 800 }}>₹{Number(o.totalAmount).toFixed(2)}</td>
              <td style={{ padding: '0.8rem' }}><span style={{ padding: '3px 8px', borderRadius: '5px', fontSize: '0.7rem', backgroundColor: '#f1f5f9', fontWeight: 700 }}>{o.status}</span></td>
              <td style={{ padding: '0.8rem', display: 'flex', gap: '5px' }}>
                <select onChange={(e) => updateStatus(o.id, e.target.value)} style={{ padding: '5px', borderRadius: '5px', fontSize: '0.7rem' }} defaultValue={o.status}>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 8. ANALYTICS VIEW
function AnalyticsView({ inventory, orders, style }: any) {
  const stats = [
    { label: 'Total Products', value: inventory.length, color: '#2563eb' },
    { label: 'Inventory Items', value: inventory.reduce((acc, p) => acc + (Number(p.stockQty) > 0 ? 1 : 0), 0), color: '#059669' },
    { label: 'Total Orders', value: orders.length, color: '#d97706' },
    { label: 'Pending Quotations', value: orders.filter(o => o.status === 'PENDING').length, color: '#dc2626' }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
      {stats.map(s => (
        <div key={s.label} style={{ ...style.card, borderTop: `4px solid ${s.color}` }}>
          <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>{s.label}</p>
          <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: s.color }}>{s.value}</h2>
        </div>
      ))}
    </div>
  );
}

// ======================== BUYER MARKETPLACE ========================
function BuyerMarketplace({ inventory, refresh, setStatus, style }: any) {
  const [search, setSearch] = useState('');
  const [orderForm, setOrderForm] = useState<Record<string, { qty: string, unit: string }>>({});

  const calculateConversion = (val: number, from: string, to: string) => {
    if (from === to) return val;
    let base = val;
    if (from === 'kg' || from === 'L') base = val * 1000;
    if (to === 'kg' || to === 'L') return base / 1000;
    return base;
  };

  const handleQuotation = async (p: any) => {
    const s = orderForm[p.id] || { qty: '0', unit: p.baseUnit };
    const qRaw = parseFloat(s.qty) || 0;
    if (qRaw <= 0) return;
    
    const baseQtyUsed = calculateConversion(qRaw, s.unit, p.baseUnit);
    if (baseQtyUsed > Number(p.stockQty)) {
        setStatus('❌ Insufficient Stock');
        setTimeout(() => setStatus(''), 3000);
        return;
    }

    const totalPrice = qRaw * Number(p.basePricePerUnit);

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: p.id, orderedQty: qRaw, orderedUnit: s.unit, baseQtyUsed, priceInINR: totalPrice })
    });
    if (res.ok) {
      setStatus(`✅ Quotation Submitted`);
      setOrderForm({ ...orderForm, [p.id]: { qty: '0', unit: p.baseUnit } });
      refresh();
    } else {
      const err = await res.json();
      setStatus(`❌ ${err.error}`);
    }
    setTimeout(() => setStatus(''), 3000);
  };

  const filtered = inventory.filter((i: any) => i.name.toLowerCase().includes(search.toLowerCase()) || i.sku.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h2>Marketplace</h2>
        <input placeholder="🔍 Search Chemicals..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...style.input, width: '400px' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
        {filtered.map((p: any) => {
          const s = orderForm[p.id] || { qty: '0', unit: p.baseUnit };
          const qVal = parseFloat(s.qty) || 0;
          const overkill = calculateConversion(qVal, s.unit, p.baseUnit) > Number(p.stockQty);
          return (
            <div key={p.id} style={style.card}>
              <h4>{p.name}</h4>
              <p style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Available: {Number(p.stockQty).toFixed(2)} {p.baseUnit} | ₹{Number(p.basePricePerUnit).toFixed(2)}</p>
              <div style={{ display: 'flex', gap: '5px', marginTop: '1rem' }}>
                <input type="number" step="any" value={s.qty} onChange={e => setOrderForm({...orderForm, [p.id]: { ...s, qty: e.target.value }})} style={style.input} placeholder="Qty" />
                <select value={s.unit} onChange={e => setOrderForm({...orderForm, [p.id]: { ...s, unit: e.target.value }})} style={{ ...style.input, width: '80px' }}>
                   <option value="g">g</option><option value="kg">kg</option><option value="ml">ml</option><option value="L">L</option><option value="unit">unit</option>
                </select>
              </div>
              {overkill && <p style={{ color: '#dc2626', fontSize: '0.6rem', fontWeight: 800 }}>INSUFFICIENT STOCK</p>}
              <button disabled={overkill || qVal <= 0} onClick={() => handleQuotation(p)} style={{ ...style.btn('#2563eb', overkill || qVal <= 0), width: '100%', marginTop: '1rem' }}>Submit Quotation</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}