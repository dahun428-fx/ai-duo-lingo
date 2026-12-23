// Run from the repository root after build.py. Uses only Node built-ins.
const assert = require("node:assert/strict");
const html = require("node:fs").readFileSync("public/index.html", "utf8");
const js = html.split("<script>")[1].split("</script>")[0];
new Function(js); // Check syntax of the complete bundle without invoking browser code.
const line = name => js.split("\n").find(l => l.startsWith("const " + name + " = "));
const block = name => js.match(new RegExp("const " + name + " = \\{[\\s\\S]*?\\n\\};"))[0];
const { ids, bankFor, transfer } = new Function([
  line("PAGES"), line("TRANSFER"), block("QUICK"), block("DRILL"),
  js.match(/function bankFor\(id\).*/)[0],
  "return {ids:PAGES.filter(p=>p.lesson).map(p=>p.id),bankFor,transfer:TRANSFER}"
].join("\n"))();
assert.equal(ids.length, new Set(ids).size);
assert.ok(ids.length >= 72);
assert.deepEqual(Object.keys(transfer).sort(), ids.sort());
let total = 0, added = 0;
for (const id of ids) {
  const bank = bankFor(id);
  const seen = new Set();
  assert.ok(bank.length >= 10 && transfer[id].length, id);
  for (const q of bank) {
    const label = id + " " + q.q;
    total++;
    assert.ok(q.q.trim() && q.w.trim() && !seen.has(q.q.trim()), label);
    seen.add(q.q.trim());
    if (q.applied) {
      added++;
      assert.ok([2,3].includes(q.lv) && ["num","mc"].includes(q.t), label);
      if (q.t === "num") assert.ok(q.h.trim(), label);
    }
    switch (q.t) {
      case "num":
        assert.ok(Number.isFinite(q.a), label);
        if ("tol" in q) assert.ok(Number.isFinite(q.tol) && q.tol >= 0, label);
        break;
      case "mc":
        assert.ok(Number.isInteger(q.a) && q.o[q.a]?.trim(), label);
        assert.ok(q.o.length >= 2 && new Set(q.o).size === q.o.length, label);
        break;
      case "ox": assert.equal(typeof q.a, "boolean", label); break;
      case "order": assert.ok(q.tokens.length > 1 && q.tokens.every(t => t.trim()), label); break;
      default: assert.fail(label);
    }
  }
}
console.log({lessons: ids.length, total, added});
