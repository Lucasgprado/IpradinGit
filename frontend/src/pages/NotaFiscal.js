import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Printer, CheckCircle, MapPin, CreditCard, Package, Hash } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

const API = 'http://localhost:8000/pedidos';
const COLORS = { primary: '#3b2416' };

const FORMA_PAGAMENTO_LABELS = {
  pix:         'PIX',
  credito:     'Cartão de Crédito',
  debito:      'Cartão de Débito',
  dinheiro:    'Dinheiro',
  vale_refeicao: 'Vale Refeição',
};

const NotaFiscal = () => {
  const { pedidoId } = useParams();
  const navigate     = useNavigate();
  const printRef     = useRef();

  const [pedido,  setPedido]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro,    setErro]    = useState('');

  useEffect(() => {
    fetch(`${API}/${pedidoId}`)
      .then(r => {
        if (!r.ok) throw new Error('Pedido não encontrado');
        return r.json();
      })
      .then(d => setPedido(d))
      .catch(e => setErro(e.message))
      .finally(() => setLoading(false));
  }, [pedidoId]);

  const handleImprimir = () => window.print();

  const formatarData = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const subtotal    = pedido?.itens?.reduce((s, i) => s + i.preco_unit * i.quantidade, 0) ?? 0;
  const frete       = pedido?.frete     ?? 0;
  const formaPgto   = pedido?.forma_pagamento
    ? (FORMA_PAGAMENTO_LABELS[pedido.forma_pagamento] || pedido.forma_pagamento)
    : 'Não informado';

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <p style={{ color: '#888' }}>Carregando nota fiscal...</p>
    </div>
  );

  if (erro) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ color: '#dc2626', marginBottom: 8 }}>Erro</h2>
        <p style={{ color: '#888', marginBottom: 20 }}>{erro}</p>
        <button onClick={() => navigate('/')} style={{ background: COLORS.primary, color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>
          Voltar ao início
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,700;9..40,800;9..40,900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
          .nota-container { box-shadow: none !important; border: none !important; }
        }
      `}</style>

      {/* Header — não imprime */}
      <div className="no-print" style={{ background: `linear-gradient(135deg, #2a1a0e, ${COLORS.primary})`, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={() => navigate(-1)}
          style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '10px', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <ArrowLeft size={18} color='#fff' />
        </button>
        <div>
          <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: '0.1em' }}>DOCUMENTO FISCAL</div>
          <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.2rem' }}>Nota Fiscal — Pedido #{pedido?.id}</h1>
        </div>
        <button onClick={handleImprimir}
          className="no-print"
          style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '10px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '0.88rem' }}>
          <Printer size={16} /> Imprimir
        </button>
      </div>

      {/* Nota */}
      <div style={{ maxWidth: 680, margin: '32px auto', padding: '0 16px 60px' }}>
        <motion.div
          className="nota-container"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          ref={printRef}
          style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 4px 24px rgba(59,36,22,0.1)', border: '1px solid #ede9e4' }}
        >
          {/* Topo da nota */}
          <div style={{ background: `linear-gradient(135deg, #2a1a0e, ${COLORS.primary})`, padding: '32px 32px 24px', textAlign: 'center', color: '#fff' }}>
            <img src="/images/logo.png" alt="Logo" style={{ height: 50, objectFit: 'contain', marginBottom: 12 }} onError={e => e.target.style.display = 'none'} />
            <h2 style={{ fontWeight: 900, fontSize: '1.3rem', marginBottom: 4 }}>NOTA FISCAL ELETRÔNICA</h2>
            <p style={{ fontSize: '0.82rem', opacity: 0.65 }}>Documento de registro de compra — IPradin Delivery</p>
          </div>

          {/* Número e data */}
          <div style={{ display: 'flex', gap: 1, background: '#f5f0ed' }}>
            <div style={{ flex: 1, background: '#fff', padding: '16px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#888', letterSpacing: '0.1em', marginBottom: 4 }}>Nº DO PEDIDO</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: COLORS.primary }}>#{pedido?.id?.toString().padStart(6, '0')}</div>
            </div>
            <div style={{ flex: 1, background: '#fff', padding: '16px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#888', letterSpacing: '0.1em', marginBottom: 4 }}>DATA DE EMISSÃO</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1a1a1a' }}>{formatarData(pedido?.data_criacao)}</div>
            </div>
            <div style={{ flex: 1, background: '#fff', padding: '16px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#888', letterSpacing: '0.1em', marginBottom: 4 }}>STATUS</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#dcfce7', borderRadius: '20px', padding: '4px 12px' }}>
                <CheckCircle size={13} color='#16a34a' />
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#16a34a', textTransform: 'capitalize' }}>
                  {pedido?.status?.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Endereço de entrega */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, background: '#f5f0ed', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={15} color={COLORS.primary} />
                </div>
                <span style={{ fontWeight: 800, fontSize: '0.88rem', color: '#1a1a1a', letterSpacing: '0.04em' }}>ENDEREÇO DE ENTREGA</span>
              </div>
              <div style={{ background: '#faf8f6', borderRadius: '12px', padding: '14px 18px', fontSize: '0.9rem', color: '#444', border: '1px solid #f0ece8' }}>
                {pedido?.endereco_entrega || '—'}
              </div>
            </div>

            {/* Forma de pagamento e frete */}
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1, background: '#faf8f6', borderRadius: '12px', padding: '14px 18px', border: '1px solid #f0ece8' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <CreditCard size={14} color='#888' />
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#888', letterSpacing: '0.08em' }}>FORMA DE PAGAMENTO</span>
                </div>
                <span style={{ fontWeight: 800, color: '#1a1a1a', fontSize: '0.92rem' }}>{formaPgto}</span>
              </div>
              <div style={{ flex: 1, background: '#faf8f6', borderRadius: '12px', padding: '14px 18px', border: '1px solid #f0ece8' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <Package size={14} color='#888' />
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#888', letterSpacing: '0.08em' }}>TAXA DE ENTREGA</span>
                </div>
                <span style={{ fontWeight: 800, color: frete === 0 ? '#16a34a' : '#1a1a1a', fontSize: '0.92rem' }}>
                  {frete === 0 ? 'Grátis' : `R$ ${frete.toFixed(2)}`}
                </span>
              </div>
            </div>

            {/* Itens */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, background: '#f5f0ed', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Hash size={15} color={COLORS.primary} />
                </div>
                <span style={{ fontWeight: 800, fontSize: '0.88rem', color: '#1a1a1a', letterSpacing: '0.04em' }}>ITENS DO PEDIDO</span>
              </div>

              <div style={{ border: '1px solid #f0ece8', borderRadius: '12px', overflow: 'hidden' }}>
                {/* Cabeçalho */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 90px', background: '#f5f0ed', padding: '10px 16px', fontSize: '0.72rem', fontWeight: 800, color: '#888', letterSpacing: '0.08em' }}>
                  <span>ITEM</span>
                  <span style={{ textAlign: 'center' }}>QTDE</span>
                  <span style={{ textAlign: 'right' }}>UNIT.</span>
                  <span style={{ textAlign: 'right' }}>TOTAL</span>
                </div>

                {/* Linhas */}
                {pedido?.itens?.length > 0 ? pedido.itens.map((item, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 90px', padding: '12px 16px', borderTop: '1px solid #f5f0ed', fontSize: '0.88rem', alignItems: 'center', background: i % 2 === 0 ? '#fff' : '#fdfcfb' }}>
                    <span style={{ fontWeight: 600, color: '#1a1a1a' }}>
                      {item.nome || `Item #${item.refeicao_id}`}
                    </span>
                    <span style={{ textAlign: 'center', color: '#555' }}>{item.quantidade}</span>
                    <span style={{ textAlign: 'right', color: '#555' }}>R$ {item.preco_unit.toFixed(2)}</span>
                    <span style={{ textAlign: 'right', fontWeight: 700, color: '#1a1a1a' }}>R$ {(item.preco_unit * item.quantidade).toFixed(2)}</span>
                  </div>
                )) : (
                  <div style={{ padding: '16px', textAlign: 'center', color: '#aaa', fontSize: '0.85rem' }}>
                    Nenhum item registrado
                  </div>
                )}
              </div>
            </div>

            {/* Totalizador */}
            <div style={{ background: '#faf8f6', borderRadius: '14px', padding: '20px', border: '1px solid #f0ece8' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#555', marginBottom: 8 }}>
                <span>Subtotal dos itens</span>
                <span>R$ {subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#555', marginBottom: 12, paddingBottom: 12, borderBottom: '1px dashed #e0dbd6' }}>
                <span>Taxa de entrega</span>
                <span style={{ color: frete === 0 ? '#16a34a' : '#555' }}>
                  {frete === 0 ? 'Grátis' : `R$ ${frete.toFixed(2)}`}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: '1.1rem', color: COLORS.primary }}>
                <span>TOTAL</span>
                <span>R$ {pedido?.total?.toFixed(2)}</span>
              </div>
            </div>

            {/* Observação */}
            {pedido?.observacao && (
              <div style={{ background: '#fef3c7', borderRadius: '12px', padding: '14px 18px', fontSize: '0.85rem', color: '#92400e', border: '1px solid #fde68a' }}>
                <strong>Observação:</strong> {pedido.observacao}
              </div>
            )}

            {/* Rodapé da nota */}
            <div style={{ textAlign: 'center', paddingTop: 8, borderTop: '1px dashed #e0dbd6' }}>
              <p style={{ fontSize: '0.78rem', color: '#bbb', lineHeight: 1.6 }}>
                IPradin Delivery — Documento gerado eletronicamente<br />
                Pedido #{pedido?.id} • Emitido em {formatarData(pedido?.data_criacao)}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Botões — não imprimem */}
        <div className="no-print" style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'center' }}>
          <button onClick={() => navigate(`/pedido/${pedidoId}`)}
            style={{ background: '#fff', color: COLORS.primary, border: `2px solid ${COLORS.primary}`, padding: '12px 24px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.92rem' }}>
            Ver acompanhamento
          </button>
          <button onClick={handleImprimir}
            style={{ background: COLORS.primary, color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Printer size={16} /> Imprimir / Salvar PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotaFiscal;