import { describe, it, expect, beforeEach } from "vitest";
import { useSizePrefs } from "./preferences";

describe("useSizePrefs", () => {
  beforeEach(() => {
    localStorage.clear();
    useSizePrefs.setState({ system: "eu", fit: "classique" });
  });

  it("garde le système choisi sous la clé historique", () => {
    useSizePrefs.getState().setSystem("us");
    expect(useSizePrefs.getState().system).toBe("us");
    expect(localStorage.getItem("synk-size-system")).toBe("us");
  });

  it("garde la coupe choisie", () => {
    useSizePrefs.getState().setFit("baggy");
    expect(useSizePrefs.getState().fit).toBe("baggy");
    expect(localStorage.getItem("synk-size-fit")).toBe("baggy");
  });
});
