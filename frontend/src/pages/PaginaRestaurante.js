import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Star, Clock, Zap, Plus, Minus, ShoppingCart, Search, X } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const API_REST = 'http://localhost:8000/restaurantes';
const API_REF  = 'http://localhost:8000/refeicoes';
const API_PED  = 'http://localhost:8000/pedidos';
const COLORS   = { primary: '#3b2416' };

const CATEGORIAS_ORDEM = ['Prato principal','Hambúrguer','Pizza','Sushi','Entrada','Salada','Lanche','Combo','Sobremesa','Bebida'];

const PaginaRestaurante = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const { usuario } = useAuth();
  const { adicionarItem: addAoCarrinhoGlobal, removerItem: removeDoCarrinhoGlobal, qtdItem, totalItens, totalValor, itens: itensGlobais, limparCarrinho } = useCart();

  const [restaurante, setRestaurante] = useState(null);
  const [refeicoes,   setRefeicoes]   = useState([]);
  const [busca,       setBusca]       = useState('');
  const [catAtiva,    setCatAtiva]    = useState('Todos');
  const [loading,     setLoading]     = useState(true);
  const [finalizando,     setFinalizando]     = useState(false);
  const [endereco,        setEndereco]        = useState('');
  const [observacao,      setObservacao]      = useState('');
  const [formaPagamento,  setFormaPagamento]  = useState('');
  const [tipoFrete,       setTipoFrete]       = useState('gratis');
  const [sucesso,         setSucesso]         = useState(null);

  const FRETES = {
    gratis:   { label: 'Grátis',        valor: 0 },
    basico:   { label: 'Padrão — R$ 5,99',  valor: 5.99 },
    expresso: { label: 'Expresso — R$ 12,99', valor: 12.99 },
  };

  useEffect(() => {
    Promise.all([
      fetch(`${API_REST}/${id}`).then(r => r.json()),
      fetch(`${API_REF}/restaurante/${id}`).then(r => r.json()),
    ]).then(([rest, refs]) => {
      setRestaurante(rest);
      setRefeicoes(Array.isArray(refs) ? refs : []);
    }).finally(() => setLoading(false));
  }, [id]);

  // Wrapper que passa o restaurante atual pro CartContext
  const adicionarItem = (item) => {
    if (restaurante) {
      addAoCarrinhoGlobal(item, { id: parseInt(id), nome: restaurante.nome });
    }
  };

  const removerItem = (itemId) => {
    removeDoCarrinhoGlobal(itemId);
  };

  const qtdNoCarrinho  = (itemId) => qtdItem(itemId);
  const totalCarrinho  = totalValor;
  const totalItensCart = totalItens;

  const valorFrete   = FRETES[tipoFrete]?.valor ?? 0;
  const totalFinal   = totalCarrinho + valorFrete;

  // Categorias disponíveis
  const categorias = [
    'Todos',
    ...CATEGORIAS_ORDEM.filter(c => refeicoes.some(r => r.categoria === c)),
    ...refeicoes
      .filter(r => r.categoria && !CATEGORIAS_ORDEM.includes(r.categoria))
      .map(r => r.categoria)
      .filter((v, i, a) => a.indexOf(v) === i),
  ];

  const refeicoesFiltradas = refeicoes.filter(r =>
    (catAtiva === 'Todos' || r.categoria === catAtiva) &&
    r.nome.toLowerCase().includes(busca.toLowerCase())
  );

  const agrupadas = refeicoesFiltradas.reduce((acc, r) => {
    const cat = r.categoria || 'Outros';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(r);
    return acc;
  }, {});

  // Finalizar pedido
  const finalizarPedido = async () => {
    if (!usuario) { navigate('/login'); return; }
    if (!endereco.trim()) { alert('Informe o endereço de entrega!'); return; }
    if (!formaPagamento) { alert('Selecione a forma de pagamento!'); return; }
    if (itensGlobais.length === 0) return;

    setFinalizando(true);
    try {
      const res = await fetch(`${API_PED}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id:       usuario.id,
          restaurante_id:   parseInt(id),
          endereco_entrega: endereco,
          total:            totalFinal,
          observacao:       observacao || null,
          forma_pagamento:  formaPagamento,
          frete:            valorFrete,
          itens: itensGlobais.map(i => ({
            refeicao_id: i.id,
            quantidade:  i.qtd,
            preco_unit:  i.preco,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Erro ao criar pedido');
      setSucesso(data.id);
      limparCarrinho();
    } catch (e) {
      alert(e.message);
    } finally {
      setFinalizando(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center', color: '#888' }}>Carregando cardápio...</div>
    </div>
  );

  if (!restaurante) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <h2>Restaurante não encontrado</h2>
        <button onClick={() => navigate('/restaurantes')} style={{ marginTop: 16, background: COLORS.primary, color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>
          Voltar
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800;9..40,900&display=swap');
        *{box-sizing:border-box;} body{margin:0;}
        ::-webkit-scrollbar{width:6px;} ::-webkit-scrollbar-thumb{background:#d5cfc8;border-radius:3px;}
      `}</style>
      <Navbar />

      {/* TELA DE SUCESSO */}
      <AnimatePresence>
        {sucesso && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div initial={{ scale: .9, y: 20 }} animate={{ scale: 1, y: 0 }}
              style={{ background: '#fff', borderRadius: '20px', padding: '40px', textAlign: 'center', maxWidth: 380, width: '100%' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎉</div>
              <h2 style={{ fontWeight: 900, color: '#1a1a1a', marginBottom: 8 }}>Pedido realizado!</h2>
              <p style={{ color: '#888', marginBottom: 24 }}>Seu pedido #{sucesso} foi recebido e está sendo processado.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button onClick={() => navigate(`/pedido/${sucesso}`)}
                  style={{ background: COLORS.primary, color: '#fff', border: 'none', padding: '13px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem' }}>
                  Acompanhar pedido
                </button>
                <button onClick={() => navigate(`/nota-fiscal/${sucesso}`)}
                  style={{ background: '#fff', color: COLORS.primary, border: `2px solid ${COLORS.primary}`, padding: '13px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem' }}>
                  📄 Ver Nota Fiscal
                </button>
                <button onClick={() => setSucesso(null)}
                  style={{ background: '#f5f0ed', color: COLORS.primary, border: 'none', padding: '13px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem' }}>
                  Continuar comprando
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER DO RESTAURANTE */}
      <div style={{ background: `linear-gradient(135deg, #2a1a0e, ${COLORS.primary})`, padding: '24px 8%' }}>
        <button onClick={() => navigate('/restaurantes')}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: '10px', padding: '8px 14px', cursor: 'pointer', marginBottom: 20, fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
          <ArrowLeft size={16} /> Voltar
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
          {restaurante.imagem_url && (
            <img src={restaurante.imagem_url} alt={restaurante.nome}
              style={{ width: 80, height: 80, borderRadius: '16px', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.2)', flexShrink: 0 }}
              onError={e => e.target.style.display = 'none'} />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
              <h1 style={{ color: '#fff', fontWeight: 900, fontSize: 'clamp(1.4rem,3vw,2rem)', margin: 0 }}>{restaurante.nome}</h1>
              {restaurante.categoria && (
                <span style={{ background: 'rgba(245,192,138,0.2)', color: '#f5c08a', fontSize: '0.72rem', fontWeight: 800, padding: '3px 10px', borderRadius: '20px', border: '1px solid rgba(245,192,138,0.3)' }}>
                  {restaurante.categoria}
                </span>
              )}
            </div>
            {restaurante.descricao && <p style={{ color: 'rgba(255,255,255,0.65)', margin: '0 0 12px', fontSize: '0.9rem' }}>{restaurante.descricao}</p>}
            <div style={{ display: 'flex', gap: 16, fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', flexWrap: 'wrap' }}>
              {restaurante.avaliacao && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Star size={13} fill='#f5c08a' color='#f5c08a' /> {restaurante.avaliacao}</span>}
              {restaurante.tempo_entrega && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {restaurante.tempo_entrega}</span>}
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Zap size={13} color='#7ee8b2' /><span style={{ color: '#7ee8b2', fontWeight: 700 }}>Frete grátis</span></span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', maxWidth: 1300, margin: '0 auto', padding: '0 4%', gap: 28 }}>

        {/* LADO ESQUERDO — CARDÁPIO */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: '12px', padding: '0 16px', margin: '20px 0 16px', border: '1px solid #ede9e4' }}>
            <Search size={16} color='#aaa' />
            <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar no cardápio..."
              style={{ border: 'none', outline: 'none', flex: 1, padding: '13px 0', fontSize: '0.93rem', background: 'transparent', fontFamily: 'inherit' }} />
            {busca && <button onClick={() => setBusca('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 0 }}><X size={15} /></button>}
          </div>

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'none' }}>
            {categorias.map(cat => (
              <button key={cat} onClick={() => setCatAtiva(cat)}
                style={{ padding: '6px 16px', borderRadius: '20px', border: `1.5px solid ${catAtiva === cat ? COLORS.primary : '#ddd'}`, background: catAtiva === cat ? COLORS.primary : '#fff', color: catAtiva === cat ? '#fff' : '#555', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .2s', fontFamily: 'inherit' }}>
                {cat}
              </button>
            ))}
          </div>

          {Object.keys(agrupadas).length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#aaa' }}>
              <p>Nenhum item encontrado</p>
            </div>
          ) : (
            Object.entries(agrupadas).map(([cat, itens]) => (
              <div key={cat} style={{ marginBottom: 32 }}>
                <h2 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1a1a1a', marginBottom: 16, paddingBottom: 8, borderBottom: '2px solid #f5f0ed' }}>
                  {cat}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {itens.map(item => {
                    const qtd = qtdNoCarrinho(item.id);
                    return (
                      <motion.div key={item.id} layout
                        style={{ background: '#fff', borderRadius: '14px', padding: '16px', border: `1.5px solid ${qtd > 0 ? COLORS.primary : '#ede9e4'}`, display: 'flex', gap: 14, alignItems: 'center', transition: 'border .2s' }}
                        whileHover={{ boxShadow: '0 4px 16px rgba(59,36,22,0.1)' }}>
                        {item.imagem_url && (
                          <img src={item.imagem_url} alt={item.nome}
                            style={{ width: 80, height: 80, borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                            onError={e => e.target.style.display = 'none'} />
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1a1a1a', marginBottom: 4 }}>{item.nome}</h3>
                          {item.descricao && <p style={{ fontSize: '0.8rem', color: '#888', marginBottom: 8, lineHeight: 1.5 }}>{item.descricao}</p>}
                          <span style={{ fontWeight: 800, color: COLORS.primary, fontSize: '1rem' }}>R$ {item.preco?.toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                          {qtd > 0 ? (
                            <>
                              <motion.button whileTap={{ scale: .9 }} onClick={() => removerItem(item.id)}
                                style={{ width: 32, height: 32, borderRadius: '8px', background: '#f5f0ed', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                <Minus size={14} color={COLORS.primary} />
                              </motion.button>
                              <span style={{ fontWeight: 800, fontSize: '1rem', minWidth: 20, textAlign: 'center', color: COLORS.primary }}>{qtd}</span>
                            </>
                          ) : null}
                          <motion.button whileTap={{ scale: .9 }} onClick={() => adicionarItem(item)}
                            style={{ width: 32, height: 32, borderRadius: '8px', background: COLORS.primary, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <Plus size={14} color='#fff' />
                          </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
          <div style={{ height: 100 }} />
        </div>

        {/* LADO DIREITO — CARRINHO (desktop) */}
        <div style={{ width: 340, flexShrink: 0, paddingTop: 20 }} className="carrinho-desktop">
          <div style={{ position: 'sticky', top: 88, background: '#fff', borderRadius: '16px', border: '1px solid #ede9e4', overflow: 'hidden', boxShadow: '0 4px 20px rgba(59,36,22,0.08)' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #f0ece8', display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShoppingCart size={20} color={COLORS.primary} />
              <h3 style={{ fontWeight: 800, margin: 0, fontSize: '1rem' }}>Seu pedido</h3>
              {totalItensCart > 0 && (
                <span style={{ marginLeft: 'auto', background: COLORS.primary, color: '#fff', borderRadius: '20px', padding: '2px 10px', fontSize: '0.78rem', fontWeight: 800 }}>
                  {totalItensCart}
                </span>
              )}
            </div>

            {itensGlobais.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#aaa' }}>
                <ShoppingCart size={32} style={{ marginBottom: 12, opacity: .4 }} />
                <p style={{ fontSize: '0.88rem' }}>Adicione itens do cardápio</p>
              </div>
            ) : (
              <div style={{ padding: '16px', maxHeight: 300, overflowY: 'auto' }}>
                {itensGlobais.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f5f0ed' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1a1a1a' }}>{item.qtd}x {item.nome}</div>
                      <div style={{ fontSize: '0.78rem', color: '#888' }}>R$ {(item.preco * item.qtd).toFixed(2)}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button onClick={() => removerItem(item.id)} style={{ width: 24, height: 24, borderRadius: '6px', background: '#f5f0ed', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Minus size={11} color={COLORS.primary} />
                      </button>
                      <button onClick={() => adicionarItem(item)} style={{ width: 24, height: 24, borderRadius: '6px', background: COLORS.primary, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Plus size={11} color='#fff' />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {itensGlobais.length > 0 && (
              <div style={{ padding: '16px' }}>

                {/* Resumo de valores */}
                <div style={{ background: '#f5f0ed', borderRadius: '10px', padding: '12px', marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#666', marginBottom: 4 }}>
                    <span>Subtotal</span>
                    <span>R$ {totalCarrinho.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#666', marginBottom: 6 }}>
                    <span>Frete</span>
                    <span style={{ color: valorFrete === 0 ? '#16a34a' : '#1a1a1a' }}>
                      {valorFrete === 0 ? 'Grátis' : `R$ ${valorFrete.toFixed(2)}`}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, color: COLORS.primary, borderTop: '1px solid #e0dbd6', paddingTop: 6 }}>
                    <span>Total</span>
                    <span>R$ {totalFinal.toFixed(2)}</span>
                  </div>
                </div>

                <input value={endereco} onChange={e => setEndereco(e.target.value)}
                  placeholder="Endereço de entrega *"
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e8e4e0', borderRadius: '10px', fontSize: '0.88rem', fontFamily: 'inherit', outline: 'none', marginBottom: 8, boxSizing: 'border-box' }} />

                {/* Forma de pagamento */}
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', marginBottom: 6, letterSpacing: '0.06em' }}>FORMA DE PAGAMENTO *</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {[
                      { val: 'pix',      label: '🔑 PIX' },
                      { val: 'credito',  label: '💳 Crédito' },
                      { val: 'debito',   label: '💳 Débito' },
                      { val: 'dinheiro', label: '💵 Dinheiro' },
                    ].map(op => (
                      <button key={op.val} onClick={() => setFormaPagamento(op.val)}
                        style={{ padding: '8px 4px', border: `1.5px solid ${formaPagamento === op.val ? COLORS.primary : '#e8e4e0'}`, borderRadius: '8px', background: formaPagamento === op.val ? '#f5f0ed' : '#fff', color: formaPagamento === op.val ? COLORS.primary : '#555', fontWeight: formaPagamento === op.val ? 800 : 500, fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s' }}>
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tipo de frete */}
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', marginBottom: 6, letterSpacing: '0.06em' }}>TIPO DE ENTREGA</div>
                  <select value={tipoFrete} onChange={e => setTipoFrete(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e8e4e0', borderRadius: '10px', fontSize: '0.88rem', fontFamily: 'inherit', outline: 'none', background: '#fff', color: '#1a1a1a', boxSizing: 'border-box' }}>
                    {Object.entries(FRETES).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>

                <textarea value={observacao} onChange={e => setObservacao(e.target.value)}
                  placeholder="Observações (opcional)" rows={2}
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e8e4e0', borderRadius: '10px', fontSize: '0.88rem', fontFamily: 'inherit', outline: 'none', resize: 'none', marginBottom: 12, boxSizing: 'border-box' }} />

                <motion.button whileTap={{ scale: .98 }} onClick={finalizarPedido} disabled={finalizando}
                  style={{ width: '100%', padding: '13px', background: finalizando ? '#a0856e' : COLORS.primary, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 800, fontSize: '0.95rem', cursor: finalizando ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                  {finalizando ? 'Finalizando...' : `Finalizar pedido • R$ ${totalFinal.toFixed(2)}`}
                </motion.button>

                {!usuario && (
                  <p style={{ textAlign: 'center', fontSize: '0.78rem', color: '#888', marginTop: 8 }}>
                    Você precisa <span onClick={() => navigate('/login')} style={{ color: COLORS.primary, fontWeight: 700, cursor: 'pointer' }}>fazer login</span> para finalizar
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CARRINHO FLUTUANTE (mobile) */}
      <AnimatePresence>
        {totalItensCart > 0 && (
          <motion.button initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }}
            className="carrinho-mobile-btn"
            style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: COLORS.primary, color: '#fff', border: 'none', borderRadius: '16px', padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', boxShadow: '0 8px 24px rgba(59,36,22,0.3)', fontFamily: 'inherit', fontWeight: 700, fontSize: '0.95rem', zIndex: 100 }}>
            <ShoppingCart size={20} />
            Ver carrinho • {totalItensCart} {totalItensCart === 1 ? 'item' : 'itens'} — R$ {totalCarrinho.toFixed(2)}
          </motion.button>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 900px) { .carrinho-mobile-btn { display: none !important; } }
        @media (max-width: 899px) { .carrinho-desktop { display: none !important; } }
      `}</style>
    </div>
  );
};

export default PaginaRestaurante;