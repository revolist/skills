import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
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


test('installer copies complete skills into a fresh consuming project', (t) => {
  const scratch = project(t);
  const cwd = join(scratch, 'app');
  const home = join(scratch, 'home');
  mkdirSync(cwd);
  mkdirSync(home);
  const manifest = JSON.stringify({ private: true, dependencies: {} });
  writeFileSync(join(cwd, 'package.json'), manifest);
  const repo = resolve('.');
  const args = [join(repo, 'scripts/setup.mjs'), '--source', repo, '--agent', 'codex'];
  const env = {
    ...process.env,
    HOME: home,
    USERPROFILE: home,
    CODEX_HOME: join(home, '.codex'),
    XDG_CONFIG_HOME: join(home, '.config'),
  };
  // Use the local checkout as the source, without fetching a repository or model.
  execFileSync(process.execPath, [...args, '--skills-only'], { cwd, env });
  const installed = join(cwd, '.agents/skills');
  for (const resource of [
    'revogrid/SKILL.md',
    'revogrid/scripts/inspect-project.mjs',
    'revogrid/references/frameworks.md',
    'revogrid/assets/plugin-demo/main.ts',
    'revogrid-pro/SKILL.md',
    'revogrid-pro/references/integration.md',
    'revogrid-design/SKILL.md',
    'revogrid-pivot/SKILL.md',
    'revogrid-gantt/SKILL.md',
    'revogrid-scheduler/SKILL.md',
    'revogrid-spreadsheet/SKILL.md',
    'revogrid-kanban/SKILL.md',
    'revogrid-reporting/SKILL.md',
    'revogrid-upgrade/SKILL.md',
    'revogrid-upgrade/references/checklist.md',
  ]) {
    assert.equal(
      readFileSync(join(installed, resource), 'utf8'),
      readFileSync(join(repo, 'skills', resource), 'utf8'),
    );
  }
  assert.equal(existsSync(join(cwd, '.codex/config.toml')), false);
  assert.equal(readFileSync(join(cwd, 'package.json'), 'utf8'), manifest);
  const report = JSON.parse(execFileSync(process.execPath, [
    join(installed, 'revogrid/scripts/inspect-project.mjs'), cwd,
  ], { encoding: 'utf8', env }));
  assert.deepEqual(report.productPackages, []);
  execFileSync(process.execPath, args, { cwd, env });
  const config = readFileSync(join(cwd, '.codex/config.toml'), 'utf8');
  assert.ok(config.includes(url));
  execFileSync(process.execPath, args, { cwd, env });
  assert.equal(readFileSync(join(cwd, '.codex/config.toml'), 'utf8'), config);
  assert.equal(readFileSync(join(cwd, 'package.json'), 'utf8'), manifest);
});

test('selective install includes only explicit skills, deduplicates and rejects unknown names', (t) => {
  const scratch = project(t);
  const cwd = join(scratch, 'app');
  const home = join(scratch, 'home');
  mkdirSync(cwd);
  mkdirSync(home);
  writeFileSync(join(cwd, 'package.json'), '{}');
  const repo = resolve('.');
  const args = [join(repo, 'scripts/setup.mjs'), '--source', repo, '--agent', 'codex', '--skills-only'];
  const env = {...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, '.codex'), XDG_CONFIG_HOME: join(home, '.config')};
  const installed = join(cwd, '.agents/skills');
  assert.throws(() => execFileSync(process.execPath, [...args, '--skill', 'revogrid-unknown'], { cwd, env, stdio: 'pipe' }));
  assert.equal(existsSync(installed), false);
  execFileSync(process.execPath, [...args, '--skill', 'revogrid-pro', '--skill', 'revogrid-pivot', '--skill', 'revogrid-pivot'], { cwd, env });
  for (const name of ['revogrid-pro', 'revogrid-pivot']) {
    assert.equal(readFileSync(join(installed, name, 'SKILL.md'), 'utf8'), readFileSync(join(repo, 'skills', name, 'SKILL.md'), 'utf8'));
  }
  for (const name of ['revogrid', 'revogrid-upgrade', 'revogrid-design', 'revogrid-gantt', 'revogrid-scheduler', 'revogrid-spreadsheet', 'revogrid-kanban', 'revogrid-reporting']) {
    assert.equal(existsSync(join(installed, name)), false, name);
  }
  execFileSync(process.execPath, [...args, '--skill', 'revogrid-gantt'], { cwd, env });
  assert.equal(existsSync(join(installed, 'revogrid-pivot/SKILL.md')), true);
  assert.equal(existsSync(join(installed, 'revogrid-gantt/SKILL.md')), true);
  assert.equal(existsSync(join(cwd, '.codex/config.toml')), false);
});
