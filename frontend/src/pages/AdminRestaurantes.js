import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UtensilsCrossed, Plus, Pencil, Trash2, X, Check,
  Search, AlertTriangle, RefreshCw, ShieldCheck,
  MapPin, Phone, Tag, Image, FileText, Star, Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API    = 'http://localhost:8000/restaurantes';
const COLORS = { primary: '#3b2416', hover: '#5a3d2b', danger: '#dc2626', success: '#16a34a' };

const CATEGORIAS = ['Hambúrgueres','Japonesa','Pizza','Saudável','Mexicana','Frango','Italiana','Brasileira','Árabe','Doces'];

/* ── MODAL CORRIGIDO — sem position:fixed, usa flex overlay normal ── */
const Modal = ({ aberto, onFechar, titulo, children }) => {
  // Bloqueia scroll do body quando modal está aberto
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
          maxWidth: '520px',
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

/* ── CAMPO INPUT ── */
const Campo = ({ label, icon: Icon, name, value, onChange, placeholder, type = 'text', as = 'input' }) => (
  <div>
    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>{label}</label>
    <div style={{ display: 'flex', alignItems: as === 'textarea' ? 'flex-start' : 'center', background: '#f7f6f2', borderRadius: '10px', padding: '0 14px', border: '1.5px solid #e8e4e0', gap: 8 }}>
      {Icon && <Icon size={15} color='#aaa' style={{ flexShrink: 0, marginTop: as === 'textarea' ? 14 : 0 }} />}
      {as === 'textarea' ? (
        <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} rows={3}
          style={{ border: 'none', background: 'transparent', padding: '11px 0', width: '100%', outline: 'none', fontSize: '0.9rem', fontFamily: 'inherit', resize: 'vertical' }} />
      ) : as === 'select' ? (
        <select name={name} value={value} onChange={onChange}
          style={{ border: 'none', background: 'transparent', padding: '11px 0', width: '100%', outline: 'none', fontSize: '0.9rem', fontFamily: 'inherit', cursor: 'pointer' }}>
          <option value=''>Selecione uma categoria</option>
          {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      ) : (
        <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
          style={{ border: 'none', background: 'transparent', padding: '11px 0', width: '100%', outline: 'none', fontSize: '0.9rem', fontFamily: 'inherit' }} />
      )}
    </div>
  </div>
);

/* ── FORMULÁRIO ── */
const FormRestaurante = ({ inicial, onSalvar, onCancelar, loading, erro }) => {
  const vazio = { nome: '', descricao: '', endereco: '', telefone: '', categoria: '', imagem_url: '', avaliacao: '', tempo_entrega: '' };
  const [form, setForm] = useState(inicial || vazio);
  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      avaliacao: form.avaliacao !== '' && form.avaliacao !== null
        ? parseFloat(form.avaliacao)
        : null,
      tempo_entrega: form.tempo_entrega || null,
    };
    onSalvar(payload);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Campo label="Nome do restaurante *" icon={UtensilsCrossed} name="nome"       value={form.nome}       onChange={onChange} placeholder="Ex: Burguer House" />
      <Campo label="Categoria"             icon={Tag}             name="categoria"   value={form.categoria}  onChange={onChange} as="select" />
      <Campo label="Endereço *"            icon={MapPin}          name="endereco"    value={form.endereco}   onChange={onChange} placeholder="Rua, número, bairro" />
      <Campo label="Telefone"              icon={Phone}           name="telefone"    value={form.telefone}   onChange={onChange} placeholder="(11) 99999-9999" />
      <Campo label="URL da imagem"         icon={Image}           name="imagem_url"  value={form.imagem_url} onChange={onChange} placeholder="https://..." />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Campo label="Avaliação (0–5)"  icon={Star}  name="avaliacao"     value={form.avaliacao}     onChange={onChange} placeholder="Ex: 4.8" type="number" />
        <Campo label="Tempo de entrega" icon={Clock} name="tempo_entrega" value={form.tempo_entrega} onChange={onChange} placeholder="Ex: 25–35 min" />
      </div>

      <Campo label="Descrição" icon={FileText} name="descricao" value={form.descricao} onChange={onChange} placeholder="Breve descrição do restaurante" as="textarea" />

      {form.imagem_url && (
        <div style={{ borderRadius: '10px', overflow: 'hidden', height: 120, border: '1.5px solid #e8e4e0' }}>
          <img src={form.imagem_url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => e.target.style.display = 'none'} />
        </div>
      )}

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
            : <><Check size={15} /> Salvar restaurante</>
          }
        </motion.button>
      </div>
    </form>
  );
};

