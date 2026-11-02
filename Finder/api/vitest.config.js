// vitest.config.js (à la racine, à côté de package.json)
export default {
  test: {
    globals: true,
    environment: "node",
    coverage: {
      reporter: ["text", "text-summary"],
    },
  },
};
