import { readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import tailwindcss from "@tailwindcss/vite";

export default {
  base: "./",
  define: {
    __EVIDENCE__: JSON.stringify(
      Object.fromEntries(
        readdirSync("public/evidence")
          .sort()
          .map((name) => [
            name,
            createHash("sha256")
              .update(readFileSync("public/evidence/" + name))
              .digest("hex"),
          ]),
      ),
    ),
  },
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
