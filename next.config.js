/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // Every page is written as <page>/index.html and linked as /page/. The site is served by a
  // plain Apache, which finds such a page by itself. Written as page.html next to a folder of
  // the same name (blog.html and blog/), /blog was answered with a listing of the folder.
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig
