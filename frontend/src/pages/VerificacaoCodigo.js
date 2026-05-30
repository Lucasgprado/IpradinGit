import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mail, RefreshCw, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COLORS = { primary: '#3b2416', hover: '#5a3d2b' };

const VerificacaoCodigo = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();

  // Dados vindos da tela de login via state de navegação
  const dadosUsuario = location.state?.usuario || null;
  const emailDestino = location.state?.email   || 'seu e-mail';

  const [digitos,   setDigitos]   = useState(['', '', '', '', '', '']);
  const [erro,      setErro]      = useState('');
  const [loading,   setLoading]   = useState(false);
  const [sucesso,   setSucesso]   = useState(false);
  const [reenvios,  setReenvios]  = useState(0);
  const [countdown, setCountdown] = useState(0);

  const inputs = useRef([]);

  // Countdown para reenvio
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const focarProximo = (index, valor) => {
    if (valor && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleChange = (index, valor) => {
    if (!/^\d?$/.test(valor)) return; // só número ou vazio
    setErro('');
    const novos = [...digitos];
    novos[index] = valor;
    setDigitos(novos);
    focarProximo(index, valor);
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digitos[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const texto = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (texto.length === 6) {
      setDigitos(texto.split(''));
      inputs.current[5]?.focus();
    }
  };

  const verificarCodigo = async () => {
    const codigo = digitos.join('');
    if (codigo.length < 6) {
      setErro('Digite os 6 dígitos do código.');
      return;
    }

    setLoading(true);
    setErro('');

    // Simula verificação (aceita qualquer código de 6 dígitos)
    await new Promise(r => setTimeout(r, 900));

    setSucesso(true);

    // Se veio com dados do usuário, faz login direto
    setTimeout(() => {
      if (dadosUsuario) {
        login(dadosUsuario);
        navigate('/');
      } else {
        navigate('/login');
      }
    }, 1500);

    setLoading(false);
  };

  const reenviarCodigo = () => {
    setReenvios(r => r + 1);
    setCountdown(30);
    setDigitos(['', '', '', '', '', '']);
    setErro('');
    inputs.current[0]?.focus();
  };

  const codigoCompleto = digitos.every(d => d !== '');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f7f7f7', fontFamily: 'Arial, sans-serif', alignItems: 'center', justifyContent: 'center' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,700;9..40,800&display=swap');
        * { box-sizing: border-box; }
        .digit-input {
          width: 48px; height: 58px;
          border: 2px solid #e0dbd6;
          border-radius: 12px;
          font-size: 1.6rem;
          font-weight: 800;
          text-align: center;
          outline: none;
          background: #fff;
          color: #3b2416;
          transition: border .15s, box-shadow .15s;
          font-family: inherit;
        }
        .digit-input:focus {
          border-color: #3b2416;
          box-shadow: 0 0 0 3px rgba(59,36,22,0.12);
        }
        .digit-input.filled {
          border-color: #3b2416;
          background: #faf6f3;
        }
      `}</style>

      {/* Botão Voltar */}
      <button onClick={() => navigate('/login')}
        style={{ position: 'absolute', top: 20, left: 20, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, color: COLORS.primary, fontWeight: 'bold' }}>
        <ArrowLeft size={20} /> Voltar
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ background: '#fff', padding: '44px 36px', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', width: '100%', maxWidth: 420, textAlign: 'center' }}
      >
        {/* Ícone */}
        <div style={{ width: 64, height: 64, background: '#f5f0ed', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          {sucesso
            ? <CheckCircle size={32} color='#16a34a' />
            : <Mail size={32} color={COLORS.primary} />
          }
        </div>

        <h2 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1a1a1a', marginBottom: 8 }}>
          {sucesso ? 'Código verificado!' : 'Verificação de segurança'}
        </h2>

        {!sucesso && (
          <>
            <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: 6, lineHeight: 1.5 }}>
              Enviamos um código de 6 dígitos para
            </p>
            <p style={{ color: COLORS.primary, fontWeight: 700, fontSize: '0.9rem', marginBottom: 28 }}>
              {emailDestino}
            </p>

            {/* Campos dos dígitos */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 24 }} onPaste={handlePaste}>
              {digitos.map((d, i) => (
                <input
                  key={i}
                  ref={el => inputs.current[i] = el}
                  className={`digit-input${d ? ' filled' : ''}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            {/* Erro */}
            <AnimatePresence>
              {erro && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', fontSize: '0.84rem', color: '#dc2626', marginBottom: 16 }}
                >
                  {erro}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Botão verificar */}
            <motion.button
              whileHover={{ backgroundColor: COLORS.hover }}
              whileTap={{ scale: 0.98 }}
              onClick={verificarCodigo}
              disabled={loading || !codigoCompleto}
              style={{
                width: '100%', padding: '14px',
                background: codigoCompleto && !loading ? COLORS.primary : '#c5b3a8',
                color: '#fff', border: 'none', borderRadius: '10px',
                fontSize: '1rem', fontWeight: 700,
                cursor: codigoCompleto && !loading ? 'pointer' : 'not-allowed',
                marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {loading
                ? <><RefreshCw size={16} style={{ animation: 'spin .8s linear infinite' }} /> Verificando...</>
                : 'Verificar código'
              }
            </motion.button>

            {/* Reenviar */}
            <div style={{ fontSize: '0.85rem', color: '#888' }}>
              Não recebeu o código?{' '}
              {countdown > 0 ? (
                <span style={{ color: '#aaa' }}>Reenviar em {countdown}s</span>
              ) : (
                <span
                  onClick={reenviarCodigo}
                  style={{ color: COLORS.primary, fontWeight: 700, cursor: 'pointer' }}
                >
                  Reenviar código
                </span>
              )}
            </div>

            {reenvios > 0 && (
              <p style={{ fontSize: '0.78rem', color: '#22c55e', marginTop: 8 }}>
                ✓ Código reenviado!
              </p>
            )}
          </>
        )}

        {sucesso && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: 8 }}>
              Identidade confirmada com sucesso.
            </p>
            <p style={{ color: '#22c55e', fontWeight: 700, fontSize: '0.88rem' }}>
              Redirecionando...
            </p>
          </motion.div>
        )}
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default VerificacaoCodigo;