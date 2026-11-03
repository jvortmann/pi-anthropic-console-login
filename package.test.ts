import { expect, test } from "bun:test";

/** The paths `npm publish` would upload, read from a dry run that writes nothing. */
function packedPaths(): string[] {
    const result = Bun.spawnSync(["npm", "pack", "--dry-run", "--json", "--ignore-scripts"], {
        cwd: import.meta.dir,
        stderr: "ignore",
    });
    const [pack] = JSON.parse(result.stdout.toString()) as { files: { path: string }[] }[];
    return pack.files.map((file) => file.path);
}

test("ships no test files", () => {
    expect(packedPaths().filter((path) => path.endsWith(".test.ts"))).toEqual([]);
});

test("ships no local pi session files", () => {
    expect(packedPaths().filter((path) => path.startsWith(".pi/"))).toEqual([]);
});
