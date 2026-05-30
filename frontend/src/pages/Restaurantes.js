import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, Clock, Zap, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const API = 'http://localhost:8000/restaurantes';
const COLORS = { primary: '#3b2416' };

const CATEGORIAS = ['Todos', 'Hambúrgueres', 'Japonesa', 'Pizza', 'Saudável', 'Mexicana', 'Frango', 'Italiana', 'Brasileira'];

const Restaurantes = () => {
  const navigate = useNavigate();
  const [restaurantes, setRestaurantes] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [busca,        setBusca]        = useState('');
  const [categoria,    setCategoria]    = useState('Todos');
  const [ordenar,      setOrdenar]      = useState('nome');

  useEffect(() => {
    fetch(`${API}/`)
      .then(r => r.json())
      .then(data => setRestaurantes(Array.isArray(data) ? data : []))
      .catch(() => setRestaurantes([]))
      .finally(() => setLoading(false));
  }, []);

  const filtrados = restaurantes
    .filter(r =>
      (categoria === 'Todos' || r.categoria === categoria) &&
      (r.nome.toLowerCase().includes(busca.toLowerCase()) ||
       (r.categoria || '').toLowerCase().includes(busca.toLowerCase()))
    )
    .sort((a, b) => {
      if (ordenar === 'nome') return a.nome.localeCompare(b.nome);
      if (ordenar === 'avaliacao') return (b.avaliacao || 0) - (a.avaliacao || 0);
      return 0;
    });

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800;9..40,900&display=swap'); *{box-sizing:border-box;} body{margin:0;}`}</style>
      <Navbar />

      {/* HERO */}
      <div style={{ background: `linear-gradient(135deg, #2a1a0e, ${COLORS.primary})`, padding: '48px 8% 60px' }}>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ color: '#fff', fontWeight: 900, fontSize: 'clamp(1.8rem,4vw,2.8rem)', marginBottom: 8 }}>
          Restaurantes
        </motion.h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 28, fontSize: '1rem' }}>
          {filtrados.length} restaurantes disponíveis para você
        </p>

        {/* Busca */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: '14px', padding: '0 20px', maxWidth: 560, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
          <Search size={18} color='#aaa' />
          <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar restaurante ou culinária..."
            style={{ border: 'none', outline: 'none', flex: 1, padding: '16px 0', fontSize: '0.97rem', background: 'transparent', fontFamily: 'inherit' }} />
          {busca && <button onClick={() => setBusca('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 0 }}><X size={16} /></button>}
        </div>
      </div>

      <div style={{ padding: '0 8%', maxWidth: 1300, margin: '0 auto' }}>

        {/* FILTROS DE CATEGORIA */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '24px 0 8px', scrollbarWidth: 'none' }}>
          {CATEGORIAS.map(cat => (
            <button key={cat} onClick={() => setCategoria(cat)}
              style={{ padding: '8px 18px', borderRadius: '20px', border: `1.5px solid ${categoria === cat ? COLORS.primary : '#ddd'}`, background: categoria === cat ? COLORS.primary : '#fff', color: categoria === cat ? '#fff' : '#555', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .2s', fontFamily: 'inherit' }}>
              {cat}
            </button>
          ))}
        </div>

        {/* ORDENAR */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0 24px' }}>
          <span style={{ fontSize: '0.88rem', color: '#888' }}>
            {loading ? 'Carregando...' : `${filtrados.length} resultado${filtrados.length !== 1 ? 's' : ''}`}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SlidersHorizontal size={15} color='#888' />
            <select value={ordenar} onChange={e => setOrdenar(e.target.value)}
              style={{ border: '1.5px solid #e8e4e0', borderRadius: '8px', padding: '6px 12px', fontSize: '0.85rem', fontFamily: 'inherit', cursor: 'pointer', outline: 'none', background: '#fff' }}>
              <option value="nome">Nome A-Z</option>
              <option value="avaliacao">Melhor avaliados</option>
            </select>
          </div>
        </div>

        {/* GRID */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 20, paddingBottom: 60 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ background: '#fff', borderRadius: '16px', height: 280, border: '1px solid #ede9e4', animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#aaa' }}>
            <Search size={40} style={{ marginBottom: 16, opacity: .4 }} />
            <h3 style={{ fontWeight: 700, color: '#1a1a1a', marginBottom: 8 }}>Nenhum restaurante encontrado</h3>
            <p style={{ fontSize: '0.9rem' }}>Tente buscar por outro nome ou categoria</p>
            <button onClick={() => { setBusca(''); setCategoria('Todos'); }}
              style={{ marginTop: 20, background: COLORS.primary, color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              Limpar filtros
            </button>
          </div>
        ) : (
          <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 20, paddingBottom: 60 }}>
            <AnimatePresence>
              {filtrados.map((r, i) => (
                <motion.div key={r.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  transition={{ delay: i * .05 }} whileHover={{ y: -4 }}
                  onClick={() => navigate(`/restaurante/${r.id}`)}
                  style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #ede9e4', cursor: 'pointer', boxShadow: '0 2px 8px rgba(59,36,22,0.06)', transition: 'box-shadow .2s' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(59,36,22,0.12)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(59,36,22,0.06)'}
                >
                  {/* Imagem */}
                  <div style={{ height: 160, background: '#f5f0ed', overflow: 'hidden', position: 'relative' }}>
                    {r.imagem_url ? (
                      <img src={r.imagem_url} alt={r.nome}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .4s' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                        onError={e => e.target.style.display = 'none'} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🍽️</div>
                    )}
                    {r.categoria && (
                      <span style={{ position: 'absolute', top: 10, left: 10, background: '#fff', color: COLORS.primary, fontSize: '0.68rem', fontWeight: 800, padding: '4px 10px', borderRadius: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                        {r.categoria}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <h3 style={{ fontWeight: 800, fontSize: '1rem', color: '#1a1a1a', margin: 0 }}>{r.nome}</h3>
                      {r.avaliacao && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
                          <Star size={13} fill='#f59e0b' color='#f59e0b' />
                          <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{r.avaliacao}</span>
                        </div>
                      )}
                    </div>
                    {r.descricao && <p style={{ fontSize: '0.82rem', color: '#888', marginBottom: 12, lineHeight: 1.5 }}>{r.descricao.slice(0, 70)}{r.descricao.length > 70 ? '...' : ''}</p>}
                    <div style={{ display: 'flex', gap: 14, fontSize: '0.78rem', color: '#666' }}>
                      {r.tempo_entrega && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={12} color={COLORS.primary} /> {r.tempo_entrega}
                        </span>
                      )}
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Zap size={12} color='#16a34a' />
                        <span style={{ color: '#16a34a', fontWeight: 700 }}>Frete grátis</span>
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Restaurantes;