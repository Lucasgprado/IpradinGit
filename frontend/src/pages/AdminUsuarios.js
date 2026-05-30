import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Plus, Pencil, Trash2, X, Check,
  Search, AlertTriangle, RefreshCw,
  User, Mail, Phone, FileText, Lock, Eye, EyeOff,
  ShieldCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:8000/usuarios';
const COLORS = { primary: '#3b2416', hover: '#5a3d2b', danger: '#dc2626', success: '#16a34a' };

const getIniciais = (nome) => {
  if (!nome) return '?';
  const p = nome.trim().split(' ');
  return p.length === 1 ? p[0][0].toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
};

/* ── MODAL GENÉRICO ─────────────────────────────── */
const Modal = ({ aberto, onFechar, titulo, children }) => (
  <AnimatePresence>
    {aberto && (
      <>
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onFechar}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 500, backdropFilter: 'blur(4px)' }}
        />
        <motion.div
          initial={{ opacity: 0, scale: .95, y: 20 }}
          animate={{ opacity: 1, scale: 1,   y: 0  }}
          exit={{   opacity: 0, scale: .95, y: 20  }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          style={{
            position: 'fixed', top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)',
            background: '#fff', borderRadius: '20px', padding: '32px',
            width: '100%', maxWidth: '480px', zIndex: 600,
            boxShadow: '0 24px 60px rgba(59,36,22,0.18)',
            maxHeight: '90vh', overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1a1a1a', margin: 0 }}>{titulo}</h2>
            <button onClick={onFechar} style={{ background: '#f5f0ed', border: 'none', borderRadius: '8px', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} color='#666' />
            </button>
          </div>
          {children}
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

/* ── CAMPO DE INPUT ─────────────────────────────── */
const Campo = ({ label, icon: Icon, type = 'text', name, value, onChange, placeholder, extra }) => {
  const [ver, setVer] = useState(false);
  const isSenha = type === 'password';
  return (
    <div>
      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>{label}</label>
      <div style={{ display: 'flex', alignItems: 'center', background: '#f7f6f2', borderRadius: '10px', padding: '0 14px', border: '1.5px solid #e8e4e0' }}>
        {Icon && <Icon size={15} color='#aaa' style={{ flexShrink: 0 }} />}
        <input
          type={isSenha ? (ver ? 'text' : 'password') : type}
          name={name} value={value} onChange={onChange} placeholder={placeholder}
          style={{ border: 'none', background: 'transparent', padding: '11px 10px', width: '100%', outline: 'none', fontSize: '0.9rem', fontFamily: 'inherit' }}
        />
        {isSenha && (
          <button type="button" onClick={() => setVer(v => !v)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 0 }}>
            {ver ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
        {extra}
      </div>
    </div>
  );
};

/* ── FORMULÁRIO DE USUÁRIO ──────────────────────── */
const FormUsuario = ({ inicial, onSalvar, onCancelar, loading, erro, modo }) => {
  const [form, setForm] = useState(inicial || { nome: '', email: '', cpf: '', telefone: '', senha: '' });
  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSalvar(form); }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Campo label="Nome completo"  icon={User}     name="nome"     value={form.nome}     onChange={onChange} placeholder="Nome Completo" />
      <Campo label="E-mail"         icon={Mail}     name="email"    value={form.email}    onChange={onChange} placeholder="email@exemplo.com" type="email" />
      <Campo label="CPF"            icon={FileText} name="cpf"      value={form.cpf}      onChange={onChange} placeholder="000.000.000-00" />
      <Campo label="Telefone"       icon={Phone}    name="telefone" value={form.telefone} onChange={onChange} placeholder="(11) 99999-9999" />
      {modo === 'criar' && (
        <Campo label="Senha" icon={Lock} name="senha" value={form.senha} onChange={onChange} placeholder="Mínimo 6 caracteres" type="password" />
      )}

      {erro && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', fontSize: '0.83rem', color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={14} /> {erro}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <button type="button" onClick={onCancelar}
          style={{ flex: 1, padding: '12px', border: '1.5px solid #e8e4e0', borderRadius: '10px', background: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', fontFamily: 'inherit' }}>
          Cancelar
        </button>
        <motion.button type="submit" disabled={loading} whileTap={{ scale: .97 }}
          style={{ flex: 2, padding: '12px', border: 'none', borderRadius: '10px', background: loading ? '#a0856e' : COLORS.primary, color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: '0.9rem', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {loading ? <><RefreshCw size={15} className="spin" /> Salvando...</> : <><Check size={15} /> {modo === 'criar' ? 'Cadastrar usuário' : 'Salvar alterações'}</>}
        </motion.button>
      </div>
    </form>
  );
};

/* ── PÁGINA PRINCIPAL ───────────────────────────── */
const AdminUsuarios = () => {
  const navigate = useNavigate();

  const [usuarios,    setUsuarios]    = useState([]);
  const [busca,       setBusca]       = useState('');
  const [loading,     setLoading]     = useState(true);
  const [erroGeral,   setErroGeral]   = useState('');
  const [erroForm,    setErroForm]    = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  const [toast,       setToast]       = useState(null);

  // Modais
  const [modalCriar,   setModalCriar]   = useState(false);
  const [modalEditar,  setModalEditar]  = useState(null);  // usuário sendo editado
  const [modalDeletar, setModalDeletar] = useState(null);  // usuário sendo deletado

  // ── BUSCAR TODOS ──────────────────────────────
  const carregarUsuarios = async () => {
    setLoading(true);
    setErroGeral('');
    try {
      const res = await fetch(`${API}/`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUsuarios(data);
    } catch {
      setErroGeral('Não foi possível carregar os usuários. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregarUsuarios(); }, []);

  const showToast = (msg, tipo = 'success') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  // ── CREATE ────────────────────────────────────
  const handleCriar = async (form) => {
    setErroForm(''); setLoadingForm(true);
    try {
      const res = await fetch(`${API}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setErroForm(data.detail || 'Erro ao cadastrar.'); return; }
      setModalCriar(false);
      await carregarUsuarios();
      showToast('Usuário cadastrado com sucesso!');
    } catch { setErroForm('Erro ao conectar com o servidor.'); }
    finally { setLoadingForm(false); }
  };

  // ── UPDATE ────────────────────────────────────
  const handleEditar = async (form) => {
    setErroForm(''); setLoadingForm(true);
    try {
      const res = await fetch(`${API}/${modalEditar.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, senha: form.senha || modalEditar.senha || '(mantida)' }),
      });
      const data = await res.json();
      if (!res.ok) { setErroForm(data.detail || 'Erro ao atualizar.'); return; }
      setModalEditar(null);
      await carregarUsuarios();
      showToast('Usuário atualizado com sucesso!');
    } catch { setErroForm('Erro ao conectar com o servidor.'); }
    finally { setLoadingForm(false); }
  };

  // ── DELETE ────────────────────────────────────
  const handleDeletar = async () => {
    setLoadingForm(true);
    try {
      const res = await fetch(`${API}/${modalDeletar.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setModalDeletar(null);
      await carregarUsuarios();
      showToast('Usuário deletado.', 'danger');
    } catch { showToast('Erro ao deletar usuário.', 'danger'); }
    finally { setLoadingForm(false); }
  };

  // ── FILTRO LOCAL ──────────────────────────────
  const usuariosFiltrados = usuarios.filter(u =>
    u.nome.toLowerCase().includes(busca.toLowerCase()) ||
    u.email.toLowerCase().includes(busca.toLowerCase()) ||
    (u.cpf || '').includes(busca)
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800;9..40,900&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin .8s linear infinite; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: #d5cfc8; border-radius: 3px; }
      `}</style>

      {/* ── HEADER ── */}
      <div style={{ background: `linear-gradient(135deg, #2a1a0e 0%, ${COLORS.primary} 100%)`, padding: '28px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, background: 'rgba(245,192,138,0.15)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245,192,138,0.3)' }}>
            <ShieldCheck size={24} color='#f5c08a' />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 2 }}>PAINEL ADMINISTRATIVO</div>
            <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.5rem', margin: 0 }}>Gerenciar Usuários</h1>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
            ← Voltar ao site
          </button>
          <motion.button whileTap={{ scale: .97 }} onClick={() => { setErroForm(''); setModalCriar(true); }}
            style={{ background: '#f5c08a', border: 'none', color: COLORS.primary, padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 800, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
            <Plus size={16} /> Novo usuário
          </motion.button>
        </div>
      </div>

      <div style={{ padding: '32px 40px', maxWidth: 1100, margin: '0 auto' }}>

        {/* ── CARDS DE STATS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Total de usuários', value: usuarios.length,                          color: COLORS.primary, bg: '#f5f0ed' },
            { label: 'Resultado da busca', value: usuariosFiltrados.length,                color: '#1a5c38',      bg: '#e8f5ee' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .08 }}
              style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid #ede9e4', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, background: s.bg, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Users size={20} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.78rem', color: '#888', marginTop: 2 }}>{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── BARRA DE BUSCA ── */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '16px 20px', border: '1px solid #ede9e4', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Search size={18} color='#aaa' />
          <input
            value={busca} onChange={e => setBusca(e.target.value)}
            placeholder="Buscar por nome, e-mail ou CPF..."
            style={{ border: 'none', outline: 'none', flex: 1, fontSize: '0.95rem', background: 'transparent', fontFamily: 'inherit' }}
          />
          {busca && <button onClick={() => setBusca('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa' }}><X size={16} /></button>}
          <button onClick={carregarUsuarios} title="Atualizar lista"
            style={{ background: '#f5f0ed', border: 'none', borderRadius: '8px', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <RefreshCw size={15} color={COLORS.primary} />
          </button>
        </div>

        {/* ── ESTADO DE ERRO GERAL ── */}
        {erroGeral && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px 20px', color: '#dc2626', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} /> {erroGeral}
          </div>
        )}

        {/* ── TABELA ── */}
        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #ede9e4', overflow: 'hidden' }}>

          {/* Cabeçalho da tabela */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1.2fr auto', gap: 16, padding: '14px 24px', background: '#faf8f6', borderBottom: '1px solid #ede9e4', fontSize: '0.75rem', fontWeight: 700, color: '#888', letterSpacing: '0.06em' }}>
            <span>USUÁRIO</span>
            <span>E-MAIL</span>
            <span>CPF</span>
            <span>CADASTRO</span>
            <span>AÇÕES</span>
          </div>

          {/* Linhas */}
          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#aaa' }}>
              <RefreshCw size={28} className="spin" style={{ margin: '0 auto 12px', display: 'block' }} />
              Carregando usuários...
            </div>
          ) : usuariosFiltrados.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#aaa' }}>
              <Users size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: .4 }} />
              {busca ? 'Nenhum usuário encontrado para essa busca.' : 'Nenhum usuário cadastrado ainda.'}
            </div>
          ) : (
            <AnimatePresence>
              {usuariosFiltrados.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: i * .04 }}
                  style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1.2fr auto', gap: 16, padding: '16px 24px', borderBottom: '1px solid #f5f0ed', alignItems: 'center' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#faf8f6'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Nome + avatar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '10px', background: `linear-gradient(135deg, ${COLORS.primary}, #7a3f28)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f5c08a', fontWeight: 800, fontSize: '0.78rem', flexShrink: 0 }}>
                      {getIniciais(u.nome)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a1a1a' }}>{u.nome}</div>
                      <div style={{ fontSize: '0.75rem', color: '#888' }}>{u.telefone || '—'}</div>
                    </div>
                  </div>

                  {/* Email */}
                  <span style={{ fontSize: '0.88rem', color: '#555' }}>{u.email}</span>

                  {/* CPF */}
                  <span style={{ fontSize: '0.85rem', color: '#777', fontFamily: 'monospace' }}>{u.cpf}</span>

                  {/* Data */}
                  <span style={{ fontSize: '0.82rem', color: '#999' }}>
                    {u.data_criacao ? new Date(u.data_criacao).toLocaleDateString('pt-BR') : '—'}
                  </span>

                  {/* Ações */}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <motion.button whileTap={{ scale: .9 }}
                      onClick={() => { setErroForm(''); setModalEditar(u); }}
                      title="Editar"
                      style={{ width: 34, height: 34, background: '#f5f0ed', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Pencil size={14} color={COLORS.primary} />
                    </motion.button>
                    <motion.button whileTap={{ scale: .9 }}
                      onClick={() => setModalDeletar(u)}
                      title="Deletar"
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

      {/* ── MODAL: CRIAR ── */}
      <Modal aberto={modalCriar} onFechar={() => setModalCriar(false)} titulo="Novo usuário">
        <FormUsuario
          modo="criar"
          onSalvar={handleCriar}
          onCancelar={() => setModalCriar(false)}
          loading={loadingForm}
          erro={erroForm}
        />
      </Modal>

      {/* ── MODAL: EDITAR ── */}
      <Modal aberto={!!modalEditar} onFechar={() => setModalEditar(null)} titulo="Editar usuário">
        {modalEditar && (
          <FormUsuario
            modo="editar"
            inicial={{ nome: modalEditar.nome, email: modalEditar.email, cpf: modalEditar.cpf, telefone: modalEditar.telefone || '', senha: '' }}
            onSalvar={handleEditar}
            onCancelar={() => setModalEditar(null)}
            loading={loadingForm}
            erro={erroForm}
          />
        )}
      </Modal>

      {/* ── MODAL: CONFIRMAR DELETAR ── */}
      <Modal aberto={!!modalDeletar} onFechar={() => setModalDeletar(null)} titulo="Confirmar exclusão">
        {modalDeletar && (
          <div>
            <div style={{ background: '#fef2f2', borderRadius: '12px', padding: '16px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <AlertTriangle size={20} color={COLORS.danger} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, color: '#1a1a1a', marginBottom: 4 }}>Tem certeza?</div>
                <div style={{ fontSize: '0.88rem', color: '#666' }}>
                  Você está prestes a deletar o usuário <strong>{modalDeletar.nome}</strong>. Essa ação não pode ser desfeita.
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
                {loadingForm ? <RefreshCw size={15} className="spin" /> : <Trash2 size={15} />}
                {loadingForm ? 'Deletando...' : 'Sim, deletar'}
              </motion.button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── TOAST ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            style={{
              position: 'fixed', bottom: 28, right: 28, zIndex: 700,
              background: toast.tipo === 'danger' ? COLORS.danger : COLORS.success,
              color: '#fff', padding: '14px 20px', borderRadius: '12px',
              fontWeight: 700, fontSize: '0.9rem',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              display: 'flex', alignItems: 'center', gap: 10,
            }}
          >
            {toast.tipo === 'danger' ? <Trash2 size={16} /> : <Check size={16} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUsuarios;