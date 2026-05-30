import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email,    setEmail]    = useState('');
  const [senha,    setSenha]    = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [erro,     setErro]     = useState('');
  const [loading,  setLoading]  = useState(false);

  const colors = { primary: '#3b2416', hover: '#5a3d2b', gray: '#717171' };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErro(data.detail || 'E-mail ou senha incorretos.');
        return;
      }

      // Redireciona para verificação de código de 6 dígitos (item 8)
      // Passa o usuário e e-mail via state — VerificacaoCodigo fará o login após verificar
      navigate('/verificar-codigo', {
        state: { usuario: data.usuario, email: email },
      });

    } catch (err) {
      setErro('Erro ao conectar com o servidor. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const loginGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const perfil = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        }).then(r => r.json());

        const loginRes = await fetch('http://localhost:8000/usuarios/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: perfil.email, senha: perfil.sub }),
        });
        const data = await loginRes.json();
        if (loginRes.ok) { login(data.usuario); navigate('/'); }
        else setErro('Conta Google não encontrada. Cadastre-se primeiro.');
      } catch {
        setErro('Erro ao autenticar com Google.');
      } finally {
        setLoading(false);
      }
    },
    onError: () => setErro('Login com Google cancelado.'),
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#f7f7f7', fontFamily: 'Arial, sans-serif' }}>

      {/* Botão Voltar */}
      <button
        onClick={() => navigate('/')}
        style={{ position: 'absolute', top: '20px', left: '20px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', color: colors.primary, fontWeight: 'bold' }}
      >
        <ArrowLeft size={20} /> Voltar
      </button>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px' }}
        >
          {/* Logo + título */}
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <img src="/images/logo.png" alt="IPradin Logo" style={{ height: '70px', objectFit: 'contain', marginBottom: '10px' }} />
            <p style={{ color: colors.gray, margin: 0 }}>Que bom ver você de novo!</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

            {/* E-mail */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#f5f5f5', borderRadius: '8px', padding: '0 15px' }}>
              <Mail size={20} color="#a0a0a0" />
              <input
                type="email" placeholder="E-mail" required
                value={email} onChange={(e) => { setErro(''); setEmail(e.target.value); }}
                style={{ border: 'none', background: 'transparent', padding: '15px 10px', width: '100%', outline: 'none', fontSize: '1rem' }}
              />
            </div>

            {/* Senha */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#f5f5f5', borderRadius: '8px', padding: '0 15px' }}>
              <Lock size={20} color="#a0a0a0" />
              <input
                type={verSenha ? 'text' : 'password'} placeholder="Senha" required
                value={senha} onChange={(e) => { setErro(''); setSenha(e.target.value); }}
                style={{ border: 'none', background: 'transparent', padding: '15px 10px', width: '100%', outline: 'none', fontSize: '1rem' }}
              />
              <button type="button" onClick={() => setVerSenha(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#a0a0a0', padding: 0, display: 'flex' }}>
                {verSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Mensagem de erro */}
            {erro && (
              <motion.div
                initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#dc2626' }}
              >
                {erro}
              </motion.div>
            )}

            <motion.button
              whileHover={{ backgroundColor: colors.hover }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              style={{ background: loading ? '#a0856e' : colors.primary, color: '#fff', border: 'none', padding: '15px', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '10px' }}
            >
              {loading ? 'Verificando...' : 'Entrar'}
            </motion.button>
          </form>

          {/* Divisor */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#e8e4e0' }} />
            <span style={{ fontSize: '0.8rem', color: '#aaa' }}>ou</span>
            <div style={{ flex: 1, height: 1, background: '#e8e4e0' }} />
          </div>

          {/* Botão Google */}
          <button
            onClick={() => loginGoogle()}
            style={{ width: '100%', padding: '12px', border: '1.5px solid #e0dbd6', borderRadius: '8px', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: '0.95rem', fontWeight: 600, color: '#444' }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
              <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"/>
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"/>
            </svg>
            Entrar com Google
          </button>

          <div style={{ textAlign: 'center', marginTop: '20px', color: colors.gray }}>
            Novo no IPradin?{' '}
            <span onClick={() => navigate('/register')} style={{ color: colors.primary, fontWeight: 'bold', cursor: 'pointer' }}>
              Criar conta
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;