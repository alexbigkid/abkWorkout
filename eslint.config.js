const expoConfig = require("eslint-config-expo/flat");

module.exports = [
  ...expoConfig,
  {
    ignores: ["**/dist/**", "**/.expo/**", ".alertcopy-ref/**"],
  },
  {
    settings: {
      "import/resolver": {
        typescript: {
          project: [
            "tsconfig.json",
            "test/tsconfig.json",
            "src/packages/*/tsconfig.json",
            "src/apps/*/tsconfig.json",
          ],
          noWarnOnMultipleProjects: true,
        },
      },
    },
    rules: {
      "no-console": "error",
    },
  },
];
