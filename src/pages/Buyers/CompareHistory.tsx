// src/pages/history/CompareHistory.tsx

import { useProductStore } from '../../store/productStore';

const CompareHistory = () => {
  const { sessions, products } = useProductStore();
  const completed = sessions.filter(s => s.status === 'completed');

  return (
    <div className="history-page">
      <h2>Comparison History</h2>
      <table>
        <thead>
          <tr>
            <th>Buyer</th>
            <th>Group</th>
            <th>Winner</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {completed.map(s => {
            const winner = products.find(p => p.id === s.winnerId);
            return (
              <tr key={s.id}>
                <td>{s.buyerName}</td>
                <td>{s.groupKey}</td>
                <td>{winner?.sellerName || 'N/A'}</td>
                <td>{new Date(s.timestamp).toLocaleDateString()}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
export default CompareHistory;