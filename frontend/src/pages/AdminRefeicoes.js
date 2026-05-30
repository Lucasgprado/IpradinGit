import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Beef, Plus, Pencil, Trash2, X, Check,
  Search, AlertTriangle, RefreshCw, ShieldCheck,
  Image, FileText, Tag, DollarSign, UtensilsCrossed
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_REF  = 'http://localhost:8000/refeicoes';
const API_REST = 'http://localhost:8000/restaurantes';
const COLORS   = { primary: '#3b2416', danger: '#dc2626', success: '#16a34a' };

const CATEGORIAS = ['Prato principal','Entrada','Sobremesa','Bebida','Hambúrguer','Pizza','Sushi','Salada','Lanche','Combo'];

/* ── MODAL CORRIGIDO — sem AnimatePresence com position fixed colapsando ── */
const Modal = ({ aberto, onFechar, titulo, children }) => {
  useEffect(() => {
    if (aberto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '40px 20px',
        overflowY: 'auto',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: '20px',
          padding: '32px',
          width: '100%',
          maxWidth: '500px',
          boxShadow: '0 24px 60px rgba(59,36,22,0.18)',
          margin: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1a1a1a', margin: 0 }}>{titulo}</h2>
          <button onClick={onFechar}
            style={{ background: '#f5f0ed', border: 'none', borderRadius: '8px', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={16} color='#666' />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
};

/* ── FORMULÁRIO ── */
const FormRefeicao = ({ inicial, restaurantes, onSalvar, onCancelar, loading, erro }) => {
  const vazio = { nome: '', descricao: '', preco: '', imagem_url: '', categoria: '', restaurante_id: '' };
  const [form, setForm] = useState(inicial || vazio);
  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const inputStyle = {
    border: 'none', background: 'transparent',
    padding: '11px 0', width: '100%', outline: 'none',
    fontSize: '0.9rem', fontFamily: 'inherit',
  };
  const wrapStyle = {
    display: 'flex', alignItems: 'center',
    background: '#f7f6f2', borderRadius: '10px',
    padding: '0 14px', border: '1.5px solid #e8e4e0', gap: 8,
  };

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        onSalvar({
          ...form,
          preco: parseFloat(form.preco),
          restaurante_id: parseInt(form.restaurante_id),
        });
      }}
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      {/* Restaurante */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>
          Restaurante *
        </label>
        <div style={wrapStyle}>
          <UtensilsCrossed size={15} color='#aaa' />
          <select name="restaurante_id" value={form.restaurante_id} onChange={onChange} required
            style={{ ...inputStyle, cursor: 'pointer' }}>
            <option value=''>Selecione o restaurante</option>
            {restaurantes.map(r => <option key={r.id} value={r.id}>{r.nome}</option>)}
          </select>
        </div>
      </div>

      {/* Nome */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>
          Nome do prato *
        </label>
        <div style={wrapStyle}>
          <Beef size={15} color='#aaa' />
          <input name="nome" value={form.nome} onChange={onChange} placeholder="Ex: Burguer Clássico" required style={inputStyle} />
        </div>
      </div>

      {/* Categoria + Preço lado a lado */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>Categoria</label>
          <div style={wrapStyle}>
            <Tag size={15} color='#aaa' />
            <select name="categoria" value={form.categoria} onChange={onChange}
              style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value=''>Categoria</option>
              {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>Preço (R$) *</label>
          <div style={wrapStyle}>
            <DollarSign size={15} color='#aaa' />
            <input name="preco" type="number" step="0.01" min="0" value={form.preco} onChange={onChange}
              placeholder="0,00" required style={inputStyle} />
          </div>
        </div>
      </div>

      {/* URL da imagem */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>URL da imagem</label>
        <div style={wrapStyle}>
          <Image size={15} color='#aaa' />
          <input name="imagem_url" value={form.imagem_url} onChange={onChange} placeholder="https://..." style={inputStyle} />
        </div>
      </div>

      {/* Preview imagem */}
      {form.imagem_url && (
        <div style={{ borderRadius: '10px', overflow: 'hidden', height: 100, border: '1.5px solid #e8e4e0' }}>
          <img src={form.imagem_url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => e.target.style.display = 'none'} />
        </div>
      )}

      {/* Descrição */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>Descrição</label>
        <div style={{ ...wrapStyle, alignItems: 'flex-start' }}>
          <FileText size={15} color='#aaa' style={{ marginTop: 14, flexShrink: 0 }} />
          <textarea name="descricao" value={form.descricao} onChange={onChange}
            placeholder="Ingredientes, informações..." rows={3}
            style={{ ...inputStyle, resize: 'vertical' }} />
        </div>
      </div>

      {erro && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', fontSize: '0.83rem', color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={14} /> {erro}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <button type="button" onClick={onCancelar}
          style={{ flex: 1, padding: '12px', border: '1.5px solid #e8e4e0', borderRadius: '10px', background: '#fff', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit' }}>
          Cancelar
        </button>
        <motion.button type="submit" disabled={loading} whileTap={{ scale: .97 }}
          style={{ flex: 2, padding: '12px', border: 'none', borderRadius: '10px', background: loading ? '#a0856e' : COLORS.primary, color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 700, fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {loading
            ? <><RefreshCw size={15} style={{ animation: 'spin .8s linear infinite' }} /> Salvando...</>
            : <><Check size={15} /> Salvar prato</>
          }
        </motion.button>
      </div>
    </form>
  );
};

/* ── PÁGINA PRINCIPAL ── */
const AdminRefeicoes = () => {
  const navigate = useNavigate();

  const [refeicoes,    setRefeicoes]    = useState([]);
  const [restaurantes, setRestaurantes] = useState([]);
  const [busca,        setBusca]        = useState('');
  const [filtroRest,   setFiltroRest]   = useState('');
  const [loading,      setLoading]      = useState(true);
  const [erroGeral,    setErroGeral]    = useState('');
  const [erroForm,     setErroForm]     = useState('');
  const [loadingForm,  setLoadingForm]  = useState(false);
  const [toast,        setToast]        = useState(null);
  const [modalCriar,   setModalCriar]   = useState(false);
  const [modalEditar,  setModalEditar]  = useState(null);
  const [modalDeletar, setModalDeletar] = useState(null);

  const carregar = async () => {
    setLoading(true); setErroGeral('');
    try {
      const [rRef, rRest] = await Promise.all([
        fetch(`${API_REF}/`),
        fetch(`${API_REST}/`),
      ]);
      setRefeicoes(await rRef.json());
      setRestaurantes(await rRest.json());
    } catch {
      setErroGeral('Erro ao carregar dados. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, []);

  const showToast = (msg, tipo = 'success') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  const getNomeRestaurante = (id) => restaurantes.find(r => r.id === id)?.nome || `#${id}`;

  const handleCriar = async (form) => {
    setErroForm(''); setLoadingForm(true);
    try {
      const res  = await fetch(`${API_REF}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setErroForm(data.detail || 'Erro ao cadastrar.'); return; }
      setModalCriar(false);
      await carregar();
      showToast('Prato cadastrado!');
    } catch {
      setErroForm('Erro ao conectar com o servidor.');
    } finally {
      setLoadingForm(false);
    }
  };

  const handleEditar = async (form) => {
    setErroForm(''); setLoadingForm(true);
    try {
      const res  = await fetch(`${API_REF}/${modalEditar.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setErroForm(data.detail || 'Erro ao atualizar.'); return; }
      setModalEditar(null);
      await carregar();
      showToast('Prato atualizado!');
    } catch {
      setErroForm('Erro ao conectar com o servidor.');
    } finally {
      setLoadingForm(false);
    }
  };

  const handleDeletar = async () => {
    setLoadingForm(true);
    try {
      await fetch(`${API_REF}/${modalDeletar.id}`, { method: 'DELETE' });
      setModalDeletar(null);
      await carregar();
      showToast('Prato deletado.', 'danger');
    } catch {
      showToast('Erro ao deletar.', 'danger');
    } finally {
      setLoadingForm(false);
    }
  };

  const filtradas = refeicoes.filter(r =>
    (r.nome.toLowerCase().includes(busca.toLowerCase()) ||
     (r.categoria || '').toLowerCase().includes(busca.toLowerCase())) &&
    (!filtroRest || r.restaurante_id === parseInt(filtroRest))
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800;9..40,900&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* HEADER */}
      <div style={{ background: `linear-gradient(135deg, #2a1a0e, ${COLORS.primary})`, padding: '28px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, background: 'rgba(245,192,138,0.15)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245,192,138,0.3)' }}>
            <ShieldCheck size={24} color='#f5c08a' />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 2 }}>PAINEL ADMINISTRATIVO</div>
            <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.5rem', margin: 0 }}>Gerenciar Refeições</h1>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/admin/usuarios')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
            Usuários
          </button>
          <button onClick={() => navigate('/admin/restaurantes')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
            Restaurantes
          </button>
          <button onClick={() => navigate('/')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
            ← Site
          </button>
          <motion.button whileTap={{ scale: .97 }} onClick={() => { setErroForm(''); setModalCriar(true); }}
            style={{ background: '#f5c08a', border: 'none', color: COLORS.primary, padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 800, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
            <Plus size={16} /> Novo prato
          </motion.button>
        </div>
      </div>

      <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>

        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Total de pratos',    value: refeicoes.length,  color: COLORS.primary, bg: '#f5f0ed' },
            { label: 'Resultado da busca', value: filtradas.length,  color: '#1a5c38',       bg: '#e8f5ee' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .08 }}
              style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid #ede9e4', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, background: s.bg, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Beef size={20} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.78rem', color: '#888', marginTop: 2 }}>{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* BUSCA + FILTRO */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '16px 20px', border: '1px solid #ede9e4', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Search size={18} color='#aaa' />
          <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar por nome ou categoria..."
            style={{ border: 'none', outline: 'none', flex: 1, minWidth: 160, fontSize: '0.95rem', background: 'transparent', fontFamily: 'inherit' }} />
          <select value={filtroRest} onChange={e => setFiltroRest(e.target.value)}
            style={{ border: '1.5px solid #e8e4e0', borderRadius: '8px', padding: '6px 12px', fontSize: '0.85rem', fontFamily: 'inherit', color: '#555', cursor: 'pointer', outline: 'none' }}>
            <option value=''>Todos os restaurantes</option>
            {restaurantes.map(r => <option key={r.id} value={r.id}>{r.nome}</option>)}
          </select>
          {(busca || filtroRest) && (
            <button onClick={() => { setBusca(''); setFiltroRest(''); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa' }}>
              <X size={16} />
            </button>
          )}
          <button onClick={carregar}
            style={{ background: '#f5f0ed', border: 'none', borderRadius: '8px', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <RefreshCw size={15} color={COLORS.primary} />
          </button>
        </div>

        {erroGeral && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px 20px', color: '#dc2626', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} /> {erroGeral}
          </div>
        )}

        {/* TABELA */}
        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #ede9e4', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr 1fr auto', gap: 16, padding: '14px 24px', background: '#faf8f6', borderBottom: '1px solid #ede9e4', fontSize: '0.75rem', fontWeight: 700, color: '#888', letterSpacing: '0.06em' }}>
            <span>PRATO</span>
            <span>RESTAURANTE</span>
            <span>CATEGORIA</span>
            <span>PREÇO</span>
            <span>IMAGEM</span>
            <span>AÇÕES</span>
          </div>

          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#aaa' }}>
              <RefreshCw size={28} style={{ animation: 'spin .8s linear infinite', margin: '0 auto 12px', display: 'block' }} />
              Carregando pratos...
            </div>
          ) : filtradas.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#aaa' }}>
              <Beef size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: .4 }} />
              {busca || filtroRest ? 'Nenhum prato encontrado.' : 'Nenhum prato cadastrado ainda.'}
            </div>
          ) : (
            <AnimatePresence>
              {filtradas.map((r, i) => (
                <motion.div key={r.id}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  transition={{ delay: i * .03 }}
                  style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr 1fr auto', gap: 16, padding: '14px 24px', borderBottom: '1px solid #f5f0ed', alignItems: 'center' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#faf8f6'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a1a1a' }}>{r.nome}</div>
                    {r.descricao && (
                      <div style={{ fontSize: '0.75rem', color: '#aaa', marginTop: 2 }}>
                        {r.descricao.slice(0, 50)}{r.descricao.length > 50 ? '...' : ''}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: '0.85rem', color: '#555' }}>{getNomeRestaurante(r.restaurante_id)}</span>
                  <span style={{ fontSize: '0.82rem', color: '#777' }}>{r.categoria || '—'}</span>
                  <span style={{ fontWeight: 700, color: COLORS.primary }}>R$ {r.preco?.toFixed(2)}</span>
                  <div style={{ width: 40, height: 40, borderRadius: '8px', overflow: 'hidden', background: '#f5f0ed' }}>
                    {r.imagem_url
                      ? <img src={r.imagem_url} alt={r.nome} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                      : <Beef size={18} color='#ccc' style={{ margin: '11px auto', display: 'block' }} />
                    }
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <motion.button whileTap={{ scale: .9 }}
                      onClick={() => { setErroForm(''); setModalEditar(r); }}
                      style={{ width: 34, height: 34, background: '#f5f0ed', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Pencil size={14} color={COLORS.primary} />
                    </motion.button>
                    <motion.button whileTap={{ scale: .9 }}
                      onClick={() => setModalDeletar(r)}
                      style={{ width: 34, height: 34, background: '#fef2f2', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Trash2 size={14} color={COLORS.danger} />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* MODAIS */}
      <Modal aberto={modalCriar} onFechar={() => setModalCriar(false)} titulo="Novo prato">
        <FormRefeicao
          restaurantes={restaurantes}
          onSalvar={handleCriar}
          onCancelar={() => setModalCriar(false)}
          loading={loadingForm}
          erro={erroForm}
        />
      </Modal>

      <Modal aberto={!!modalEditar} onFechar={() => setModalEditar(null)} titulo="Editar prato">
        {modalEditar && (
          <FormRefeicao
            restaurantes={restaurantes}
            inicial={{
              nome:           modalEditar.nome,
              descricao:      modalEditar.descricao   || '',
              preco:          modalEditar.preco,
              imagem_url:     modalEditar.imagem_url  || '',
              categoria:      modalEditar.categoria   || '',
              restaurante_id: modalEditar.restaurante_id,
            }}
            onSalvar={handleEditar}
            onCancelar={() => setModalEditar(null)}
            loading={loadingForm}
            erro={erroForm}
          />
        )}
      </Modal>

      <Modal aberto={!!modalDeletar} onFechar={() => setModalDeletar(null)} titulo="Confirmar exclusão">
        {modalDeletar && (
          <div>
            <div style={{ background: '#fef2f2', borderRadius: '12px', padding: '16px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <AlertTriangle size={20} color={COLORS.danger} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, color: '#1a1a1a', marginBottom: 4 }}>Tem certeza?</div>
                <div style={{ fontSize: '0.88rem', color: '#666' }}>
                  Deletar o prato <strong>{modalDeletar.nome}</strong>? Essa ação não pode ser desfeita.
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setModalDeletar(null)}
                style={{ flex: 1, padding: '12px', border: '1.5px solid #e8e4e0', borderRadius: '10px', background: '#fff', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit' }}>
                Cancelar
              </button>
              <motion.button whileTap={{ scale: .97 }} onClick={handleDeletar} disabled={loadingForm}
                style={{ flex: 1, padding: '12px', border: 'none', borderRadius: '10px', background: COLORS.danger, color: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {loadingForm
                  ? <RefreshCw size={15} style={{ animation: 'spin .8s linear infinite' }} />
                  : <Trash2 size={15} />
                }
                {loadingForm ? 'Deletando...' : 'Sim, deletar'}
              </motion.button>
            </div>
          </div>
        )}
      </Modal>

      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 9998, background: toast.tipo === 'danger' ? COLORS.danger : COLORS.success, color: '#fff', padding: '14px 20px', borderRadius: '12px', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: 10 }}>
            {toast.tipo === 'danger' ? <Trash2 size={16} /> : <Check size={16} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminRefeicoes;