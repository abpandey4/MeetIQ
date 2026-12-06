import { describe, it, expect } from "vitest";
import chunkText from "./textChunking.js";

describe("chunkText", () => {

    // Test 1: Normal text chunking
    it("should split text into chunks", () => {
        const result = chunkText(
            "one two three four five",       // text: 5 words
            3,                               // chunk size: 3 words
            0                                // overlap: 0 words
        );

        expect(result).toEqual([
            { chunkIndex: 0, text: "one two three" },
            { chunkIndex: 1, text: "four five" }
        ]);
    });


    // Test 2: Empty string
    it("should return an empty array for empty text", () => {
        expect(chunkText("")).toEqual([]);
    });


    // Test 3: Whitespace-only string
    it("should return an empty array for whitespace-only text", () => {
        expect(chunkText("    \n   ")).toEqual([]);
    });


    // Test 4: Overlapping chunks
    it("should preserve overlapping words between chunks", () => {
        const result = chunkText(
            "one two three four five",
            3,
            1
        );

        expect(result).toEqual([
            { chunkIndex: 0, text: "one two three" },
            { chunkIndex: 1, text: "three four five" }
        ]);
    });


    // Test 5: Zero overlap
    it("should support zero overlap", () => {
        const result = chunkText(
            "one two three four",
            2,
            0
        );

        expect(result).toEqual([
            { chunkIndex: 0, text: "one two" },
            { chunkIndex: 1, text: "three four" }
        ]);
    });


    // Test 6: Invalid chunk size
    it("should throw an error when chunk size is zero", () => {
        expect(() => chunkText("one two", 0, 0))
            .toThrow("Invalid chunk size or overlap");
    });


    // Test 7: Negative overlap
    it("should throw an error for negative overlap", () => {
        expect(() => chunkText("one two", 3, -1))
            .toThrow("Invalid chunk size or overlap");
    });


    // Test 8: Overlap greater than or equal to chunk size
    it("should throw an error when overlap is equal to chunk size", () => {
        expect(() => chunkText("one two", 3, 3))
            .toThrow("Invalid chunk size or overlap");
    });


    // Test 9: Sequential chunk indexes
    it("should assign sequential chunk indexes", () => {
        const result = chunkText(
            "one two three four five six",
            2,
            0
        );

        expect(result.map(chunk => chunk.chunkIndex))
            .toEqual([0, 1, 2]);
    });

});