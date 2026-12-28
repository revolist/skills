#!/usr/bin/env node
import { parseArgs } from 'node:util';
import {
  detectAgents,
  getSupportedAgents,
  installSkills,
  loadConfig,
} from 'skills';
import { configureMcp, mcpTargetIds, supportsMcp } from './setup-mcp.mjs';

const skillNames = [
  'revogrid', 'revogrid-pro', 'revogrid-upgrade', 'revogrid-design',
  'revogrid-pivot', 'revogrid-gantt', 'revogrid-scheduler',
  'revogrid-spreadsheet', 'revogrid-kanban', 'revogrid-reporting',
];
const source = 'revolist/skills';
const skillAliases = {
  vscode: 'github-copilot',
  'github-copilot-cli': 'github-copilot',
};

function targetFor(agent, supported, { global, skillsOnly }) {
  const skillAgent = skillAliases[agent] ?? agent;
  const skill = supported.get(skillAgent);
  if (!skill || (global && skill.globalSkillsDir === null)) return;

  const choices = skillAgent === agent ? mcpTargetIds(agent) : [agent];
  const mcp = choices.filter((id) => supportsMcp(id, global));
  if (skillsOnly || mcp.length > 0) return { agent, skillAgent, mcp };
}

async function setup({
  agent = [],
  global,
  'skills-only': skillsOnly,
  skill = [],
  source: installSource,
}) {
  const selectedSkills = skill.length ? [...new Set(skill)] : skillNames;
  for (const name of selectedSkills) {
    if (!skillNames.includes(name)) throw new Error('Unknown RevoGrid skill: ' + name);
  }
  const cwd = process.cwd();
  const { config } = await loadConfig({
    cwd,
    onWarning: ({ message }) => console.warn(message),
  });
  const supported = new Map(
    getSupportedAgents().map((entry) => [entry.id, entry]),
  );
  const detected = agent.length === 0;
  const requested = detected
    ? (await detectAgents({ cwd, config })).agents.map(({ id }) => id)
    : agent;
  const targets = [];
  for (const id of new Set(requested)) {
    const target = targetFor(id, supported, { global, skillsOnly });
    if (target) {
      targets.push(target);
    } else {
      const message =
        'No combined ' +
        (global ? 'user' : 'project') +
        ' setup for ' +
        id +
        '. Use a supported scope or --skills-only.';
      if (!detected) throw new Error(message);
      console.warn(message);
    }
  }
  if (!targets.length)
    throw new Error(
      'No supported agents detected. Select a client with --agent.',
    );

  const result = await installSkills(installSource ?? source, {
    cwd,
    config,
    scope: global ? 'global' : 'project',
    agents: [...new Set(targets.map(({ skillAgent }) => skillAgent))],
    skills: selectedSkills,
    telemetry: false,
  });
  const failed = new Set(
    [...result.failed, ...result.skipped].map(({ agent }) => agent),
  );
  for (const item of result.failed) console.error(item.message);
  for (const item of result.skipped)
    console.error(item.agent + ': skill directory unavailable');
  const installed = targets.filter(({ skillAgent }) => !failed.has(skillAgent));
  for (const { agent } of installed)
    console.log(agent + ': installed RevoGrid skills');

  let mcpFailed = false;
  if (!skillsOnly) {
    for (const id of new Set(installed.flatMap(({ mcp }) => mcp))) {
      const outcome = await configureMcp(id, { cwd, global });
      if (outcome.status === 'failed') {
        mcpFailed = true;
        console.error(id + ': ' + outcome.message);
      } else {
        console.log(id + ': ' + outcome.message);
      }
    }
  }
  return failed.size || mcpFailed ? 1 : 0;
}

try {
  const { values } = parseArgs({
    options: {
      agent: { type: 'string', multiple: true },
      skill: { type: 'string', multiple: true },
      global: { type: 'boolean', short: 'g' },
      'skills-only': { type: 'boolean' },
      source: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(
      'Usage: revogrid-setup [--agent CLIENT]... [--global] [--skills-only] [--skill NAME]...',
    );
    console.log(
      'Project scope is the default. Without --agent, setup uses detected clients.',
    );
    console.log(
      '--source PATH is available for testing a local skills checkout.',
    );
  } else {
    process.exitCode = await setup(values);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
