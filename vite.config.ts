import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { defineConfig, transformWithEsbuild } from 'vite';
import { Home } from './src/Home';
import { projects } from './src/data';
import { caseCovers, caseCoverSizes, fronts, homeCoverSizes, phoneMedia, phoneWidth, sources } from './src/entry-media';

// Embed real cover previews so that the gallery also works on slow asset connections.
async function coverStyles() {
  const previews = projects.flatMap(({ slug, front, pair }, index) =>
    [front, ...(pair ?? []).map(item => item.file)].map(async (file, i) => {
      const hero = index < 2;
      const width = hero ? 320 : i === 0 ? 192 : 100;
      const image = await sharp(readFileSync(new URL('./public/media/480/' + file, import.meta.url)))
        .resize({ width }).webp({ quality: hero ? 60 : 48, effort: 5 }).toBuffer();
      const selector = '#work-' + slug + ' .plate:nth-child(' + (i + 1) + ') picture';
      return selector + '{background-image:url(data:image/webp;base64,' + image.toString('base64') + ')}';
    })
  );
  return (await Promise.all(previews)).join('');
}

export default defineConfig({
  base: './',
  plugins: [{
    name: 'preload-portfolio-images',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const preview = (file: string, sizes: string, priority = 'high') => ({
          files: sources(file), sizes, priority,
        });
        const home = [preview(fronts.baobao, homeCoverSizes), preview(fronts.ningcaichen, homeCoverSizes, 'auto')];
        const covers = Object.fromEntries(Object.entries(caseCovers).map(([key, file]) => [key, preview(file, caseCoverSizes)]));
        const preload = `<script>
            (() => {
              const covers = ${JSON.stringify(covers)};
              const project = new URLSearchParams(location.search).get('project');
              if (location.hash || (!project && history.state?.view === 'list')) return;
              const mobile = matchMedia('${phoneMedia}').matches;
              const entries = Object.prototype.hasOwnProperty.call(covers, project) ? [covers[project]] : ${JSON.stringify(home)};
              for (const { files, sizes, priority } of entries) {
                const srcset = files.filter(([width]) => !mobile || width <= ${phoneWidth})
                  .map(([width, file]) => new URL(file, document.baseURI).href + ' ' + width + 'w').join(', ');
                const link = document.createElement('link');
                if ('imageSrcset' in link) {
                  link.rel = 'preload';
                  link.as = 'image';
                  link.fetchPriority = priority;
                  link.imageSizes = sizes;
                  link.imageSrcset = srcset;
                  document.head.append(link);
                } else {
                  const image = new Image();
                  image.fetchPriority = priority;
                  image.sizes = sizes;
                  image.srcset = srcset;
                }
              }
            })();
        </script>`;
        return html.replace('<meta name="theme-color"', preload + '\n    <meta name="theme-color"');
      },
    },
  }, {
    name: 'first-paint',
    apply: 'build',
    enforce: 'post',
    async transformIndexHtml(html, context) {
      // Let the first layout paint without waiting for a separate stylesheet.
      for (const asset of Object.values(context.bundle ?? {})) {
        if (asset.type !== 'asset' || !asset.fileName.endsWith('.css')) continue;
        html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, tag =>
          tag.includes(asset.fileName) ? '<style>' + asset.source + '</style>' : tag);
      }
      const markup = renderToString(createElement(Home));
      // Reuse the interactive ring's drawing code for the initial frame.
      const paint = readFileSync(new URL('./src/draw-ring.ts', import.meta.url), 'utf8');
      const { code } = await transformWithEsbuild(
        paint + '\ndrawRing(document.querySelector(".ring")!, 0);',
        'draw-ring.ts', { minify: true, format: 'iife', target: 'es2020' }
      );
      // Leave the grid inert for case links and for a saved list view.
      const initial = `<style>${await coverStyles()}</style><template id="home-markup">${markup}</template>
    <script>
      (() => {
        const template = document.getElementById('home-markup');
        const isProject = new URLSearchParams(location.search).has('project');
        if (!isProject) {
          const coverStatus = event => {
            const img = event.target;
            if (img instanceof HTMLImageElement && img.closest('.plate')) {
              img.style.visibility = event.type === 'error' ? 'hidden' : '';
            }
          };
          document.addEventListener('error', coverStatus, true);
          document.addEventListener('load', coverStatus, true);
        }
        if (!isProject && !(history.state && history.state.view === 'list')) {
          document.getElementById('root').append(template.content);
          ${code}
        }
        template.remove();
      })();
    </script>`;
      return html.replace('<div id="root"></div>', match => match + initial);
    },
  }],
});
