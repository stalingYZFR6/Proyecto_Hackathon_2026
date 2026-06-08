import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import GuestRoute from '../components/GuestRoute';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Registro from '../pages/Registro';
import Productos from '../pages/Productos';
import DetalleProducto from '../pages/DetalleProducto';
import PublicarProducto from '../pages/PublicarProducto';
import Perfil from '../pages/Perfil';
import Chat from '../pages/Chat';
import Solicitudes from '../pages/Solicitudes';
import Notificaciones from '../pages/Notificaciones';
import DashboardAdmin from '../pages/DashboardAdmin';
import PuntoEncuentro from '../pages/PuntoEncuentro';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="productos" element={<Productos />} />
          <Route path="productos/:id" element={<DetalleProducto />} />

          <Route
            path="login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="registro"
            element={
              <GuestRoute>
                <Registro />
              </GuestRoute>
            }
          />

          <Route
            path="publicar"
            element={
              <ProtectedRoute>
                <PublicarProducto />
              </ProtectedRoute>
            }
          />
          <Route
            path="perfil"
            element={
              <ProtectedRoute>
                <Perfil />
              </ProtectedRoute>
            }
          />
          <Route
            path="chat"
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            }
          />
          <Route
            path="solicitudes"
            element={
              <ProtectedRoute>
                <Solicitudes />
              </ProtectedRoute>
            }
          />
          <Route
            path="notificaciones"
            element={
              <ProtectedRoute>
                <Notificaciones />
              </ProtectedRoute>
            }
          />

          <Route
            path="punto-encuentro/:id"
            element={
              <ProtectedRoute>
                <PuntoEncuentro />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin"
            element={
              <ProtectedRoute adminOnly>
                <DashboardAdmin />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
