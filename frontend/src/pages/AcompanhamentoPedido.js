import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Clock, ChefHat, Bike, PackageCheck,
  XCircle, RefreshCw, MapPin, Receipt, ArrowLeft, Star, AlertTriangle
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

const API = 'http://localhost:8000/pedidos';
const COLORS = { primary: '#3b2416', accent: '#f5c08a' };

/* ── DEFINIÇÃO DOS STATUS ────────────────────────── */
const ETAPAS = [
  {
    key:    'pendente',
    label:  'Pedido recebido',
    desc:   'Aguardando confirmação do restaurante',
    Icon:   Receipt,
    color:  '#d97706',
    bg:     '#fef3c7',
  },
  {
    key:    'confirmado',
    label:  'Pedido confirmado',
    desc:   'O restaurante aceitou seu pedido',
    Icon:   CheckCircle,
    color:  '#2563eb',
    bg:     '#dbeafe',
  },
  {
    key:    'em_preparo',
    label:  'Em preparo',
    desc:   'Seu pedido está sendo preparado',
    Icon:   ChefHat,
    color:  '#7c3aed',
    bg:     '#ede9fe',
  },
  {
    key:    'a_caminho',
    label:  'A caminho',
    desc:   'O entregador está indo até você',
    Icon:   Bike,
    color:  '#0891b2',
    bg:     '#cffafe',
  },
  {
    key:    'entregue',
    label:  'Entregue',
    desc:   'Bom apetite!',
    Icon:   PackageCheck,
    color:  '#16a34a',
    bg:     '#dcfce7',
  },
];

const TEMPO_ESTIMADO = {
  pendente:   '40–55 min',
  confirmado: '35–50 min',
  em_preparo: '20–30 min',
  a_caminho:  '10–15 min',
  entregue:   'Entregue!',
  cancelado:  '—',
};

