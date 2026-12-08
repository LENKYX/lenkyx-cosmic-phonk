import React from 'react';

// NEXO v130 — fundo novo e limpo: azul-noite + aurora cyan/violeta (sem fundo de cria!)
export const CosmicSpaceBackdrop: React.FC<{ intense?: boolean; paused?: boolean }> = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{
        background: '#05080f',
        backgroundImage: [
          'radial-gradient(ellipse 75% 50% at 20% 10%, rgba(34,211,238,0.16), transparent 62%)',
          'radial-gradient(ellipse 70% 45% at 85% 15%, rgba(167,139,250,0.14), transparent 62%)',
          'radial-gradient(ellipse 80% 45% at 50% 100%, rgba(129,140,248,0.12), transparent 66%)',
        ].join(', '),
      }}
    />
  );
};
