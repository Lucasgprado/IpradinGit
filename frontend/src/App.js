import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Home                 from './pages/Home';
import Login                from './pages/Login';
import Register             from './pages/Register';
import PageTransition       from './components/PageTransition';
import AdminUsuarios        from './pages/AdminUsuarios';
import AcompanhamentoPedido from './pages/AcompanhamentoPedido';
import AdminRestaurantes    from './pages/AdminRestaurantes';
import AdminRefeicoes       from './pages/AdminRefeicoes';
import Restaurantes         from './pages/Restaurantes';
import PaginaRestaurante    from './pages/PaginaRestaurante';
import VerificacaoCodigo    from './pages/VerificacaoCodigo';
import NotaFiscal           from './pages/NotaFiscal';

const GOOGLE_CLIENT_ID = '736005355246-4egpvop3rp2ggbet9u19aq4m9bav5kbn.apps.googleusercontent.com';

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"                        element={<PageTransition><Home /></PageTransition>} />
        <Route path="/login"                   element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register"                element={<PageTransition><Register /></PageTransition>} />
        <Route path="/verificar-codigo"        element={<PageTransition><VerificacaoCodigo /></PageTransition>} />
        <Route path="/admin/usuarios"          element={<PageTransition><AdminUsuarios /></PageTransition>} />
        <Route path="/pedido/:pedidoId"        element={<PageTransition><AcompanhamentoPedido /></PageTransition>} />
        <Route path="/nota-fiscal/:pedidoId"   element={<PageTransition><NotaFiscal /></PageTransition>} />
        <Route path="/admin/restaurantes"      element={<PageTransition><AdminRestaurantes /></PageTransition>} />
        <Route path="/admin/refeicoes"         element={<PageTransition><AdminRefeicoes /></PageTransition>} />
        <Route path="/restaurantes"            element={<PageTransition><Restaurantes /></PageTransition>} />
        <Route path="/restaurante/:id"         element={<PageTransition><PaginaRestaurante /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <CartProvider>
          <Router>
            <AnimatedRoutes />
          </Router>
        </CartProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;