import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [itens, setItens] = useState([]);
  const [restauranteAtivo, setRestauranteAtivo] = useState(null);

  const adicionarItem = (item, restaurante) => {
    // Se mudou de restaurante, limpa o carrinho
    if (restauranteAtivo && restauranteAtivo.id !== restaurante.id) {
      if (!window.confirm(`Seu carrinho tem itens de "${restauranteAtivo.nome}". Deseja limpar e começar novo pedido?`)) {
        return false;
      }
      setItens([]);
    }
    setRestauranteAtivo(restaurante);
    setItens(prev => {
      const existe = prev.find(i => i.id === item.id);
      if (existe) return prev.map(i => i.id === item.id ? { ...i, qtd: i.qtd + 1 } : i);
      return [...prev, { ...item, qtd: 1 }];
    });
    return true;
  };

  const removerItem = (id) => {
    setItens(prev => {
      const existe = prev.find(i => i.id === id);
      if (existe?.qtd === 1) {
        const novos = prev.filter(i => i.id !== id);
        if (novos.length === 0) setRestauranteAtivo(null);
        return novos;
      }
      return prev.map(i => i.id === id ? { ...i, qtd: i.qtd - 1 } : i);
    });
  };

  const limparCarrinho = () => {
    setItens([]);
    setRestauranteAtivo(null);
  };

  const totalItens    = itens.reduce((s, i) => s + i.qtd, 0);
  const totalValor    = itens.reduce((s, i) => s + i.preco * i.qtd, 0);
  const qtdItem = (id) => itens.find(i => i.id === id)?.qtd || 0;

  return (
    <CartContext.Provider value={{
      itens, restauranteAtivo,
      adicionarItem, removerItem, limparCarrinho,
      totalItens, totalValor, qtdItem,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);