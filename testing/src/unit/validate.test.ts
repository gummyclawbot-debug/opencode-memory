/**
 * Unit tests for config.ts validateId() — input sanitization for LanceDB queries.
 *
 * This is security-critical: validateId() prevents SQL/filter injection in
 * LanceDB where-clause string interpolation.
 */

import { describe, test, expect } from "bun:test";
import { validateId } from "../../../plugin/src/config.js";

describe("validateId", () => {
	// ── Valid inputs ────────────────────────────────────────────────────────

	test("accepts alphanumeric strings", () => {
		expect(validateId("abc123")).toBe("abc123");
	});

	test("accepts hyphens, underscores, colons, dots", () => {
		expect(validateId("codexfi_user_abc123")).toBe("codexfi_user_abc123");
		expect(validateId("project-name")).toBe("project-name");
		expect(validateId("scope:tag")).toBe("scope:tag");
		expect(validateId("v0.4.1")).toBe("v0.4.1");
	});

	test("accepts typical container tags", () => {
		const tag = "codexfi_project_a1b2c3d4e5f67890";
		expect(validateId(tag)).toBe(tag);
	});

	// ── Invalid inputs ──────────────────────────────────────────────────────

	test("rejects empty string", () => {
		expect(() => validateId("")).toThrow("Invalid id");
	});

	test("rejects strings with single quotes (SQL injection)", () => {
		expect(() => validateId("test'OR'1")).toThrow("Invalid id");
	});

	test("rejects strings with double quotes", () => {
		expect(() => validateId('test"value')).toThrow("Invalid id");
	});

	test("rejects strings with semicolons", () => {
		expect(() => validateId("test;DROP")).toThrow("Invalid id");
	});

	test("rejects strings with parentheses", () => {
		expect(() => validateId("test()")).toThrow("Invalid id");
	});

	test("rejects strings with spaces", () => {
		expect(() => validateId("test value")).toThrow("Invalid id");
	});

	test("rejects strings with newlines", () => {
		expect(() => validateId("test\nvalue")).toThrow("Invalid id");
	});

	test("rejects strings with backslashes", () => {
		expect(() => validateId("test\\value")).toThrow("Invalid id");
	});

	test("rejects strings with SQL keywords embedded via special chars", () => {
		expect(() => validateId("1=1; --")).toThrow("Invalid id");
	});

	// ── Custom field name ───────────────────────────────────────────────────

	test("uses custom field name in error message", () => {
		expect(() => validateId("", "user_id")).toThrow("Invalid user_id");
	});
});
