import React from 'react';
import { IconShape } from '../types/launcher';

export const ICON_SHAPE_OPTIONS: {
  id: IconShape;
  label: string;
}[] = [
  { id: 'squircle', label: 'Squircle' },
  { id: 'circle', label: 'Circle' },
  { id: 'rounded-square', label: 'Rounded' },
  { id: 'teardrop', label: 'Teardrop' },
  { id: 'cut-corner', label: 'Cut Corner' },
  { id: 'hexagon', label: 'Hexagon' },
];

export function getIconShapeStyle(
  shape: IconShape,
  radius: number,
  size = 56
): React.CSSProperties {
  switch (shape) {
    case 'circle':
      return { borderRadius: '9999px' };
    case 'rounded-square':
      return { borderRadius: `${Math.max(6, Math.round(radius * 0.65))}px` };
    case 'teardrop':
      return { borderRadius: '50% 50% 50% 18%' };
    case 'cut-corner':
      return {
        borderRadius: '4px',
        clipPath:
          'polygon(22% 0%, 78% 0%, 100% 22%, 100% 78%, 78% 100%, 22% 100%, 0% 78%, 0% 22%)',
      };
    case 'hexagon':
      return {
        borderRadius: '6px',
        clipPath:
          'polygon(25% 3%, 75% 3%, 98% 50%, 75% 97%, 25% 97%, 2% 50%)',
      };
    case 'squircle':
    default: {
      const scaledRadius = Math.round((radius / 56) * size);
      return { borderRadius: `${Math.max(8, scaledRadius)}px` };
    }
  }
}

export const CUSTOM_GLYPH_CHOICES = [
  { id: 'default', label: 'Original' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'zap', label: 'Bolt' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'gamepad', label: 'Gamepad' },
  { id: 'book', label: 'Book' },
  { id: 'shield', label: 'Shield' },
  { id: 'bell', label: 'Bell' },
  { id: 'video', label: 'Video' },
  { id: 'flame', label: 'Flame' },
  { id: 'rocket', label: 'Rocket' },
  { id: 'cpu', label: 'Chip' },
  { id: 'headphones', label: 'Audio' },
  { id: 'palette', label: 'Palette' },
];