/* ── COMPONENTE PRINCIPAL ────────────────────────── */
const AcompanhamentoPedido = () => {
  const { pedidoId } = useParams();
  const navigate     = useNavigate();

  const [pedido,  setPedido]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro,    setErro]    = useState('');

  const carregarPedido = useCallback(async () => {
    try {
      const res  = await fetch(`${API}/${pedidoId}`);
      if (!res.ok) throw new Error('Pedido não encontrado');
      const data = await res.json();
      setPedido(data);
      setErro('');
    } catch (e) {
      setErro(e.message || 'Erro ao carregar pedido.');
    } finally {
      setLoading(false);
    }
  }, [pedidoId]);

  // Carrega ao montar e atualiza a cada 15 segundos automaticamente
  useEffect(() => {
    carregarPedido();
    const interval = setInterval(carregarPedido, 15000);
    return () => clearInterval(interval);
  }, [carregarPedido]);

  const etapaAtual    = ETAPAS.findIndex(e => e.key === pedido?.status);
  const cancelado     = pedido?.status === 'cancelado';
  const etapaInfo     = ETAPAS[etapaAtual] || ETAPAS[0];

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <RefreshCw size={32} color={COLORS.primary} style={{ animation: 'spin .8s linear infinite', marginBottom: 12 }} />
        <p style={{ color: '#888' }}>Carregando seu pedido...</p>
      </div>
    </div>
  );

  if (erro) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center', maxWidth: 360, padding: 32 }}>
        <AlertTriangle size={40} color='#dc2626' style={{ marginBottom: 16 }} />
        <h2 style={{ fontWeight: 800, marginBottom: 8 }}>Pedido não encontrado</h2>
        <p style={{ color: '#888', marginBottom: 24 }}>{erro}</p>
        <button onClick={() => navigate('/')} style={{ background: COLORS.primary, color: '#fff', border: 'none', padding: '12px 28px', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          Voltar ao início
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f2', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800;9..40,900&display=swap');
        * { box-sizing: border-box; margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.4; } }
      `}</style>

      {/* ── HEADER ── */}
      <div style={{ background: `linear-gradient(135deg, #2a1a0e, ${COLORS.primary})`, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '10px', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <ArrowLeft size={18} color='#fff' />
        </button>
        <div>
          <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600, letterSpacing: '0.08em' }}>ACOMPANHAMENTO</div>
          <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.2rem' }}>Pedido #{pedido?.id}</h1>
        </div>
        <button onClick={carregarPedido} title="Atualizar" style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '10px', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <RefreshCw size={16} color='#fff' />
        </button>
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ── STATUS ATUAL ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={pedido?.status}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            style={{
              background: cancelado ? '#fef2f2' : '#fff',
              borderRadius: '20px',
              padding: '28px 24px',
              border: `2px solid ${cancelado ? '#fecaca' : etapaInfo.bg}`,
              boxShadow: '0 4px 20px rgba(59,36,22,0.08)',
              textAlign: 'center',
            }}
          >
            {cancelado ? (
              <>
                <XCircle size={52} color='#dc2626' style={{ marginBottom: 12 }} />
                <h2 style={{ fontWeight: 900, fontSize: '1.4rem', color: '#dc2626', marginBottom: 6 }}>Pedido cancelado</h2>
                <p style={{ color: '#888', fontSize: '0.9rem' }}>Esse pedido foi cancelado.</p>
              </>
            ) : (
              <>
                {/* Ícone animado */}
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  style={{ width: 72, height: 72, background: etapaInfo.bg, borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}
                >
                  <etapaInfo.Icon size={36} color={etapaInfo.color} />
                </motion.div>

                <h2 style={{ fontWeight: 900, fontSize: '1.4rem', color: '#1a1a1a', marginBottom: 6 }}>{etapaInfo.label}</h2>
                <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: 16 }}>{etapaInfo.desc}</p>

                {/* Tempo estimado */}
                {pedido.status !== 'entregue' && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f5f0ed', borderRadius: '20px', padding: '8px 18px' }}>
                    <Clock size={15} color={COLORS.primary} />
                    <span style={{ fontWeight: 700, fontSize: '0.88rem', color: COLORS.primary }}>
                      Tempo estimado: {TEMPO_ESTIMADO[pedido.status]}
                    </span>
                  </div>
                )}

                {pedido.status === 'entregue' && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#dcfce7', borderRadius: '20px', padding: '8px 20px' }}>
                    <CheckCircle size={16} color='#16a34a' />
                    <span style={{ fontWeight: 700, color: '#16a34a' }}>Pedido entregue com sucesso!</span>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── BARRA DE PROGRESSO ── */}
        {!cancelado && (
          <div style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #ede9e4', boxShadow: '0 2px 8px rgba(59,36,22,0.05)' }}>
            <h3 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1a1a1a', marginBottom: 20 }}>Progresso do pedido</h3>

            <div style={{ position: 'relative' }}>
              {/* Linha de fundo */}
              <div style={{ position: 'absolute', left: 19, top: 20, bottom: 20, width: 2, background: '#f0ece8', zIndex: 0 }} />

              {/* Linha de progresso */}
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(etapaAtual / (ETAPAS.length - 1)) * 100}%` }}
                transition={{ duration: .8, ease: 'easeOut' }}
                style={{ position: 'absolute', left: 19, top: 20, width: 2, background: COLORS.primary, zIndex: 1 }}
              />

              {/* Etapas */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {ETAPAS.map((etapa, i) => {
                  const concluida  = i < etapaAtual;
                  const atual      = i === etapaAtual;
                  const pendenteFut = i > etapaAtual;

                  return (
                    <motion.div
                      key={etapa.key}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * .08 }}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '12px 0', position: 'relative', zIndex: 2 }}
                    >
                      {/* Bolinha */}
                      <div style={{
                        width: 40, height: 40, borderRadius: '12px', flexShrink: 0,
                        background: concluida ? COLORS.primary : atual ? etapa.bg : '#f5f0ed',
                        border: `2px solid ${concluida ? COLORS.primary : atual ? etapa.color : '#e8e4e0'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: atual ? `0 0 0 4px ${etapa.bg}` : 'none',
                        transition: 'all .3s',
                      }}>
                        {concluida
                          ? <CheckCircle size={18} color='#fff' />
                          : <etapa.Icon size={18} color={atual ? etapa.color : '#ccc'} />
                        }
                      </div>

                      {/* Texto */}
                      <div style={{ paddingTop: 8 }}>
                        <div style={{ fontWeight: atual ? 800 : concluida ? 700 : 500, fontSize: '0.92rem', color: pendenteFut ? '#bbb' : '#1a1a1a' }}>
                          {etapa.label}
                          {atual && (
                            <span style={{ marginLeft: 8, background: etapa.bg, color: etapa.color, fontSize: '0.68rem', fontWeight: 800, padding: '2px 8px', borderRadius: '20px', letterSpacing: '0.04em' }}>
                              AGORA
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: pendenteFut ? '#ccc' : '#888', marginTop: 2 }}>
                          {etapa.desc}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── DETALHES DO PEDIDO ── */}
        <div style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #ede9e4', boxShadow: '0 2px 8px rgba(59,36,22,0.05)' }}>
          <h3 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1a1a1a', marginBottom: 16 }}>Detalhes do pedido</h3>

          {/* Endereço */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px', background: '#faf8f6', borderRadius: '12px', marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, background: '#f5f0ed', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <MapPin size={16} color={COLORS.primary} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', marginBottom: 2 }}>ENDEREÇO DE ENTREGA</div>
              <div style={{ fontSize: '0.9rem', color: '#1a1a1a', fontWeight: 500 }}>{pedido?.endereco_entrega}</div>
            </div>
          </div>

          {/* Itens */}
          {pedido?.itens?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', marginBottom: 8 }}>ITENS DO PEDIDO</div>
              {pedido.itens.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < pedido.itens.length - 1 ? '1px solid #f5f0ed' : 'none', fontSize: '0.88rem' }}>
                  <span style={{ color: '#444' }}>{item.quantidade}x Item #{item.refeicao_id}</span>
                  <span style={{ fontWeight: 700, color: '#1a1a1a' }}>R$ {(item.preco_unit * item.quantidade).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Total */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#f5f0ed', borderRadius: '12px' }}>
            <span style={{ fontWeight: 700, color: '#1a1a1a' }}>Total pago</span>
            <span style={{ fontWeight: 900, fontSize: '1.1rem', color: COLORS.primary }}>R$ {pedido?.total?.toFixed(2)}</span>
          </div>

          {pedido?.observacao && (
            <div style={{ marginTop: 12, padding: '12px', background: '#fef3c7', borderRadius: '10px', fontSize: '0.85rem', color: '#92400e' }}>
              <strong>Obs:</strong> {pedido.observacao}
            </div>
          )}
        </div>

        {/* ── AVALIAÇÃO (só aparece se entregue) ── */}
        {pedido?.status === 'entregue' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #ede9e4', textAlign: 'center' }}
          >
            <Star size={28} color='#f59e0b' fill='#f59e0b' style={{ marginBottom: 8 }} />
            <h3 style={{ fontWeight: 800, marginBottom: 6 }}>Como foi seu pedido?</h3>
            <p style={{ color: '#888', fontSize: '0.88rem', marginBottom: 16 }}>Sua avaliação ajuda outros usuários</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
              {[1,2,3,4,5].map(n => (
                <motion.button key={n} whileTap={{ scale: .9 }}
                  style={{ width: 44, height: 44, borderRadius: '12px', border: '1.5px solid #e8e4e0', background: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>
                  ★
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── ATUALIZAÇÃO AUTOMÁTICA ── */}
        {!cancelado && pedido?.status !== 'entregue' && (
          <div style={{ textAlign: 'center', fontSize: '0.78rem', color: '#bbb', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', animation: 'pulse 2s infinite' }} />
            Atualizando automaticamente a cada 15 segundos
          </div>
        )}
      </div>
    </div>
  );
};

export default AcompanhamentoPedido;