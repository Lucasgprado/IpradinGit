import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);

  // Ao carregar o app, verifica se já tinha alguém logado
  useEffect(() => {
    const salvo = localStorage.getItem('ipradin_usuario');
    if (salvo) setUsuario(JSON.parse(salvo));
  }, []);

  const login = (dadosUsuario) => {
    setUsuario(dadosUsuario);
    localStorage.setItem('ipradin_usuario', JSON.stringify(dadosUsuario));
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem('ipradin_usuario');
  };

  // Pega só o primeiro nome para exibir no Navbar
  const primeiroNome = usuario?.nome?.split(' ')[0] || null;

  return (
    <AuthContext.Provider value={{ usuario, login, logout, primeiroNome }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);