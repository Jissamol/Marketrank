import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import EntryPage from './pages/Entry/EntryPage';
import { useAuthStore } from './store/authStore';
import './App.css';
import StorePage from './pages/store/StorePage';
import AddProductPage from './pages/seller/AddProductPage';
import SellerDashboard from './pages/seller/SellerDashboard';
import BuyerStore from './pages/Buyers/BuyerStore';
import ComparePage from './pages/Buyers/ComparePage';
import CompareHistory from './pages/Buyers/CompareHistory';
import GroupListing from './pages/Buyers/GroupListing';


const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EntryPage />} />
        <Route
          path="/store"
          element={
            <ProtectedRoute>
              <StorePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route
          path="/add-product"
          element={
            <ProtectedRoute>
              <AddProductPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller-dashboard"
          element={
            <ProtectedRoute>
              <SellerDashboard />
            </ProtectedRoute>
          } />
        <Route 
            path="/buyer" 
            element={
              <ProtectedRoute>
                <BuyerStore />
              </ProtectedRoute>
            } 
          />
        <Route path = "/groups" element={ <GroupListing />} />
        <Route path = "/history" element={ <CompareHistory />} />
        <Route path="/compare/:sessionId" element={ <ComparePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;