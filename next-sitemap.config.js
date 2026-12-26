/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://uga.dev',
  generateRobotsTxt: true,
  sitemapSize: 7000,
  // noindexのページを載せると、sitemapとインデックス方針が食い違う
  exclude: ['*/opengraph-image-*', '*/opengraph-image.jpg', '/config', '/demo', '/demo/*'],
  outDir: 'public',
};
