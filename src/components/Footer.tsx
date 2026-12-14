import Link from 'next/link';
import React from 'react';

type FooterProps = {
  overlay?: boolean;
};

const Footer: React.FC<FooterProps> = ({ overlay }) => (
  <footer
    className={
      overlay
        ? 'absolute bottom-0 left-0 right-0 z-20 py-3 text-center'
        : 'py-4 text-center border-t border-moon-silver/10'
    }
  >
    <Link
      href="/impressum"
      className="font-pixel text-lg text-moon-silver/70 hover:text-moon-glow transition-colors"
    >
      Impressum
    </Link>
  </footer>
);

export default Footer;
