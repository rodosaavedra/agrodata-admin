import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminLayout from '@/components/layout/AdminLayout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import ComingSoon from '@/pages/ComingSoon';
import NotFound from '@/pages/NotFound';
import ProductsPage from '@/pages/products/ProductsPage';
import PriceRangesPage from '@/pages/price-ranges/PriceRangesPage';
import UsersPage from '@/pages/users/UsersPage';
import ProductRequestsPage from '@/pages/product-requests/ProductRequestsPage';
import ReportsPage from '@/pages/reports/ReportsPage';
import { ADMIN_ONLY, STAFF } from '@/config/roles';
import { NAV_GROUPS } from '@/config/nav';

// Las secciones pendientes usan un marcador; en cada paso se reemplaza por su página real.
const item = (to) => NAV_GROUPS.flatMap((g) => g.items).find((i) => i.to === to);
const soon = (to) => <ComingSoon title={item(to).label} description={item(to).hint} />;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Cualquier usuario del staff (admin o moderador) */}
      <Route element={<ProtectedRoute roles={STAFF} />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="reportes" element={<ReportsPage />} />
          <Route path="anomalias" element={soon('/anomalias')} />
          <Route path="verificaciones" element={soon('/verificaciones')} />
          <Route path="auditoria" element={soon('/auditoria')} />

          {/* Solo administradores */}
          <Route element={<ProtectedRoute roles={ADMIN_ONLY} />}>
            <Route path="productos" element={<ProductsPage />} />
            <Route path="solicitudes-productos" element={<ProductRequestsPage />} />
            <Route path="rangos-precio" element={<PriceRangesPage />} />
            <Route path="rutas" element={soon('/rutas')} />
            <Route path="usuarios" element={<UsersPage />} />
            <Route path="configuracion" element={soon('/configuracion')} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