/* ── PÁGINA PRINCIPAL ── */
const AdminRestaurantes = () => {
  const navigate = useNavigate();

  const [restaurantes,  setRestaurantes]  = useState([]);
  const [busca,         setBusca]         = useState('');
  const [loading,       setLoading]       = useState(true);
  const [erroGeral,     setErroGeral]     = useState('');
  const [erroForm,      setErroForm]      = useState('');
  const [loadingForm,   setLoadingForm]   = useState(false);
  const [toast,         setToast]         = useState(null);
  const [modalCriar,    setModalCriar]    = useState(false);
  const [modalEditar,   setModalEditar]   = useState(null);
  const [modalDeletar,  setModalDeletar]  = useState(null);

  const carregarRestaurantes = async () => {
    setLoading(true); setErroGeral('');
    try {
      const res = await fetch(`${API}/`);
      if (!res.ok) throw new Error();
      setRestaurantes(await res.json());
    } catch {
      setErroGeral('Não foi possível carregar. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregarRestaurantes(); }, []);

  const showToast = (msg, tipo = 'success') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCriar = async (form) => {
    setErroForm(''); setLoadingForm(true);
    try {
      const res  = await fetch(`${API}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setErroForm(data.detail || 'Erro ao cadastrar.'); return; }
      setModalCriar(false);
      await carregarRestaurantes();
      showToast('Restaurante cadastrado!');
    } catch {
      setErroForm('Erro ao conectar com o servidor.');
    } finally {
      setLoadingForm(false);
    }
  };

  const handleEditar = async (form) => {
    setErroForm(''); setLoadingForm(true);
    try {
      const res  = await fetch(`${API}/${modalEditar.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setErroForm(data.detail || 'Erro ao atualizar.'); return; }
      setModalEditar(null);
      await carregarRestaurantes();
      showToast('Restaurante atualizado!');
    } catch {
      setErroForm('Erro ao conectar com o servidor.');
    } finally {
      setLoadingForm(false);
    }
  };

  const handleDeletar = async () => {
    setLoadingForm(true);
    try {
      await fetch(`${API}/${modalDeletar.id}`, { method: 'DELETE' });
      setModalDeletar(null);
      await carregarRestaurantes();
      showToast('Restaurante deletado.', 'danger');
    } catch {
      showToast('Erro ao deletar.', 'danger');
    } finally {
      setLoadingForm(false);
    }
  };

  const filtrados = restaurantes.filter(r =>
    r.nome.toLowerCase().includes(busca.toLowerCase()) ||
    (r.categoria || '').toLowerCase().includes(busca.toLowerCase()) ||
    (r.endereco  || '').toLowerCase().includes(busca.toLowerCase())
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
            <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.5rem', margin: 0 }}>Gerenciar Restaurantes</h1>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/admin/usuarios')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
            Usuários
          </button>
          <button onClick={() => navigate('/admin/refeicoes')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
            Refeições
          </button>
          <button onClick={() => navigate('/')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
            ← Site
          </button>
          <motion.button whileTap={{ scale: .97 }} onClick={() => { setErroForm(''); setModalCriar(true); }}
            style={{ background: '#f5c08a', border: 'none', color: COLORS.primary, padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 800, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
            <Plus size={16} /> Novo restaurante
          </motion.button>
        </div>
      </div>

      <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>

        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Total de restaurantes', value: restaurantes.length, color: COLORS.primary, bg: '#f5f0ed' },
            { label: 'Resultado da busca',    value: filtrados.length,    color: '#1a5c38',       bg: '#e8f5ee' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .08 }}
              style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid #ede9e4', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, background: s.bg, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UtensilsCrossed size={20} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.78rem', color: '#888', marginTop: 2 }}>{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* BUSCA */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '16px 20px', border: '1px solid #ede9e4', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Search size={18} color='#aaa' />
          <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar por nome, categoria ou endereço..."
            style={{ border: 'none', outline: 'none', flex: 1, fontSize: '0.95rem', background: 'transparent', fontFamily: 'inherit' }} />
          {busca && <button onClick={() => setBusca('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa' }}><X size={16} /></button>}
          <button onClick={carregarRestaurantes} style={{ background: '#f5f0ed', border: 'none', borderRadius: '8px', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <RefreshCw size={15} color={COLORS.primary} />
          </button>
        </div>

        {erroGeral && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px 20px', color: '#dc2626', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} /> {erroGeral}
          </div>
        )}

        {/* GRID */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#aaa' }}>
            <RefreshCw size={28} style={{ animation: 'spin .8s linear infinite', margin: '0 auto 12px', display: 'block' }} />
            Carregando restaurantes...
          </div>
        ) : filtrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#aaa' }}>
            <UtensilsCrossed size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: .4 }} />
            {busca ? 'Nenhum restaurante encontrado.' : 'Nenhum restaurante cadastrado ainda.'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 20 }}>
            <AnimatePresence>
              {filtrados.map((r, i) => (
                <motion.div key={r.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .95 }} transition={{ delay: i * .05 }}
                  style={{ background: '#fff', borderRadius: '16px', border: '1px solid #ede9e4', overflow: 'hidden', boxShadow: '0 2px 8px rgba(59,36,22,0.06)' }}>

                  <div style={{ height: 140, background: '#f5f0ed', position: 'relative', overflow: 'hidden' }}>
                    {r.imagem_url ? (
                      <img src={r.imagem_url} alt={r.nome} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => { e.target.style.display = 'none'; }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <UtensilsCrossed size={40} color='#d5cfc8' />
                      </div>
                    )}
                    {r.categoria && (
                      <span style={{ position: 'absolute', top: 10, left: 10, background: '#fff', color: COLORS.primary, fontSize: '0.68rem', fontWeight: 800, padding: '4px 10px', borderRadius: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                        {r.categoria}
                      </span>
                    )}
                  </div>

                  <div style={{ padding: '16px' }}>
                    <h3 style={{ fontWeight: 800, fontSize: '1rem', color: '#1a1a1a', marginBottom: 4 }}>{r.nome}</h3>
                    {r.descricao && <p style={{ fontSize: '0.82rem', color: '#888', marginBottom: 10, lineHeight: 1.5 }}>{r.descricao}</p>}

                    <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                      {r.avaliacao && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: '#555' }}>
                          <Star size={12} fill='#f59e0b' color='#f59e0b' /> {r.avaliacao}
                        </span>
                      )}
                      {r.tempo_entrega && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: '#555' }}>
                          <Clock size={12} color={COLORS.primary} /> {r.tempo_entrega}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 14 }}>
                      {r.endereco && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#666' }}>
                          <MapPin size={12} color='#aaa' /> {r.endereco}
                        </div>
                      )}
                      {r.telefone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#666' }}>
                          <Phone size={12} color='#aaa' /> {r.telefone}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <motion.button whileTap={{ scale: .9 }}
                        onClick={() => { setErroForm(''); setModalEditar(r); }}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', background: '#f5f0ed', border: 'none', borderRadius: '10px', cursor: 'pointer', color: COLORS.primary, fontWeight: 700, fontSize: '0.82rem', fontFamily: 'inherit' }}>
                        <Pencil size={14} /> Editar
                      </motion.button>
                      <motion.button whileTap={{ scale: .9 }}
                        onClick={() => setModalDeletar(r)}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', background: '#fef2f2', border: 'none', borderRadius: '10px', cursor: 'pointer', color: COLORS.danger, fontWeight: 700, fontSize: '0.82rem', fontFamily: 'inherit' }}>
                        <Trash2 size={14} /> Deletar
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* MODAIS */}
      <Modal aberto={modalCriar} onFechar={() => setModalCriar(false)} titulo="Novo restaurante">
        <FormRestaurante onSalvar={handleCriar} onCancelar={() => setModalCriar(false)} loading={loadingForm} erro={erroForm} />
      </Modal>

      <Modal aberto={!!modalEditar} onFechar={() => setModalEditar(null)} titulo="Editar restaurante">
        {modalEditar && (
          <FormRestaurante
            inicial={{
              nome:          modalEditar.nome,
              descricao:     modalEditar.descricao     || '',
              endereco:      modalEditar.endereco,
              telefone:      modalEditar.telefone      || '',
              categoria:     modalEditar.categoria     || '',
              imagem_url:    modalEditar.imagem_url    || '',
              avaliacao:     modalEditar.avaliacao     ?? '',
              tempo_entrega: modalEditar.tempo_entrega || '',
            }}
            onSalvar={handleEditar} onCancelar={() => setModalEditar(null)} loading={loadingForm} erro={erroForm}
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
                  Deletar <strong>{modalDeletar.nome}</strong> também vai remover todas as refeições vinculadas.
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
                {loadingForm ? <RefreshCw size={15} style={{ animation: 'spin .8s linear infinite' }} /> : <Trash2 size={15} />}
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

export default AdminRestaurantes;