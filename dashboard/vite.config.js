import tailwindcss from "@tailwindcss/vite";

export default {
  base: "./",
  plugins: [tailwindcss()],
  build: {
    license: { fileName: "licenses.md" },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "visuals", test: /node_modules\/(echarts|zrender)/ },
            {
              name: "react",
              test: /node_modules\/(react|react-dom|scheduler)/,
            },
          ],
        },
      },
    },
  },
};
