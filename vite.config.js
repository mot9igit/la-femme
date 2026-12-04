import { resolve } from "path";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { defineConfig } from "vite";
import handlebars from "vite-plugin-handlebars";
import HandlebarUpdate from "./vite-hbs-reload";

// Логика ссылок для подстраницы: якоря главной страницы ведут на /#...
const rootHref = (href, options) => {
  const isSubpage = options?.data?.root?.isSubpage;
  return isSubpage && typeof href === "string" && href.startsWith("#")
    ? `/${href}`
    : href;
};

// Vite добавляет теги собранных CSS/JS после шаблонизации HTML.
// Версионируем только локальные ресурсы в итоговых страницах, не затрагивая dev и CDN.
const cacheBustAssets = () => {
  let outDir;
  const version = Date.now().toString(36);

  return {
    name: "cache-bust-html-assets",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const updateHtml = async (directory) => {
        for (const entry of await readdir(directory, { withFileTypes: true })) {
          const file = resolve(directory, entry.name);
          if (entry.isDirectory()) {
            await updateHtml(file);
          } else if (entry.isFile() && entry.name.endsWith(".html")) {
            const html = await readFile(file, "utf8");
            const updated = html.replace(/<(?:script|link)\b[^>]*>/gi, (tag) =>
              tag.replace(/\b(src|href)=(['"])(\/(?:css|js)\/[^'"?]+\.(?:css|js))\2/gi,
                (_, attribute, quote, path) => `${attribute}=${quote}${path}?v=${version}${quote}`)
            );
            if (updated !== html) await writeFile(file, updated);
          }
        }
      };

      await updateHtml(outDir);
    },
  };
};

export default defineConfig({
  plugins: [
    handlebars({
      context: (pagePath) => ({ isSubpage: pagePath.startsWith("/pages/") }),
      helpers: { rootHref },
      partialDirectory: ["src/partials", "src/partials/blocks"],
      reloadOnPartialChange: true,
      compileOptions: { preventIndent: true },
    }),
    HandlebarUpdate(),
    cacheBustAssets(),
  ],
  server: {},
  build: {
    outDir: "dist",
    emptyOutDir: true,
    minify: "esbuild",
    cssMinify: "esbuild",
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/js/main.js"),
        style: resolve(__dirname, "src/styles/global.scss"),
        index: resolve(__dirname, "index.html"),
        labioplastica: resolve(
          __dirname,
          "pages/services/labioplastica.html"
        ),
      },
      output: {
        entryFileNames: `js/[name].js`,
        chunkFileNames: `js/[name].js`,
        assetFileNames: `css/[name].[ext]`,
      },
    },
  },
});
