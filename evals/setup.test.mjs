import assert from 'node:assert/strict';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { agents } from 'add-mcp';
import { configureMcp } from '../scripts/setup-mcp.mjs';

const url = 'https://mcp.rv-grid.com';

function project(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'revogrid-setup-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  return cwd;
}

function isolateProfile(t, agent, cwd) {
  const resolver = agent.resolveConfigPath;
  const detect = agent.detectGlobalInstall;
  agent.detectGlobalInstall = async () => true;
  agent.resolveConfigPath = (config, options) => {
    if (!options.local) return join(cwd, 'profile', agent.name + '.json');
    return resolver
      ? resolver(config, options)
      : join(options.cwd, agent.localConfigPath);
  };
  t.after(() => {
    agent.resolveConfigPath = resolver;
    agent.detectGlobalInstall = detect;
  });
}

function writeConfig(cwd, path, config) {
  const file = join(cwd, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(config, null, 2));
  return file;
}

test('writes each supported project shape and leaves the entry unchanged on rerun', async (t) => {
  const expected = [
    ['claude-code', '.mcp.json', 'mcpServers', { type: 'http', url }],
    ['github-copilot-cli', '.mcp.json', 'mcpServers', { type: 'http', url }],
    ['cursor', '.cursor/mcp.json', 'mcpServers', { url }],
    [
      'gemini-cli',
      '.gemini/settings.json',
      'mcpServers',
      { type: 'http', url },
    ],
    [
      'opencode',
      'opencode.jsonc',
      'mcp',
      { type: 'remote', url, enabled: true },
    ],
    ['vscode', '.vscode/mcp.json', 'servers', { type: 'http', url }],
    ['codex', '.codex/config.toml'],
  ];

  for (const [id, file, key, server] of expected) {
    await t.test(id, async (t) => {
      const cwd = project(t);
      isolateProfile(t, agents[id], cwd);
      const opts = { cwd, global: false };
      const added = await configureMcp(id, opts);
      assert.equal(added.status, 'added', added.message);
      const config = readFileSync(join(cwd, file), 'utf8');
      if (key) assert.deepEqual(JSON.parse(config)[key].revogrid, server);
      else {
        assert.match(config, /\[mcp_servers.revogrid\]/);
        assert.ok(config.includes(url));
      }
      assert.equal((await configureMcp(id, opts)).status, 'existing');
      assert.equal(readFileSync(join(cwd, file), 'utf8'), config);
    });
  }
});

test('preserves authenticated entries and unrelated settings, and reports a conflicting name', async (t) => {
  const cwd = project(t);
  const agent = 'cursor';
  isolateProfile(t, agents[agent], cwd);
  const other = { url: 'https://example.test/mcp' };
  const existing = { url, headers: { Authorization: 'Bearer fixture' } };
  const config = writeConfig(cwd, '.cursor/mcp.json', {
    mcpServers: { business: other },
  });

  assert.equal(
    (await configureMcp(agent, { cwd, global: false })).status,
    'added',
  );
  assert.deepEqual(
    JSON.parse(readFileSync(config, 'utf8')).mcpServers.business,
    other,
  );

  for (const [name, server, status] of [
    ['my-revogrid', existing, 'existing'],
    ['revogrid', other, 'failed'],
  ]) {
    writeConfig(cwd, '.cursor/mcp.json', { mcpServers: { [name]: server } });
    const before = readFileSync(config, 'utf8');
    assert.equal(
      (await configureMcp(agent, { cwd, global: false })).status,
      status,
    );
    assert.equal(readFileSync(config, 'utf8'), before);
  }
});

test('keeps an existing user connection during project setup', async (t) => {
  const cwd = project(t);
  const agent = 'cursor';
  isolateProfile(t, agents[agent], cwd);
  const config = writeConfig(cwd, 'profile/cursor.json', {
    mcpServers: {
      revogrid: { url, headers: { Authorization: 'Bearer fixture' } },
    },
  });
  const before = readFileSync(config, 'utf8');
  assert.equal(
    (await configureMcp(agent, { cwd, global: false })).status,
    'existing',
  );
  assert.equal(readFileSync(config, 'utf8'), before);
  assert.throws(() => readFileSync(join(cwd, '.cursor/mcp.json')), {
    code: 'ENOENT',
  });
});

test('writes user-level configurations for Windsurf, Cline and Antigravity', async (t) => {
  for (const [id, server] of [
    ['windsurf', { serverUrl: url }],
    ['cline', { url, type: 'streamableHttp', disabled: false }],
    ['antigravity', { serverUrl: url }],
  ]) {
    await t.test(id, async (t) => {
      const cwd = project(t);
      isolateProfile(t, agents[id], cwd);
      const opts = { cwd, global: true };
      assert.equal((await configureMcp(id, opts)).status, 'added');
      const config = readFileSync(join(cwd, 'profile', id + '.json'), 'utf8');
      assert.deepEqual(JSON.parse(config).mcpServers.revogrid, server);
      assert.equal((await configureMcp(id, opts)).status, 'existing');
    });
  }
});
