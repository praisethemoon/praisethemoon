import React from 'react';

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  /** Rendered above the title (breadcrumbs). */
  before?: React.ReactNode;
  /** Drawn in front of the title. */
  icon?: React.ReactNode;
  children?: React.ReactNode;
};

// The CV's header block: name, then the italic line under it.
const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, before, icon, children }) => (
  <header className="page-head">
    {before}
    {icon ? (
      <h1 className="with-moon">
        {icon}
        <span>{title}</span>
      </h1>
    ) : (
      <h1>{title}</h1>
    )}
    {subtitle && <p className="role">{subtitle}</p>}
    {children}
  </header>
);

export default PageHeader;
