// Styles and fonts for formulas. They are bundled with the site, and the fonts are
// only fetched by a page that actually shows a formula.
import 'katex/dist/katex.min.css'
import '../app/globals.css' 
import Layout from '../components/Layout'
import type { AppProps } from 'next/app'

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <Layout toc={pageProps.toc}>
      <Component {...pageProps} />
    </Layout>
  )
}

export default MyApp
