/** @type {import('next').NextConfig} */

// On GitHub Pages the site lives at https://<you>.github.io/<repo-name>/,
// so the deploy workflow sets BASE_PATH=/<repo-name>. Locally it's empty.
const basePath = process.env.BASE_PATH || '';

const nextConfig = {
  output: 'export',        // plain HTML/CSS/JS files: no server needed
  trailingSlash: true,     // /home/ → home/index.html, which GitHub Pages understands
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
