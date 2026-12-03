import { defineConfig } from 'vite';
import { caseCovers, caseCoverSizes, homeAltCover, homeCover, homeCoverSizes, portrait, portraitSizes } from './src/entry-media';
import media from './src/media.json';

const images: Record<string, { widths: number[] }> = media;

export default defineConfig({
  plugins: [{
    name: 'preload-portfolio-images',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const preview = (file: string, sizes: string, priority = 'high') => ({
          files: images[file].widths.map(width => [width, 'media/' + width + '/' + file]), sizes, priority,
        });
        const home = [preview(homeCover, homeCoverSizes), preview(homeAltCover, homeCoverSizes, 'auto'),
          preview(portrait, portraitSizes, 'auto')];
        const covers = Object.fromEntries(Object.entries(caseCovers).map(([key, file]) => [key, preview(file, caseCoverSizes)]));
        const preload = `<script>
            (() => {
              const covers = ${JSON.stringify(covers)};
              const project = new URLSearchParams(location.search).get('project');
              const entries = Object.prototype.hasOwnProperty.call(covers, project) ? [covers[project]] : ${JSON.stringify(home)};
              for (const { files, sizes, priority } of entries) {
                const srcset = files.map(([width, file]) => new URL(file, document.baseURI).href + ' ' + width + 'w').join(', ');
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
  }],
});
