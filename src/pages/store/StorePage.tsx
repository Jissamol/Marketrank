import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import './StorePage.css';
import { useProductStore } from '../../store/productStore';
const StorePage = () => {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const { products, groups } = useProductStore(); // for listing & top-2 groups

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAddProduct = () => {
    navigate('/add-product'); // Seller flow
  };

  const handleViewGroups = () => {
    navigate('/groups'); // Buyer flow
  };

  const handleCompareHistory = () => {
    navigate('/compare-history'); // Buyer sees previous compares
  };

  return (
    <div className="store-container">
      <header className="store-header">
        <h1>MarketRank Store</h1>
        
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="store-main">
        <section className="actions-panel">
          <button onClick={handleAddProduct}>Add Product</button>
          <button onClick={handleViewGroups}>View Top-2 Groups</button>
          <button onClick={handleCompareHistory}>Compare History</button>
        </section>

        <section className="product-list">
          <h2>Available Products</h2>
          {products.length > 0 ? (
            <ul>
              {products.map((p) => (
                <li key={p.id}>
                  <strong>{p.brand}</strong> | {p.name} — Rating: {p.avgRating || 0}
                </li>
              ))}
            </ul>
          ) : (
            <p>No products yet. Be the first to add one!</p>
          )}
        </section>

        <section className="top-groups">
          <h2>Top-2 Groups</h2>
          {groups.length > 0 ? (
            <ul>
              {groups.map((g) => (
                <li key={g.id}>
                  {g.brand} | {g.name} — Top Products: {g.topProducts.map((p) => p.name).join(', ')}
                </li>
              ))}
            </ul>
          ) : (
            <p>No groups created yet.</p>
          )}
        </section>
      </main>
    </div>
  );
};

export default StorePage;
