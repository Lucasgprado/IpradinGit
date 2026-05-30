import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Phone, FileText, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ nome: '', email: '', senha: '', cpf: '', telefone: '' });
  const [verSenha, setVerSenha] = useState(false);
  const [erro,     setErro]     = useState('');
  const [loading,  setLoading]  = useState(false);

  const colors = { primary: '#3b2416', hover: '#5a3d2b', gray: '#717171' };

  const handleChange = (e) => {
    setErro('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ── LOGIN COM GOOGLE ──────────────────────────────
  const loginGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // Busca dados do perfil Google
        const perfil = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        }).then(r => r.json());

        // Tenta cadastrar via API (se já existir, tudo bem — faz login)
        await fetch('http://localhost:8000/usuarios/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome:     perfil.name,
            email:    perfil.email,
            senha:    perfil.sub,      // usa o ID Google como senha
            cpf:      perfil.sub.slice(0, 11).padEnd(11, '0'),
            telefone: '',
          }),
        });

        // Se já existe (400), faz login normal com a senha Google
        const loginRes = await fetch('http://localhost:8000/usuarios/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: perfil.email, senha: perfil.sub }),
        });

        const data = await loginRes.json();
        if (loginRes.ok) {
          login(data.usuario);
          navigate('/');
        } else {
          setErro('Erro ao autenticar com Google.');
        }
      } catch {
        setErro('Erro ao conectar com Google.');
      } finally {
        setLoading(false);
      }
    },
    onError: () => setErro('Login com Google cancelado.'),
  });

  const handleRegister = async (e) => {
    e.preventDefault();
    setErro('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/usuarios/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) { setErro(data.detail || 'Erro ao criar conta.'); return; }

      const resLogin = await fetch('http://localhost:8000/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, senha: formData.senha }),
      });
      const dataLogin = await resLogin.json();
      if (resLogin.ok) { login(dataLogin.usuario); navigate('/'); }
      else navigate('/login');
    } catch {
      setErro('Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle  = { border: 'none', background: 'transparent', padding: '15px 10px', width: '100%', outline: 'none', fontSize: '1rem' };
  const wrapStyle   = { display: 'flex', alignItems: 'center', background: '#f5f5f5', borderRadius: '8px', padding: '0 15px' };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#f7f7f7', fontFamily: 'Arial, sans-serif', padding: '40px 0' }}>
      <button onClick={() => navigate('/login')}
        style={{ position: 'absolute', top: '20px', left: '20px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', color: colors.primary, fontWeight: 'bold' }}>
        <ArrowLeft size={20} /> Voltar para Login
      </button>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: '100%', maxWidth: '450px' }}>

          <div style={{ textAlign: 'center', marginBottom: '25px' }}>
            <img src="/images/logo.png" alt="IPradin Logo" style={{ height: '60px', objectFit: 'contain', marginBottom: '10px' }}
              onError={e => e.target.style.display = 'none'} />
            <h1 style={{ color: colors.primary, fontSize: '1.5rem', margin: '0 0 5px 0' }}>Criar Conta</h1>
            <p style={{ color: colors.gray, margin: 0 }}>Junte-se a nós</p>
          </div>

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={wrapStyle}><User size={20} color="#a0a0a0" /><input name="nome"     type="text"     placeholder="Nome Completo"          required onChange={handleChange} style={inputStyle} /></div>
            <div style={wrapStyle}><FileText size={20} color="#a0a0a0" /><input name="cpf" type="text"     placeholder="CPF (000.000.000-00)"   required onChange={handleChange} style={inputStyle} /></div>
            <div style={wrapStyle}><Phone size={20} color="#a0a0a0" /><input name="telefone" type="text"   placeholder="Telefone"                         onChange={handleChange} style={inputStyle} /></div>
            <div style={wrapStyle}><Mail size={20} color="#a0a0a0" /><input name="email"   type="email"   placeholder="E-mail"                  required onChange={handleChange} style={inputStyle} /></div>
            <div style={wrapStyle}>
              <Lock size={20} color="#a0a0a0" />
              <input name="senha" type={verSenha ? 'text' : 'password'} placeholder="Senha" required onChange={handleChange} style={inputStyle} />
              <button type="button" onClick={() => setVerSenha(v => !v)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#a0a0a0', padding: 0, display: 'flex' }}>
                {verSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {erro && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#dc2626' }}>
                {erro}
              </motion.div>
            )}

            <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
              style={{ background: loading ? '#a0856e' : colors.primary, color: '#fff', border: 'none', padding: '15px', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '10px' }}>
              {loading ? 'Cadastrando...' : 'Cadastrar'}
            </motion.button>
          </form>

          {/* Login social */}
          <div style={{ marginTop: '25px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
            <p style={{ textAlign: 'center', color: colors.gray, fontSize: '0.9rem', marginBottom: '15px' }}>Ou cadastre-se com</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => loginGoogle()}
                disabled={loading}
                style={{ flex: 1, padding: '12px', border: '1px solid #ccc', background: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#db4a39', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#db4a39" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#4285F4" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#34A853" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Google
              </button>
              <button style={{ flex: 1, padding: '12px', border: '1px solid #ccc', background: '#fff', borderRadius: '8px', cursor: 'not-allowed', fontWeight: 'bold', color: '#aaa' }}>
                Facebook
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px', color: colors.gray }}>
            Já tem conta?{' '}
            <span onClick={() => navigate('/login')} style={{ color: colors.primary, fontWeight: 'bold', cursor: 'pointer' }}>Entrar</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;