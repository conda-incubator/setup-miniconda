import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const files = {
  "example-1.0-0/info/index.json": '{"name":"example"}',
  "example-1.0-0.conda": "package archive",
  "example-1.0-0.tar.bz2": "legacy package archive",
  "cache/repodata.json": "{}",
};

function createFixture() {
  const root = fs.mkdtempSync(
    path.join(process.env.RUNNER_TEMP, "conda-post-"),
  );
  fs.appendFileSync(process.env.GITHUB_STATE, `fixture-root=${root}\n`);

  const packages = path.join(root, "pkgs");
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(packages, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `pkgs-dir=${packages}\n`);
}

function checkFixture(root) {
  try {
    const expectation = process.env["INPUT_EXPECT-CLEANUP"];
    assert.ok(["true", "false"].includes(expectation), "Set expect-cleanup");
    const packages = path.join(root, "pkgs");
    const extracted = "example-1.0-0";
    const stashes = fs
      .readdirSync(root)
      .filter((name) => name.startsWith("pkgs_stash_"));

    assert.equal(stashes.length, expectation === "true" ? 1 : 0);
    if (expectation === "true") {
      assert.ok(
        !fs.existsSync(path.join(packages, extracted)),
        "Extracted package should be moved out of the cache",
      );
    }

    for (const [name, content] of Object.entries(files)) {
      const parent =
        expectation === "true" && name.startsWith(`${extracted}/`)
          ? path.join(root, stashes[0])
          : packages;
      const file = path.join(parent, name);
      assert.equal(fs.readFileSync(file, "utf8"), content, name);
    }
    console.log(`Package cache verified with run-post: ${expectation}`);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

// Register this post step first so the runner executes it after Setup Miniconda.
const fixtureRoot = process.env["STATE_fixture-root"];
if (fixtureRoot) {
  checkFixture(fixtureRoot);
} else {
  createFixture();
}
