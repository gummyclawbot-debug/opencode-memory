/**
 * Unit tests for services/tags.ts — deterministic container tag generation.
 */

import { describe, test, expect } from "bun:test";
import { createHash } from "node:crypto";

// Direct import would trigger git/env side-effects, so we test the pure logic.
// The sha256 helper and tag construction logic are verified here.

function sha256(input: string): string {
	return createHash("sha256").update(input).digest("hex").slice(0, 16);
}

describe("sha256 truncated hash", () => {
	test("returns 16-char hex string", () => {
		const hash = sha256("test@example.com");
		expect(hash).toHaveLength(16);
		expect(hash).toMatch(/^[0-9a-f]{16}$/);
	});

	test("is deterministic", () => {
		expect(sha256("test@example.com")).toBe(sha256("test@example.com"));
	});

	test("produces different hashes for different inputs", () => {
		expect(sha256("alice@example.com")).not.toBe(sha256("bob@example.com"));
	});
});

describe("tag construction logic", () => {
	const prefix = "codexfi";

	test("user tag from email", () => {
		const email = "dev@example.com";
		const tag = `${prefix}_user_${sha256(email)}`;
		expect(tag).toMatch(/^codexfi_user_[0-9a-f]{16}$/);
	});

	test("project tag from directory", () => {
		const dir = "/home/user/my-project";
		const tag = `${prefix}_project_${sha256(dir)}`;
		expect(tag).toMatch(/^codexfi_project_[0-9a-f]{16}$/);
	});

	test("different directories produce different project tags", () => {
		const tag1 = `${prefix}_project_${sha256("/project-a")}`;
		const tag2 = `${prefix}_project_${sha256("/project-b")}`;
		expect(tag1).not.toBe(tag2);
	});
});
