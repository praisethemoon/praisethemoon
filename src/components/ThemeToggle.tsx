import React from 'react';
import { setTheme, useTheme, type Theme } from '@/lib/theme';
import { CrescentIcon, SunIcon } from './Icons';

const options: Theme[] = ['dark', 'light'];
const icons: Record<Theme, React.ReactNode> = { dark: <CrescentIcon />, light: <SunIcon /> };

// Which option looks active is decided in CSS from <html data-theme>, so the
// control is already right on first paint, before React hydrates.
const ThemeToggle: React.FC = () => {
  const theme = useTheme();

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      {options.map((opt, i) => (
        <React.Fragment key={opt}>
          {i > 0 && <span aria-hidden="true">/</span>}
          <button
            type="button"
            data-opt={opt}
            aria-pressed={theme === opt}
            onClick={() => setTheme(opt)}
          >
            {icons[opt]}
            <span>{opt}</span>
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};

export default ThemeToggle;
