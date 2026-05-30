import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Search, ChevronLeft, ChevronRight,
  Star, Clock, Zap, Heart, ShoppingBag,
  Pill, PawPrint, Wine, UtensilsCrossed, Beef,
  TrendingUp, Tag, Award, X,
} from 'lucide-react';

const API_RESTAURANTES = 'http://localhost:8000/restaurantes';
const COLORS = { primary: '#3b2416', accent: '#f5c08a' };

/* ─────────────────────────────────────────────
   BANNERS (mantidos como mock — são promoções)
───────────────────────────────────────────── */
const BANNERS = [
  {
    id: 1,
    title: 'Frete grátis hoje',
    subtitle: 'Em todos os restaurantes parceiros',
    badge: 'Oferta relâmpago',
    gradient: 'linear-gradient(135deg, #3b2416 0%, #7a3f28 100%)',
    accent: '#f5c08a',
    icon: Zap,
  },
  {
    id: 2,
    title: '30% off na primeira compra',
    subtitle: 'Use o cupom: IPRADIN30',
    badge: 'Novo usuário',
    gradient: 'linear-gradient(135deg, #1a3a2a 0%, #2e6b4a 100%)',
    accent: '#7ee8b2',
    icon: Tag,
  },
  {
    id: 3,
    title: 'Mercado em 20 minutos',
    subtitle: 'Produtos frescos até você',
    badge: 'Expresso',
    gradient: 'linear-gradient(135deg, #1a1a2e 0%, #3a3a6e 100%)',
    accent: '#a0a8f8',
    icon: ShoppingBag,
  },
];

const CATEGORIES = [
  { label: 'Restaurantes', Icon: UtensilsCrossed, color: '#3b2416', bg: '#f5f0ed' },
  { label: 'Mercados',     Icon: ShoppingBag,    color: '#1a5c38', bg: '#e8f5ee' },
  { label: 'Bebidas',      Icon: Wine,           color: '#6b2d6b', bg: '#f5eaf5' },
  { label: 'Farmácias',    Icon: Pill,           color: '#1a4a6b', bg: '#e8f0f8' },
  { label: 'Pets',         Icon: PawPrint,       color: '#8b4513', bg: '#fdf0e6' },
  { label: 'Gourmet',      Icon: Beef,           color: '#8b0000', bg: '#fdeaea' },
];

const SEARCH_SUGGESTIONS = [
  'Hambúrguer','Sushi','Pizza','Salada','Açaí','Frango','Tapioca','Esfiha'
];

/* ─────────────────────────────────────────────
   COMPONENTES INTERNOS
───────────────────────────────────────────── */
const CardBadge = ({ text }) => (
  <span style={{
    background: '#fff', color: '#3b2416',
    fontSize: '0.68rem', fontWeight: '800',
    padding: '4px 10px', borderRadius: '20px',
    letterSpacing: '0.03em',
    boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
    display: 'inline-block',
  }}>{text}</span>
);

const Badge = ({ text, color = '#3b2416' }) => (
  <span style={{
    background: color + '18', color,
    fontSize: '0.7rem', fontWeight: '700',
    padding: '3px 10px', borderRadius: '20px',
    letterSpacing: '0.02em',
    border: `1px solid ${color}30`,
  }}>{text}</span>
);

