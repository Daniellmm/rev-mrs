import { describe, expect, it } from "vitest";
import { registerState } from "./register-state";

describe("registerState", () => {
  it("hides registration for a date without it", () => expect(registerState("none")).toBe("hidden"));
  it("shows a tag while it opens soon", () => expect(registerState("soon")).toBe("soon"));
  it("shows the button once open", () => expect(registerState("open")).toBe("open"));
  it("hides anything it doesn't know", () => expect(registerState("x" as never)).toBe("hidden"));
});
