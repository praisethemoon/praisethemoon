import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const Moon404Scene = dynamic(() => import('../components/Moon404Scene'), { ssr: false });

const Custom404: React.FC = () => {
  return (
    <>
      <Head>
        <title>404 — lost on a different hill</title>
        <meta name="robots" content="noindex" />
      </Head>
      {/* The pixel-art night stays dark in both themes. */}
      <div className="night" data-theme="dark">
        <Moon404Scene />
        <div className="night-copy">
          <h1 className="title text-[6rem] md:text-[9rem] leading-none">404</h1>
          <p className="role">— lost on a different hill —</p>
          <p className="mt-6 max-w-md">
            This page isn&apos;t where I left it. Or maybe it never was. Either
            way, you&apos;ve wandered off the path.
          </p>
          <Link href="/" className="lk mt-10">
            ← back home
          </Link>
        </div>
      </div>
    </>
  );
};

export default Custom404;
