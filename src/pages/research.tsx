import Seo from '@/components/Seo';
import React from 'react';
import PageHeader from '@/components/PageHeader';

const Research: React.FC = () => {
  return (
    <>
      <Seo title="praisethemoon — research" path="/research" />

      <PageHeader title="Research & Papers" subtitle="list of research and papers written by Le Me" />

      <p className="text-muted">Sadly there is nothing here just yet!</p>
    </>
  );
};

export default Research;
