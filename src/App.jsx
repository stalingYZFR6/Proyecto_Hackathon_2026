import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import PuntoEncuentro from "./pages/PuntoEncuentro"; 

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
