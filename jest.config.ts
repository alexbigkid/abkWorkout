import type { Config } from "jest";

const config: Config = {
  preset: "jest-expo",
  roots: ["<rootDir>/test"],
  testRegex: "\\.test\\.tsx?$",
  moduleNameMapper: {
    "^@abkworkout/(core|platform|ui)$": "<rootDir>/src/packages/$1/index.ts",
    "^@abkworkout/(core|platform|ui)/(.*)$": "<rootDir>/src/packages/$1/$2",
  },
};

export default config;
