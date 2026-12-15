import { describe, expect, it } from "vitest";

import { buildHermesChatInputArgs } from "./execute.js";

describe("buildHermesChatInputArgs", () => {
  it("passes a small prompt with -q", () => {
    const prompt = "Hello, Hermes!";
    const { args, stdin } = buildHermesChatInputArgs(prompt);

    expect(args).toEqual(["chat", "-q", prompt]);
    expect(stdin).toBeUndefined();
  });

  it("passes a prompt of exactly 96 KiB with -q", () => {
    const prompt = "a".repeat(96 * 1024);
    const { args, stdin } = buildHermesChatInputArgs(prompt);

    expect(args).toEqual(["chat", "-q", prompt]);
    expect(stdin).toBeUndefined();
  });

  it("passes a 600 KiB prompt through stdin", () => {
    const prompt = "a".repeat(600 * 1024);
    const { args, stdin } = buildHermesChatInputArgs(prompt);

    expect(args).toEqual(["chat", "--query-file", "-"]);
    expect(args).not.toContain(prompt);
    expect(stdin).toBe(prompt);
  });

  it("uses UTF-8 byte length to select stdin for a multibyte prompt", () => {
    const threshold = 96 * 1024;
    const prompt = `${"é".repeat(threshold / 2)}a`;

    expect(prompt.length).toBeLessThan(threshold);
    expect(Buffer.byteLength(prompt, "utf8")).toBe(threshold + 1);

    const { args, stdin } = buildHermesChatInputArgs(prompt);

    expect(args).toEqual(["chat", "--query-file", "-"]);
    expect(stdin).toBe(prompt);
  });
});