const RestaurantCard = ({ r, onToggleLike, onClick }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4 }}
    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    onClick={onClick}
    style={{
      background: '#fff', borderRadius: '16px', overflow: 'hidden',
      border: '1px solid #ede9e4', cursor: 'pointer',
      boxShadow: '0 2px 8px rgba(59,36,22,0.06)',
    }}
  >
    <div style={{ position: 'relative', height: '160px', overflow: 'hidden' }}>
      {r.image ? (
        <img
          src={r.image} alt={r.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .4s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          onError={e => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div style={{ width: '100%', height: '100%', background: '#f5f0ed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
          🍽️
        </div>
      )}
      {r.tag && (
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <CardBadge text={r.tag} />
        </div>
      )}
      <motion.button
        whileTap={{ scale: 0.8 }}
        onClick={(e) => { e.stopPropagation(); onToggleLike(r.id); }}
        style={{
          position: 'absolute', top: 10, right: 10,
          background: '#fff', border: 'none', borderRadius: '50%',
          width: 32, height: 32, display: 'flex', alignItems: 'center',
          justifyContent: 'center', cursor: 'pointer',
          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
        }}
      >
        <Heart size={16} fill={r.liked ? '#e53e3e' : 'none'} color={r.liked ? '#e53e3e' : '#999'} />
      </motion.button>
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%',
        background: 'linear-gradient(to top, rgba(0,0,0,0.45), transparent)',
      }} />
    </div>

    <div style={{ padding: '14px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: '1rem', color: '#1a1a1a', margin: 0 }}>{r.name}</h3>
        {r.rating && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Star size={13} fill='#f59e0b' color='#f59e0b' />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1a1a1a' }}>{r.rating}</span>
          </div>
        )}
      </div>
      <p style={{ fontSize: '0.82rem', color: '#888', marginBottom: 10 }}>{r.cuisine}</p>
      <div style={{ display: 'flex', gap: 14, fontSize: '0.78rem', color: '#555' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock size={12} color={COLORS.primary} /> {r.time}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Zap size={12} color={r.fee === 'Grátis' ? '#2e7d32' : COLORS.primary} />
          <span style={{ color: r.fee === 'Grátis' ? '#2e7d32' : '#555', fontWeight: r.fee === 'Grátis' ? 700 : 400 }}>
            {r.fee}
          </span>
        </span>
      </div>
    </div>
  </motion.div>
);

/* ─────────────────────────────────────────────
   HOME PRINCIPAL
───────────────────────────────────────────── */
const Home = () => {
  const navigate = useNavigate();

  const [address,       setAddress]      = useState('');
  const [searchQuery,   setSearchQuery]  = useState('');
  const [searchFocused, setSearchFocus]  = useState(false);
  const [bannerIdx,     setBannerIdx]    = useState(0);
  const [activeCategory,setCategory]    = useState(null);
  const [restaurants,   setRestaurants] = useState([]);
  const [loadingRests,  setLoadingRests] = useState(true);
  const [filter,        setFilter]      = useState('todos');
  const [addressFocused,setAddrFocus]   = useState(false);

  const timerRef  = useRef(null);
  const searchRef = useRef(null);

  // ── Busca restaurantes da API ──────────────────
  useEffect(() => {
    setLoadingRests(true);
    fetch(`${API_RESTAURANTES}/`)
      .then(r => r.json())
      .then(data => {
        const formatados = (Array.isArray(data) ? data : []).map(r => ({
          id:     r.id,
          name:   r.nome,
          cuisine:r.categoria || 'Restaurante',
          rating: r.avaliacao  || null,
          time:   r.tempo_entrega || '30–45 min',
          fee:    'Grátis',
          tag:    '',
          image:  r.imagem_url || '',
          liked:  false,
        }));
        setRestaurants(formatados);
      })
      .catch(() => setRestaurants([]))
      .finally(() => setLoadingRests(false));
  }, []);

  // ── Auto-avanço do banner ──────────────────────
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setBannerIdx(i => (i + 1) % BANNERS.length);
    }, 4500);
    return () => clearInterval(timerRef.current);
  }, []);

  const prevBanner = () => { clearInterval(timerRef.current); setBannerIdx(i => (i - 1 + BANNERS.length) % BANNERS.length); };
  const nextBanner = () => { clearInterval(timerRef.current); setBannerIdx(i => (i + 1) % BANNERS.length); };

  const toggleLike = (id) => setRestaurants(rs => rs.map(r => r.id === id ? { ...r, liked: !r.liked } : r));

  const filteredRestaurants = restaurants.filter(r => {
    const matchCat  = !activeCategory || r.cuisine.toLowerCase().includes(activeCategory.toLowerCase());
    const matchFilt = filter === 'frete-gratis'     ? r.fee === 'Grátis'
                    : filter === 'melhor-avaliados'  ? r.rating >= 4.7
                    : true;
    const matchQ    = !searchQuery
                    || r.name.toLowerCase().includes(searchQuery.toLowerCase())
                    || r.cuisine.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchFilt && matchQ;
  });

  const banner = BANNERS[bannerIdx];

  return (
    <div style={{ backgroundColor: '#f7f6f2', color: '#3e3e3e', minHeight: '100vh', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        input, button { font-family: inherit; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #d5cfc8; border-radius: 3px; }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        .skeleton { background: linear-gradient(90deg,#f0ece8 25%,#e8e4e0 50%,#f0ece8 75%); background-size:400px; animation: shimmer 1.4s infinite; }
      `}</style>

      <Navbar />

      {/* ── HERO ── */}
      <section style={{
        background: `linear-gradient(160deg, #2a1a0e 0%, #3b2416 60%, #5c3520 100%)`,
        padding: 'clamp(60px,10vw,100px) 8% clamp(80px,12vw,120px)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position:'absolute', inset:0, pointerEvents:'none', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:'-80px', right:'-80px', width:'500px', height:'500px', borderRadius:'50%', background:'rgba(245,192,138,0.07)' }} />
          <div style={{ position:'absolute', bottom:'-120px', left:'10%', width:'350px', height:'350px', borderRadius:'50%', background:'rgba(245,192,138,0.05)' }} />
        </div>

        <motion.div
          initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ duration:.6, ease:'easeOut' }}
          style={{ maxWidth:'680px', position:'relative', zIndex:1 }}
        >
          <motion.span
            initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:.2 }}
            style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(245,192,138,0.15)', border:'1px solid rgba(245,192,138,0.3)', color:'#f5c08a', fontSize:'0.78rem', fontWeight:700, padding:'5px 14px', borderRadius:'20px', marginBottom:'20px', letterSpacing:'0.05em' }}
          >
            <Zap size={12} /> ENTREGA RÁPIDA EM TODO O BRASIL
          </motion.span>

          <h1 style={{ fontFamily:"'DM Sans', sans-serif", fontSize:'clamp(2.2rem,5vw,3.8rem)', fontWeight:900, color:'#fff', lineHeight:1.1, marginBottom:'16px', letterSpacing:'-1px' }}>
            Tudo que você quer,<br />
            <span style={{ color:'#f5c08a' }}>na porta da sua casa.</span>
          </h1>

          <p style={{ fontSize:'1.05rem', color:'rgba(255,255,255,0.65)', marginBottom:'36px', maxWidth:'480px', lineHeight:1.6 }}>
            Restaurantes, mercados, farmácias e muito mais — entregues com agilidade pelo IPradin.
          </p>

          {/* Barra de endereço */}
          <div style={{
            display:'flex', background:'#fff', borderRadius:'14px',
            boxShadow:'0 20px 60px rgba(0,0,0,0.3)', maxWidth:'580px', overflow:'hidden',
            border: addressFocused ? '2px solid #f5c08a' : '2px solid transparent',
            transition:'border .2s',
          }}>
            <div style={{ display:'flex', alignItems:'center', flex:1, padding:'0 18px', gap:10 }}>
              <MapPin size={20} color={COLORS.primary} />
              <input
                type="text" placeholder="Seu endereço de entrega e número"
                style={{ border:'none', outline:'none', width:'100%', fontSize:'0.97rem', padding:'16px 0', color:'#1a1a1a', background:'transparent' }}
                value={address} onChange={e => setAddress(e.target.value)}
                onFocus={() => setAddrFocus(true)} onBlur={() => setAddrFocus(false)}
              />
              {address && (
                <button onClick={() => setAddress('')} style={{ background:'none', border:'none', cursor:'pointer', color:'#aaa', padding:0 }}>
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              onClick={() => navigate('/restaurantes')}
              style={{ background: COLORS.primary, color:'#fff', border:'none', padding:'0 32px', fontWeight:700, cursor:'pointer', fontSize:'0.95rem', transition:'background .2s', whiteSpace:'nowrap' }}
              onMouseEnter={e => e.currentTarget.style.background = '#5c3520'}
              onMouseLeave={e => e.currentTarget.style.background = COLORS.primary}
            >
              Buscar
            </button>
          </div>

          <p style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.78rem', marginTop:12 }}>
            <MapPin size={12} style={{ verticalAlign:'middle', marginRight:4 }} />
            Ou <span
              onClick={() => navigate('/restaurantes')}
              style={{ color:'#f5c08a', cursor:'pointer', fontWeight:600 }}
            >
              ver todos os restaurantes
            </span>
          </p>
        </motion.div>

        {/* Estatísticas dinâmicas */}
        <motion.div
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.5 }}
          style={{ display:'flex', gap:'40px', marginTop:'48px', position:'relative', zIndex:1 }}
        >
          {[
            { value: loadingRests ? '...' : `${restaurants.length}+`, label:'Restaurantes' },
            { value:'4.8', label:'Avaliação média', showStar: true },
            { value:'30min', label:'Tempo médio' },
          ].map((s, i) => (
            <div key={i}>
              <div style={{ fontFamily:"'DM Sans', sans-serif", fontSize:'1.5rem', fontWeight:900, color:'#f5c08a', display:'flex', alignItems:'center', gap:4 }}>
                {s.value}{s.showStar && <Star size={15} fill='#f5c08a' color='#f5c08a' />}
              </div>
              <div style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.5)', marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── BUSCA INTELIGENTE ── */}
      <section style={{ padding:'0 8%', marginTop:'-28px', position:'relative', zIndex:10 }}>
        <div ref={searchRef} style={{ maxWidth:'700px', margin:'0 auto', position:'relative' }}>
          <div style={{
            display:'flex', alignItems:'center', gap:12,
            background:'#fff', borderRadius:'14px', padding:'0 20px',
            boxShadow: searchFocused ? '0 8px 40px rgba(59,36,22,0.18)' : '0 4px 20px rgba(59,36,22,0.1)',
            border: searchFocused ? `2px solid ${COLORS.primary}` : '2px solid transparent',
            transition:'all .25s',
          }}>
            <Search size={20} color={searchFocused ? COLORS.primary : '#aaa'} />
            <input
              type="text" placeholder="Busque por restaurante, culinária ou prato..."
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocus(true)}
              onBlur={() => setTimeout(() => setSearchFocus(false), 150)}
              style={{ flex:1, border:'none', outline:'none', fontSize:'0.97rem', padding:'18px 0', background:'transparent', color:'#1a1a1a' }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ background:'none', border:'none', cursor:'pointer', color:'#aaa', padding:0 }}>
                <X size={16} />
              </button>
            )}
          </div>

          <AnimatePresence>
            {searchFocused && !searchQuery && (
              <motion.div
                initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
                style={{ position:'absolute', top:'calc(100% + 8px)', left:0, right:0, background:'#fff', borderRadius:'14px', padding:'12px', boxShadow:'0 12px 40px rgba(0,0,0,0.12)', zIndex:100, border:'1px solid #ede9e4' }}
              >
                <p style={{ fontSize:'0.75rem', color:'#aaa', fontWeight:700, padding:'4px 8px 8px', letterSpacing:'0.05em' }}>
                  PESQUISAS POPULARES
                </p>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8, padding:'0 4px' }}>
                  {SEARCH_SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => { setSearchQuery(s); setSearchFocus(false); }}
                      style={{ background:'#f5f0ed', border:'none', borderRadius:'20px', padding:'7px 16px', fontSize:'0.85rem', cursor:'pointer', color:COLORS.primary, fontWeight:500 }}
                      onMouseEnter={e => e.currentTarget.style.background = '#ede5db'}
                      onMouseLeave={e => e.currentTarget.style.background = '#f5f0ed'}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ── BANNER CAROUSEL ── */}
      <section style={{ padding:'40px 8% 0' }}>
        <div style={{ position:'relative', borderRadius:'20px', overflow:'hidden', maxHeight:'200px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={banner.id}
              initial={{ opacity:0, x:60 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-60 }}
              transition={{ duration:.4, ease:'easeInOut' }}
              style={{ background: banner.gradient, borderRadius:'20px', padding:'clamp(24px,4vw,40px) clamp(24px,5vw,50px)', display:'flex', alignItems:'center', justifyContent:'space-between', minHeight:'160px', position:'relative', overflow:'hidden' }}
            >
              <div style={{ position:'absolute', right:'40px', top:'50%', transform:'translateY(-50%)', opacity:0.1 }}>
                <banner.icon size={120} color='#fff' />
              </div>
              <div style={{ position:'relative', zIndex:1 }}>
                <Badge text={banner.badge} color={banner.accent} />
                <h2 style={{ fontFamily:"'DM Sans', sans-serif", fontSize:'clamp(1.3rem,3vw,2rem)', fontWeight:900, color:'#fff', margin:'10px 0 6px', letterSpacing:'-0.5px' }}>
                  {banner.title}
                </h2>
                <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.95rem' }}>{banner.subtitle}</p>
              </div>
              <button style={{ background: banner.accent, color:'#111', border:'none', padding:'12px 28px', borderRadius:'10px', fontWeight:700, cursor:'pointer', fontSize:'0.9rem', whiteSpace:'nowrap', flexShrink:0, position:'relative', zIndex:1 }}>
                Aproveitar →
              </button>
            </motion.div>
          </AnimatePresence>
          <button onClick={prevBanner} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', background:'rgba(255,255,255,0.25)', border:'none', borderRadius:'50%', width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', zIndex:5 }}>
            <ChevronLeft size={18} color='#fff' />
          </button>
          <button onClick={nextBanner} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'rgba(255,255,255,0.25)', border:'none', borderRadius:'50%', width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', zIndex:5 }}>
            <ChevronRight size={18} color='#fff' />
          </button>
          <div style={{ position:'absolute', bottom:12, left:'50%', transform:'translateX(-50%)', display:'flex', gap:6, zIndex:5 }}>
            {BANNERS.map((_, i) => (
              <button key={i} onClick={() => setBannerIdx(i)} style={{ width: i === bannerIdx ? 24 : 8, height:8, borderRadius:4, border:'none', background: i === bannerIdx ? '#fff' : 'rgba(255,255,255,0.4)', cursor:'pointer', transition:'all .3s', padding:0 }} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIAS ── */}
      <section style={{ padding:'60px 8% 0' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'28px' }}>
          <h2 style={{ fontFamily:"'DM Sans', sans-serif", fontSize:'1.6rem', fontWeight:800, color:'#1a1a1a' }}>
            Explorar por categoria
          </h2>
          {activeCategory && (
            <button onClick={() => setCategory(null)}
              style={{ display:'flex', alignItems:'center', gap:6, background:'#f5f0ed', border:'none', borderRadius:'20px', padding:'7px 14px', cursor:'pointer', fontSize:'0.82rem', color:COLORS.primary, fontWeight:700 }}>
              <X size={13} /> Limpar filtro
            </button>
          )}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px, 1fr))', gap:'14px' }}>
          {CATEGORIES.map(({ label, Icon, color, bg }, i) => {
            const isActive = activeCategory === label;
            return (
              <motion.div key={i} whileHover={{ y:-4 }} whileTap={{ scale:.96 }}
                onClick={() => setCategory(isActive ? null : label)}
                style={{ padding:'22px 16px', borderRadius:'16px', textAlign:'center', cursor:'pointer', background: isActive ? color : '#fff', border: `2px solid ${isActive ? color : '#ede9e4'}`, boxShadow: isActive ? `0 8px 24px ${color}30` : '0 2px 8px rgba(0,0,0,0.04)', transition:'all .25s' }}
              >
                <div style={{ width:52, height:52, background: isActive ? 'rgba(255,255,255,0.2)' : bg, borderRadius:'14px', margin:'0 auto 12px', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon size={22} color={isActive ? '#fff' : color} />
                </div>
                <span style={{ fontWeight:700, fontSize:'0.88rem', color: isActive ? '#fff' : '#1a1a1a' }}>{label}</span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── BENEFÍCIOS ── */}
      <section style={{ padding:'50px 8% 0' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'14px' }}>
          {[
            { Icon:Zap,        color:'#d97706', bg:'#fef3c7', label:'Entrega expresso',        desc:'Pedidos em até 20 min'      },
            { Icon:Tag,        color:'#059669', bg:'#d1fae5', label:'Melhores preços',          desc:'Comparamos tudo pra você'  },
            { Icon:Award,      color:'#7c3aed', bg:'#ede9fe', label:'Parceiros premium',        desc:'+12.000 estabelecimentos'  },
            { Icon:TrendingUp, color:'#dc2626', bg:'#fee2e2', label:'Acompanhe em tempo real',  desc:'Rastreio live do pedido'   },
          ].map(({ Icon, color, bg, label, desc }, i) => (
            <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay: i * 0.08 }}
              style={{ background:'#fff', borderRadius:'14px', padding:'20px', display:'flex', alignItems:'flex-start', gap:14, border:'1px solid #ede9e4' }}>
              <div style={{ width:42, height:42, background:bg, borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontWeight:700, fontSize:'0.9rem', color:'#1a1a1a', marginBottom:2 }}>{label}</div>
                <div style={{ fontSize:'0.8rem', color:'#888' }}>{desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── RESTAURANTES EM DESTAQUE ── */}
      <section style={{ padding:'60px 8%' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px', flexWrap:'wrap', gap:12 }}>
          <h2 style={{ fontFamily:"'DM Sans', sans-serif", fontSize:'1.6rem', fontWeight:800, color:'#1a1a1a' }}>
            {activeCategory ? `Resultados: ${activeCategory}` : 'Destaques para você'}
          </h2>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {[
              { key:'todos',            label:'Todos'            },
              { key:'frete-gratis',     label:'Frete grátis'     },
              { key:'melhor-avaliados', label:'Melhor avaliados' },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => setFilter(key)}
                style={{ padding:'8px 16px', borderRadius:'20px', border:`1.5px solid ${filter === key ? COLORS.primary : '#ddd'}`, background: filter === key ? COLORS.primary : '#fff', color: filter === key ? '#fff' : '#555', fontWeight:600, fontSize:'0.82rem', cursor:'pointer', transition:'all .2s' }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Skeleton loading */}
        {loadingRests ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(250px,1fr))', gap:'20px' }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ borderRadius:'16px', overflow:'hidden', border:'1px solid #ede9e4' }}>
                <div className="skeleton" style={{ height:160 }} />
                <div style={{ padding:'14px 16px', display:'flex', flexDirection:'column', gap:8 }}>
                  <div className="skeleton" style={{ height:16, borderRadius:4, width:'60%' }} />
                  <div className="skeleton" style={{ height:12, borderRadius:4, width:'40%' }} />
                  <div className="skeleton" style={{ height:12, borderRadius:4, width:'80%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filteredRestaurants.length > 0 ? (
              <motion.div key="grid" layout style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(250px,1fr))', gap:'20px' }}>
                {filteredRestaurants.map(r => (
                  <RestaurantCard
                    key={r.id}
                    r={r}
                    onToggleLike={toggleLike}
                    onClick={() => navigate(`/restaurante/${r.id}`)}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity:0 }} animate={{ opacity:1 }}
                style={{ textAlign:'center', padding:'60px 0' }}>
                <div style={{ width:56, height:56, background:'#f5f0ed', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
                  <Search size={24} color={COLORS.primary} />
                </div>
                <h3 style={{ fontFamily:"'DM Sans', sans-serif", fontWeight:700, color:'#1a1a1a', marginBottom:6 }}>
                  {restaurants.length === 0 ? 'Nenhum restaurante cadastrado ainda' : 'Nenhum resultado encontrado'}
                </h3>
                <p style={{ color:'#888', fontSize:'0.9rem' }}>
                  {restaurants.length === 0 ? 'Acesse o painel admin para cadastrar restaurantes.' : 'Tente buscar por outra categoria ou culinária.'}
                </p>
                <button onClick={() => { setCategory(null); setFilter('todos'); setSearchQuery(''); }}
                  style={{ marginTop:16, background:COLORS.primary, color:'#fff', border:'none', borderRadius:'10px', padding:'10px 24px', fontWeight:700, cursor:'pointer', fontSize:'0.9rem' }}>
                  Limpar filtros
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {filteredRestaurants.length > 0 && !loadingRests && (
          <div style={{ textAlign:'center', marginTop:'40px' }}>
            <button
              onClick={() => navigate('/restaurantes')}
              style={{ background:'transparent', border:`2px solid ${COLORS.primary}`, color:COLORS.primary, padding:'13px 40px', borderRadius:'12px', fontWeight:700, cursor:'pointer', fontSize:'0.95rem', transition:'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = COLORS.primary; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = COLORS.primary; }}
            >
              Ver todos os restaurantes →
            </button>
          </div>
        )}
      </section>

      {/* ── BANNER CTA ── */}
      <section style={{ padding:'0 8% 80px' }}>
        <div style={{ background:'linear-gradient(135deg, #3b2416 0%, #5c3520 100%)', borderRadius:'20px', padding:'clamp(32px,5vw,50px)', textAlign:'center', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'relative', zIndex:1 }}>
            <h2 style={{ fontFamily:"'DM Sans', sans-serif", fontSize:'clamp(1.5rem,3.5vw,2.5rem)', fontWeight:900, color:'#fff', marginBottom:12, letterSpacing:'-0.5px' }}>
              Baixe o app do IPradin
            </h2>
            <p style={{ color:'rgba(255,255,255,0.65)', fontSize:'1rem', marginBottom:28, maxWidth:'460px', margin:'0 auto 28px' }}>
              Peça no celular com ainda mais facilidade. Notificações em tempo real e exclusivos do app.
            </p>
            <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
              <button style={{ background:'#f5c08a', color:'#3b2416', border:'none', padding:'13px 28px', borderRadius:'12px', fontWeight:800, cursor:'pointer', fontSize:'0.95rem' }}>
                App Store
              </button>
              <button style={{ background:'rgba(255,255,255,0.12)', color:'#fff', border:'1px solid rgba(255,255,255,0.2)', padding:'13px 28px', borderRadius:'12px', fontWeight:700, cursor:'pointer', fontSize:'0.95rem' }}>
                Google Play
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;