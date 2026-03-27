import React, { useState } from 'react';

// Deterministic pastel colour from a name string
const nameToColor = (name = '') => {
  const PALETTES = [
    ['#dbeafe', '#1d4ed8'], // blue
    ['#ede9fe', '#6d28d9'], // purple
    ['#dcfce7', '#15803d'], // green
    ['#fef9c3', '#a16207'], // yellow
    ['#fee2e2', '#b91c1c'], // red
    ['#e0f2fe', '#0369a1'], // sky
    ['#fce7f3', '#be185d'], // pink
    ['#ffedd5', '#c2410c'], // orange
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const idx = Math.abs(hash) % PALETTES.length;
  return PALETTES[idx]; // [bg, text]
};

const getInitials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');

/**
 * UserAvatar
 * Props:
 *  - user:   { name, avatar_url }
 *  - size:   number (px), default 36
 *  - style:  extra inline styles
 */
export const UserAvatar = ({ user, size = 36, style = {} }) => {
  const [imgError, setImgError] = useState(false);

  const name = user?.name || '';
  const avatarUrl = user?.avatar_url;
  const initials = getInitials(name);
  const [bg, color] = nameToColor(name);

  const baseStyle = {
    width: size,
    height: size,
    borderRadius: '50%',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: `${Math.round(size * 0.36)}px`,
    fontWeight: 700,
    overflow: 'hidden',
    ...style,
  };

  // Show real photo
  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgError(true)}
        style={{ ...baseStyle, objectFit: 'cover', border: '2px solid var(--color-border)' }}
      />
    );
  }

  // Fallback: initials circle
  return (
    <div style={{ ...baseStyle, backgroundColor: bg, color }}>
      {initials || '?'}
    </div>
  );
};
