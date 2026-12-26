import { readFileSync } from 'node:fs';
import { cases, grade } from '../cases.mjs';

const [path] = process.argv.slice(2);
if (path === '--prompts') {
  const prompts = cases.map(({ id, prompt, answer }) => ({
    id,
    prompt,
    schema: Object.fromEntries(
      Object.entries(answer).map(([field, value]) => [field, typeof value]),
    ),
  }));
  console.log(JSON.stringify(prompts));
} else if (path) {
  const answers = JSON.parse(readFileSync(path, 'utf8'));
  const failed = cases
    .filter(({ id, answer }) => grade(answer, answers[id]).length)
    .map(({ id }) => id);
  console.log(
    JSON.stringify({
      passed: cases.length - failed.length,
      total: cases.length,
      failed,
    }),
  );
  if (failed.length) process.exitCode = 1;
} else {
  throw Error('Use --prompts or provide an answers.json file');
}
