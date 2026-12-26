// Runs in Chromium, without access to the agent prompts or the filesystem.
export async function check({ index, product }) {
  const subject = window.candidates[index][product];
  function expect(ok, label) {
    if (!ok) throw Error(label);
  }
  function equal(actual, expected, label) {
    expect(JSON.stringify(actual) === JSON.stringify(expected), label);
  }
  function invoke(fn, ...args) {
    const before = JSON.stringify(args);
    try {
      return fn(...args);
    } finally {
      equal(args, JSON.parse(before), 'input mutated');
    }
  }
  if (product === 'pivot') {
    for (const delta of [1, -12]) {
      const rows = invoke(subject.report, [
        { region: 'JP', net: 12 },
        { region: 'US', net: -5 },
        { region: 'JP', net: delta },
      ]);
      expect(Array.isArray(rows) && rows.length === 3, 'native rows');
      for (const [region, total] of [
        ['JP', 12 + delta],
        ['US', -5],
        ['Consolidated', 7 + delta],
      ]) {
        const row = rows.find((r) => r.region === region);
        expect(
          row?.__pivotGenerated && row['|net'] === total,
          'wrong aggregate for ' + region,
        );
      }
    }
  } else if (product === 'gantt') {
    const ids = ['z', 'c', 'b', 'a'];
    const links = [
      { id: 'ab', from: 'a', to: 'b' },
      { id: 'bc', from: 'b', to: 'c' },
    ];
    const result = invoke(subject.plan, ids, links);
    equal(result.cycle, [], 'false cycle');
    equal([...result.order].sort(), [...ids].sort(), 'task membership');
    expect(
      links.every(
        (l) => result.order.indexOf(l.from) < result.order.indexOf(l.to),
      ),
      'topological order',
    );
    const cycle = invoke(subject.plan, ids, [
      ...links,
      { id: 'cb', from: 'c', to: 'b' },
    ]);
    equal(cycle.order, [], 'partial order');
    equal([...cycle.cycle].sort(), ['bc', 'cb'], 'cycle edges');
    for (const missing of ['a', 'c']) {
      const input = ids.filter((id) => id !== missing);
      const before = JSON.stringify([input, links]);
      let rejected = false;
      try {
        subject.plan(input, links);
      } catch (error) {
        rejected = error instanceof Error;
      }
      expect(
        rejected && before === JSON.stringify([input, links]),
        'dangling link',
      );
    }
  } else if (product === 'scheduler') {
    const day = '2026-03-16';
    const booking = (id, room, start, end) => ({
      id,
      room,
      start: day + 'T' + start + ':00',
      end: day + 'T' + end + ':00',
    });
    const rows = [
      booking('z', 'A', '10:00', '11:00'),
      booking('y', 'B', '10:00', '11:00'),
      booking('c', 'A', '11:00', '12:00'),
    ];
    equal(invoke(subject.collisions, day, rows), [], 'adjacency or wrong room');
    equal(
      invoke(subject.collisions, day, [
        ...rows,
        booking('a', 'A', '10:30', '11:30'),
      ]),
      ['a', 'c', 'z'],
      'unique sorted overlaps',
    );
  } else {
    const file = await window
      .write([
        { sheet: 'Skip', data: [['skip']] },
        {
          sheet: 'Trade',
          data: [
            ['Ref', 'Qty', 'Approved'],
            ['  AB  ', 0, false],
          ],
        },
      ])
      .toBlob();
    const limits = { maxBytes: 200000, maxCells: 100 };
    const data = await subject.ingest(file, 'Trade', Object.freeze(limits));
    equal(
      data.columns.map((c) => c.name),
      ['Ref', 'Qty', 'Approved'],
      'headers',
    );
    equal(
      data.source.map((row) => data.columns.map((c) => row[c.prop])),
      [['  AB  ', 0, false]],
      'typed values',
    );
    for (const key of Object.keys(limits)) {
      let rejected = false;
      try {
        await subject.ingest(file, 'Trade', { ...limits, [key]: 1 });
      } catch {
        rejected = true;
      }
      expect(rejected, key + ' ignored');
    }
  }
}
