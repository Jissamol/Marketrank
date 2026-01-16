import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProductStore, getGroupKey, calculateScore } from '../../store/productStore';
import { useAuthStore } from '../../store/authStore';
import './BuyerStore.css';

const BuyerStore = () => {
  const { products } = useProductStore();
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [maxShipping, setMaxShipping] = useState<number>(30);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('score');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const brands = useMemo(() => ['All', ...new Set(products.map(p => p.brand))], [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        const matchesSearch = 
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
          p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sellerName.toLowerCase().includes(searchTerm.toLowerCase()); //
        const matchesBrand = selectedBrand === 'All' || p.brand === selectedBrand;
        const matchesShipping = p.shippingDays <= maxShipping; //
        const matchesStock = inStockOnly ? p.stock > 0 : true; //
        return matchesSearch && matchesBrand && matchesShipping && matchesStock;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price; //
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'shipping') return a.shippingDays - b.shippingDays; //
        return calculateScore(b) - calculateScore(a); // Best Ranked
      });
  }, [products, searchTerm, selectedBrand, maxShipping, inStockOnly, sortBy]);

  return (
    <div className="buyer-store-container">
      {/* Animated Navigation Bar */}
      <nav className="main-nav-bar">
        <div className="nav-logo">
          <span className="logo-icon">🛍️</span>
          <h1>Marketplace Store</h1>
        </div>
        
        <div className="nav-actions">
          <button className="nav-btn-link" onClick={() => navigate('/groups')}>
            <span className="btn-icon">🔥</span> View Top-2 Groups
          </button>
          <button className="nav-btn-link" onClick={() => navigate('/history')}>
            <span className="btn-icon">📜</span> Compare History
          </button>
          <div className="nav-divider"></div>
          <button className="nav-btn-logout" onClick={handleLogout}>
            <span className="btn-icon">🚪</span> Logout
          </button>
        </div>
      </nav>

      <header className="store-header">
        <div className="filters-glass-container">
          <div className="filters-bar">
            <input 
              type="text" 
              placeholder="Search brand, product, or seller..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            
            <select value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)}>
              {brands.map(b => <option key={b} value={b}>{b}</option>)}
            </select>

            <div className="filter-group slider-group">
              <label>Max Ship: <span>{maxShipping}d</span></label>
              <input 
                type="range" min="1" max="30" 
                value={maxShipping} 
                onChange={(e) => setMaxShipping(Number(e.target.value))} 
              />
            </div>

            <label className="checkbox-container">
              <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
              <span className="checkmark"></span>
              In Stock Only
            </label>

            <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="score">Best Ranked</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="shipping">Fastest Shipping</option>
            </select>
          </div>
        </div>
      </header>

      <div className="products-grid">
        {filteredProducts.map((p, index) => (
          <div 
            key={p.id} 
            className="product-card" 
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <span className="group-tag">{getGroupKey(p.brand, p.name)}</span>
            <h3>{p.brand} {p.name}</h3>
            <p className="seller">Seller: {p.sellerName}</p>
            <div className="stats">
              <span className="price">${p.price}</span>
              <span className="shipping">🚚 {p.shippingDays}d delivery</span>
              <span className={`stock ${p.stock < 5 ? 'low' : ''}`}>
                 {p.stock < 5 ? '⚠️ Low Stock: ' : 'Qty: '}{p.stock}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BuyerStore;