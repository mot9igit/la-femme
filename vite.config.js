import { resolve } from "path";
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
