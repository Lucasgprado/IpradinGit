import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, Search, ChevronDown,
  Tag, Heart, Settings, LogOut, Ticket,
  UtensilsCrossed, ShoppingBag, Pill, Star,
  X, Menu, ShieldCheck
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const COLORS = {
  primary: '#3b2416',
  hover:   '#5a3d2b',
};

const NAV_LINKS = [
  { label: 'Restaurantes', path: '/restaurantes', Icon: UtensilsCrossed },
  { label: 'Mercados',     path: '/mercados',     Icon: ShoppingBag },
  { label: 'Farmácias',    path: '/farmacias',    Icon: Pill },
  { label: 'Ofertas',      path: '/ofertas',      Icon: Star },
];

const USER_MENU_ITEMS = [
  { label: 'Meus Pedidos',  Icon: UtensilsCrossed, path: '/meus-pedidos' },
  { label: 'Favoritos',     Icon: Heart,           path: '/favoritos' },
  { label: 'Cupons',        Icon: Ticket,          path: '/cupons' },
  { label: 'Descontos',     Icon: Tag,             path: '/descontos' },
  { label: 'Configurações', Icon: Settings,        path: '/configuracoes' },
];

const getIniciais = (nome) => {
  if (!nome) return '?';
  const partes = nome.trim().split(' ');
  if (partes.length === 1) return partes[0][0].toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
};

