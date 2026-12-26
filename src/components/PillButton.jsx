import React from 'react';
import { ArrowUpRight, Plus, Check } from 'lucide-react';

export default function PillButton({
  children,
  onClick,
  variant = 'kumkum', // 'kumkum' | 'white' | 'outline' | 'dark'
  icon = 'arrow',     // 'arrow' | 'plus' | 'none'
  added = false,
  className = '',
  disabled = false,
  type = 'button',
}) {
  const iconNode = added ? (
    <Check size={14} strokeWidth={2.5} />
  ) : icon === 'plus' ? (
    <Plus size={14} strokeWidth={2.5} />
  ) : icon === 'arrow' ? (
    <ArrowUpRight size={14} strokeWidth={2.3} />
  ) : null;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`aruvi-pill aruvi-pill--${variant} ${added ? 'is-added' : ''} ${className}`}
    >
      <span className="aruvi-pill__label">{added ? 'Added to bag' : children}</span>
      {iconNode && <span className="aruvi-pill__circle">{iconNode}</span>}
    </button>
  );
}
