/**
 * Unit tests for services/privacy.ts — private content stripping.
 */

import { describe, test, expect } from "bun:test";
import {
	containsPrivateTag,
	stripPrivateContent,
	isFullyPrivate,
} from "../../../plugin/src/services/privacy.js";

describe("containsPrivateTag", () => {
	test("returns false for text without private tags", () => {
		expect(containsPrivateTag("just normal text")).toBe(false);
	});

	test("returns true for text with matched private tags", () => {
		expect(containsPrivateTag("before <private>secret</private> after")).toBe(true);
	});

	test("returns false for unclosed private tag", () => {
		expect(containsPrivateTag("before <private>secret")).toBe(false);
	});

	test("returns false for close tag without open tag", () => {
		expect(containsPrivateTag("just </private> here")).toBe(false);
	});

	test("is case-insensitive", () => {
		expect(containsPrivateTag("<PRIVATE>secret</PRIVATE>")).toBe(true);
		expect(containsPrivateTag("<Private>secret</Private>")).toBe(true);
	});
});

describe("stripPrivateContent", () => {
	test("returns original text when no private tags", () => {
		expect(stripPrivateContent("hello world")).toBe("hello world");
	});

	test("replaces single private block with [REDACTED]", () => {
		expect(stripPrivateContent("before <private>secret</private> after"))
			.toBe("before [REDACTED] after");
	});

	test("replaces multiple private blocks", () => {
		const input = "<private>a</private> middle <private>b</private>";
		expect(stripPrivateContent(input)).toBe("[REDACTED] middle [REDACTED]");
	});

	test("handles nested-looking tags (strips outermost pair)", () => {
		const input = "<private>outer <private>inner</private> rest</private>";
		// Iterative parser: first open matches first close
		const result = stripPrivateContent(input);
		expect(result).toContain("[REDACTED]");
		// Should not contain the inner secret
		expect(result).not.toContain("outer");
	});

	test("preserves content after unclosed tag", () => {
		expect(stripPrivateContent("before <private>secret and more"))
			.toBe("before <private>secret and more");
	});

	test("handles empty private block", () => {
		expect(stripPrivateContent("<private></private>")).toBe("[REDACTED]");
	});

	test("is case-insensitive", () => {
		expect(stripPrivateContent("<PRIVATE>secret</PRIVATE>")).toBe("[REDACTED]");
	});

	test("handles multiline private content", () => {
		const input = "before\n<private>\nline1\nline2\n</private>\nafter";
		expect(stripPrivateContent(input)).toBe("before\n[REDACTED]\nafter");
	});
});

describe("isFullyPrivate", () => {
	test("returns true when entire content is private", () => {
		expect(isFullyPrivate("<private>everything</private>")).toBe(true);
	});

	test("returns true for empty string", () => {
		expect(isFullyPrivate("")).toBe(true);
	});

	test("returns true for whitespace-only after stripping", () => {
		expect(isFullyPrivate("  <private>secret</private>  ")).toBe(true);
	});

	test("returns false when non-private content remains", () => {
		expect(isFullyPrivate("visible <private>secret</private>")).toBe(false);
	});

	test("returns false for plain text", () => {
		expect(isFullyPrivate("just normal text")).toBe(false);
	});
});
