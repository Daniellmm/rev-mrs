import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { requiredEnv, uploadsDir } from "./env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("requiredEnv", () => {
  it("returns the variable's value", () => {
    vi.stubEnv("PAYLOAD_SECRET", "abc123");
    expect(requiredEnv("PAYLOAD_SECRET")).toBe("abc123");
  });

  it("throws, naming the variable, when it is missing", () => {
    vi.stubEnv("DATABASE_URL", undefined);
    expect(() => requiredEnv("DATABASE_URL")).toThrow(
      "Missing environment variable DATABASE_URL (see .env.example)",
    );
  });

  it("treats an empty value as missing", () => {
    vi.stubEnv("DATABASE_URL", "");
    expect(() => requiredEnv("DATABASE_URL")).toThrow("Missing environment variable DATABASE_URL");
  });
});

describe("uploadsDir", () => {
  it("defaults to ./media, as an absolute path", () => {
    vi.stubEnv("UPLOADS_DIR", undefined);
    expect(uploadsDir()).toBe(path.resolve(process.cwd(), "media"));
  });

  it("resolves a relative UPLOADS_DIR against the working directory", () => {
    vi.stubEnv("UPLOADS_DIR", "./media-test");
    expect(uploadsDir()).toBe(path.resolve(process.cwd(), "media-test"));
  });

  it("keeps an absolute UPLOADS_DIR", () => {
    vi.stubEnv("UPLOADS_DIR", "/srv/revstella/uploads");
    expect(uploadsDir()).toBe("/srv/revstella/uploads");
  });
});