const Navbar = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { usuario, logout, primeiroNome } = useAuth();
  const { totalItens } = useCart();

  const [menuAberto,   setMenuAberto]   = useState(false);
  const [mobileAberto, setMobileAberto] = useState(false);
  const [scrolled,     setScrolled]     = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuAberto(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setMobileAberto(false); }, [location.pathname]);

  const handleLogout = () => { logout(); setMenuAberto(false); navigate('/'); };
  const isActive = (path) => location.pathname.startsWith(path) && path !== '/';

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        backgroundColor: '#fff',
        boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.1)' : '0 1px 0 #f0ece8',
        transition: 'box-shadow .3s',
        fontFamily: "'DM Sans', sans-serif",
      }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>

          {/* LOGO */}
          <motion.img src="/images/logo.png" alt="IPradin" onClick={() => navigate('/')}
            whileHover={{ scale: 1.02 }}
            style={{ height: '60px', cursor: 'pointer', objectFit: 'contain', flexShrink: 0 }}
            onError={e => { e.target.style.display = 'none'; }}
          />

          {/* LINKS CENTRAIS */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, justifyContent: 'center' }} className="nav-links-desktop">
            {NAV_LINKS.map(({ label, path, Icon }) => (
              <button key={path} onClick={() => navigate(path)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', padding: '8px 14px', borderRadius: '10px', color: isActive(path) ? COLORS.primary : '#666', fontWeight: isActive(path) ? 700 : 500, fontSize: '0.88rem', backgroundColor: isActive(path) ? '#f5f0ed' : 'transparent', transition: 'all .2s', fontFamily: "'DM Sans', sans-serif" }}
                onMouseEnter={e => { if (!isActive(path)) e.currentTarget.style.backgroundColor = '#faf8f6'; }}
                onMouseLeave={e => { if (!isActive(path)) e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Icon size={15} />{label}
              </button>
            ))}
          </div>

          {/* LADO DIREITO */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>

            {/* Busca */}
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/restaurantes')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f5f0ed', border: 'none', borderRadius: '10px', padding: '8px 14px', cursor: 'pointer', color: COLORS.primary, fontWeight: 600, fontSize: '0.85rem', fontFamily: "'DM Sans', sans-serif" }}>
              <Search size={16} />
              <span className="search-label">Buscar</span>
            </motion.button>

            {/* Carrinho com badge */}
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/restaurantes')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', padding: '6px' }}>
              <ShoppingCart size={22} color={totalItens > 0 ? COLORS.primary : '#717171'} />
              <AnimatePresence>
                {totalItens > 0 && (
                  <motion.span key="badge" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    style={{ position: 'absolute', top: 0, right: 0, background: COLORS.primary, color: '#fff', borderRadius: '50%', width: 17, height: 17, fontSize: '0.65rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>
                    {totalItens > 9 ? '9+' : totalItens}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* LOGADO */}
            {usuario ? (
              <div ref={menuRef} style={{ position: 'relative' }}>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => setMenuAberto(v => !v)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, background: menuAberto ? '#f5f0ed' : 'transparent', border: `1.5px solid ${menuAberto ? COLORS.primary : '#e8e4e0'}`, borderRadius: '12px', padding: '6px 12px 6px 6px', cursor: 'pointer', transition: 'all .2s', fontFamily: "'DM Sans', sans-serif" }}>
                  <div style={{ width: 34, height: 34, borderRadius: '10px', background: `linear-gradient(135deg, ${COLORS.primary}, #7a3f28)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f5c08a', fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.05em', flexShrink: 0 }}>
                    {getIniciais(usuario.nome)}
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem', color: COLORS.primary }}>{primeiroNome}</span>
                  {usuario.is_admin && (
                    <span style={{ background: '#f5c08a', color: COLORS.primary, fontSize: '0.6rem', fontWeight: 800, padding: '2px 6px', borderRadius: '20px', letterSpacing: '0.04em' }}>
                      ADMIN
                    </span>
                  )}
                  <motion.div animate={{ rotate: menuAberto ? 180 : 0 }} transition={{ duration: .2 }}>
                    <ChevronDown size={15} color={COLORS.primary} />
                  </motion.div>
                </motion.button>

                {/* DROPDOWN */}
                <AnimatePresence>
                  {menuAberto && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: .97 }}
                      transition={{ duration: .18 }}
                      style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, background: '#fff', borderRadius: '16px', minWidth: '230px', boxShadow: '0 12px 40px rgba(59,36,22,0.14)', border: '1px solid #ede9e4', overflow: 'hidden', zIndex: 200 }}>

                      {/* Header do menu */}
                      <div style={{ padding: '16px', borderBottom: '1px solid #f0ece8', background: '#faf8f6' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 42, height: 42, borderRadius: '12px', background: `linear-gradient(135deg, ${COLORS.primary}, #7a3f28)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f5c08a', fontWeight: 800, fontSize: '0.95rem' }}>
                            {getIniciais(usuario.nome)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1a1a1a' }}>{primeiroNome}</div>
                            <div style={{ fontSize: '0.75rem', color: '#999' }}>{usuario.email}</div>
                            {usuario.is_admin && (
                              <div style={{ fontSize: '0.68rem', color: COLORS.primary, fontWeight: 700, marginTop: 2 }}>Administrador</div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Botão Painel Admin — só aparece para admin */}
                      {usuario.is_admin && (
                        <div style={{ padding: '8px 8px 0' }}>
                          <button onClick={() => { navigate('/admin/restaurantes'); setMenuAberto(false); }}
                            style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: '#f5f0ed', border: 'none', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', color: COLORS.primary, fontWeight: 700, fontSize: '0.88rem', textAlign: 'left', fontFamily: "'DM Sans', sans-serif" }}
                            onMouseEnter={e => e.currentTarget.style.background = '#ede5db'}
                            onMouseLeave={e => e.currentTarget.style.background = '#f5f0ed'}
                          >
                            <div style={{ width: 32, height: 32, borderRadius: '8px', background: COLORS.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <ShieldCheck size={16} color='#f5c08a' />
                            </div>
                            Painel Administrativo
                          </button>
                        </div>
                      )}

                      {/* Itens normais */}
                      <div style={{ padding: '8px' }}>
                        {USER_MENU_ITEMS.map(({ label, Icon, path }) => (
                          <button key={path} onClick={() => { navigate(path); setMenuAberto(false); }}
                            style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: 'none', border: 'none', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', color: '#3e3e3e', fontWeight: 500, fontSize: '0.88rem', textAlign: 'left', transition: 'background .15s', fontFamily: "'DM Sans', sans-serif" }}
                            onMouseEnter={e => e.currentTarget.style.background = '#f5f0ed'}
                            onMouseLeave={e => e.currentTarget.style.background = 'none'}
                          >
                            <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#f5f0ed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <Icon size={16} color={COLORS.primary} />
                            </div>
                            {label}
                          </button>
                        ))}
                      </div>

                      {/* Sair */}
                      <div style={{ padding: '8px', borderTop: '1px solid #f0ece8' }}>
                        <button onClick={handleLogout}
                          style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: 'none', border: 'none', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', color: '#dc2626', fontWeight: 600, fontSize: '0.88rem', textAlign: 'left', transition: 'background .15s', fontFamily: "'DM Sans', sans-serif" }}
                          onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                          <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <LogOut size={16} color='#dc2626' />
                          </div>
                          Sair da conta
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => navigate('/register')}
                  style={{ background: 'transparent', border: 'none', color: COLORS.primary, fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem', padding: '8px 12px', borderRadius: '8px', fontFamily: "'DM Sans', sans-serif", transition: 'background .2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f5f0ed'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  Criar conta
                </button>
                <motion.button whileHover={{ backgroundColor: COLORS.hover }} whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/login')}
                  style={{ background: COLORS.primary, color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem', fontFamily: "'DM Sans', sans-serif" }}>
                  Entrar
                </motion.button>
              </div>
            )}

            {/* MOBILE */}
            <button onClick={() => setMobileAberto(v => !v)} className="mobile-menu-btn"
              style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}>
              {mobileAberto ? <X size={22} color={COLORS.primary} /> : <Menu size={22} color={COLORS.primary} />}
            </button>
          </div>
        </div>

        {/* MENU MOBILE */}
        <AnimatePresence>
          {mobileAberto && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              style={{ borderTop: '1px solid #f0ece8', background: '#fff', overflow: 'hidden' }}>
              <div style={{ padding: '12px 24px 20px' }}>
                {NAV_LINKS.map(({ label, path, Icon }) => (
                  <button key={path} onClick={() => navigate(path)}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: isActive(path) ? '#f5f0ed' : 'none', border: 'none', padding: '12px', borderRadius: '10px', cursor: 'pointer', color: isActive(path) ? COLORS.primary : '#3e3e3e', fontWeight: isActive(path) ? 700 : 500, fontSize: '0.95rem', fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>
                    <Icon size={18} color={isActive(path) ? COLORS.primary : '#999'} />{label}
                  </button>
                ))}

                {usuario?.is_admin && (
                  <button onClick={() => navigate('/admin/restaurantes')}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: '#f5f0ed', border: 'none', padding: '12px', borderRadius: '10px', cursor: 'pointer', color: COLORS.primary, fontWeight: 700, fontSize: '0.95rem', fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>
                    <ShieldCheck size={18} color={COLORS.primary} /> Painel Administrativo
                  </button>
                )}

                <div style={{ borderTop: '1px solid #f0ece8', marginTop: 8, paddingTop: 12 }}>
                  {!usuario ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <button onClick={() => navigate('/register')} style={{ padding: '12px', border: `1.5px solid ${COLORS.primary}`, borderRadius: '10px', background: 'transparent', color: COLORS.primary, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Criar conta</button>
                      <button onClick={() => navigate('/login')} style={{ padding: '12px', border: 'none', borderRadius: '10px', background: COLORS.primary, color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Entrar</button>
                    </div>
                  ) : (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', marginBottom: 8 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '10px', background: `linear-gradient(135deg, ${COLORS.primary}, #7a3f28)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f5c08a', fontWeight: 800, fontSize: '0.85rem' }}>
                          {getIniciais(usuario.nome)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{primeiroNome}</div>
                          <div style={{ fontSize: '0.75rem', color: '#999' }}>{usuario.email}</div>
                        </div>
                      </div>
                      {USER_MENU_ITEMS.map(({ label, Icon, path }) => (
                        <button key={path} onClick={() => navigate(path)}
                          style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: 'none', border: 'none', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', color: '#3e3e3e', fontWeight: 500, fontSize: '0.88rem', fontFamily: "'DM Sans', sans-serif" }}>
                          <Icon size={16} color={COLORS.primary} />{label}
                        </button>
                      ))}
                      <button onClick={handleLogout}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: 'none', border: 'none', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', color: '#dc2626', fontWeight: 600, fontSize: '0.88rem', fontFamily: "'DM Sans', sans-serif", marginTop: 4 }}>
                        <LogOut size={16} /> Sair da conta
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <style>{`
          @media (max-width: 768px) {
            .nav-links-desktop { display: none !important; }
            .search-label { display: none; }
            .mobile-menu-btn { display: flex !important; }
          }
        `}</style>
      </nav>
      <div style={{ height: '68px' }} />
    </>
  );
};

export default Navbar;