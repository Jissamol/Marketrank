// src/pages/buyer/GroupListing.tsx

import { useNavigate } from 'react-router-dom';
import { useProductStore, selectGroups } from '../../store/productStore';
import { useAuthStore } from '../../store/authStore';
import './GroupListing.css';

const GroupListing = () => {
  const { products, activeLocks, startComparison } = useProductStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const groups = selectGroups(products);

  const handleStartCompare = (groupName: string, productIds: string[]) => {
    if (!user) return;
    const sessionId = startComparison(groupName, user.userName, productIds);
    navigate(`/compare/${sessionId}`);
  };

  return (
    <div className="group-listing-page">
      <div className="page-nav">
        <button onClick={() => navigate('/buyer')}>← Back to Store</button>
        <h2>Group Rankings (Top 2)</h2>
      </div>

      <div className="groups-grid">
        {groups.map(group => {
          const lockedBy = activeLocks[group.name];
          const isLockedByOther = lockedBy && lockedBy !== user?.userName;

          return (
            <div key={group.name} className={`group-row ${isLockedByOther ? 'locked' : ''}`}>
              <div className="group-info">
                <h3>{group.name}</h3>
                <div className="top-two-display">
                  {group.topProducts.map((p, i) => (
                    <div key={p.id} className="mini-rank">
                      <span className="badge">#{i+1}</span>
                      <span>{p.sellerName} (${p.price})</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="group-actions">
                {isLockedByOther ? (
                  <div className="lock-status">
                    <p className="lock-msg">
                      This group is under comparison by <b>{lockedBy}</b>. Please wait.
                    </p>
                    <button disabled>Locked</button>
                  </div>
                ) : (
                  <button 
                    disabled={group.topProducts.length < 2}
                    onClick={() => handleStartCompare(group.name, group.topProducts.map(p => p.id))}
                  >
                    {group.topProducts.length < 2 ? 'Need 2 Sellers' : 'Compare Top 2'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GroupListing;