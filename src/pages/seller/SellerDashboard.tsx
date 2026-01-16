// src/pages/seller/SellerDashboard.tsx
import { useState, useEffect, useMemo } from 'react';
import { useProductStore, selectGroups } from '../../store/productStore';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import './SellerDashboard.css';

const SellerDashboard = () => {
  const { products, notifications } = useProductStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'notifications'>('products');

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Compute groups and rankings using the selector
  const groups = useMemo(() => selectGroups(products), [products]);

  if (!user) return <p>Please login to view dashboard</p>;

  const myProducts = products.filter((p) => p.sellerName === user.userName);
  const myNotifications = notifications.filter((n) => n.includes(user.userName) || n.includes("New product"));

  const totalStock = myProducts.reduce((sum, p) => sum + p.stock, 0);
  const avgPrice = myProducts.length > 0 
    ? myProducts.reduce((sum, p) => sum + p.price, 0) / myProducts.length 
    : 0;
  
  const top2Count = myProducts.filter(p => {
    const group = groups.find((g) => g.productIds.includes(p.id));
    return group?.topProducts.some((tp) => tp.id === p.id);
  }).length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className={`seller-dashboard-container ${isLoaded ? 'loaded' : ''}`}>
      {/* Background shapes and Header remain the same as your previous code */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="welcome-section">
            <h1 className="dashboard-title">Seller Dashboard</h1>
            <p className="welcome-text">Welcome back, <span className="user-name">{user.userName}</span></p>
          </div>
          <div className="header-actions">
             <button className="secondary-btn" onClick={() => navigate('/add-product')}>Add Product</button>
             <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Total Products</p>
          <p className="stat-value">{myProducts.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Top-2 Featured</p>
          <p className="stat-value">{top2Count}/{myProducts.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button className={`tab ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>My Listings</button>
        <button className={`tab ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>Notifications</button>
      </div>

      {/* Content */}
      <div className="tab-content">
        {activeTab === 'products' && (
          <div className="products-grid">
            {myProducts.map((p, index) => {
              const group = groups.find((g) => g.productIds.includes(p.id));
              const inTop2 = group?.topProducts.some((tp) => tp.id === p.id);
              const rank = inTop2 ? group?.topProducts.findIndex((tp) => tp.id === p.id)! + 1 : null;

              return (
                <div key={p.id} className={`product-card ${inTop2 ? 'featured' : ''}`}>
                  {inTop2 && <div className="top2-badge">Rank #{rank}</div>}
                  <h3>{p.brand} - {p.name}</h3>
                  <div className="product-details">
                    <p>Price: ${p.price}</p>
                    <p>Stock: {p.stock}</p>
                    <p>Group: {group?.name || 'Ungrouped'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {activeTab === 'notifications' && (
          <div className="notifications-list">
            {myNotifications.map((n, i) => (
              <div key={i} className="notification-item">{n}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerDashboard;