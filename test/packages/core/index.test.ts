import { PACKAGE_NAME } from "@abkworkout/core";

describe("core package", () => {
  it("exports its name", () => {
    expect(PACKAGE_NAME).toBe("@abkworkout/core");
  });
});
