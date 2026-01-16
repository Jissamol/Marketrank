import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProductStore } from '../../store/productStore';
import './ComparePage.css';

const ComparePage = () => {
  const { sessionId } = useParams(); // Get the ID from the URL
  const navigate = useNavigate();
  const { sessions, products, submitRating } = useProductStore();
  
  // Find the active session data
  const session = sessions.find(s => s.id === sessionId);
  const [ratings, setRatings] = useState<Record<string, number>>({});

  if (!session) {
    return (
      <div className="error-container">
        <h2>Session Not Found</h2>
        <button onClick={() => navigate('/groups')}>Return to Groups</button>
      </div>
    );
  }

  // Get the two products locked for this specific session
  const itemsToCompare = products.filter(p => session.lockedProductIds.includes(p.id));

  const handleFinish = () => {
    if (Object.keys(ratings).length < itemsToCompare.length) {
      alert("Please provide a rating for both products before finishing.");
      return;
    }
    // Update store: saves history, unlocks group, updates ranking
    submitRating(session.id, ratings);
    navigate('/history');
  };

  return (
    <div className="compare-page">
      <header>
        <h1>Comparing: {session.groupKey}</h1>
        <p>Buyer: {session.buyerName}</p>
      </header>

      <div className="comparison-grid">
        {itemsToCompare.map((product) => (
          <div key={product.id} className="compare-card">
            <div className="product-details">
              <h3>{product.brand} {product.name}</h3>
              <p className="price">${product.price}</p>
              <p className="shipping">{product.shippingDays} day shipping</p>
            </div>

            <div className="rating-section">
              <label>Rate your preference (1-5):</label>
              <div className="star-input">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    className={ratings[product.id] === star ? 'selected' : ''}
                    onClick={() => setRatings({ ...ratings, [product.id]: star })}
                  >
                    {star} ★
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="actions">
        <button className="finish-btn" onClick={handleFinish}>
          End Comparison & Submit
        </button>
      </div>
    </div>
  );
};

export default ComparePage;