// What the hooks share. A hook reads one JSON object on its standard input and runs in the project's folder.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const input = () => { try { return JSON.parse(fs.readFileSync(0, 'utf8')); } catch { return {}; } };
// the roles of the pipeline: the definitions the plugin ships
export const roles = () => fs.readdirSync(path.join(root, '.claude', 'agents')).filter(n => n.endsWith('.md')).map(n => n.slice(0, -3));
export const role = type => String(type ?? '').split(':').pop();
// The run a hook fires in, as { id, role, transcript }: a dispatched agent, or a session that was started as one
// of the pipeline's roles (`claude --agent <role>`, the way the launcher starts each task). Such a session has no
// agent id, so its session id stands for one. null in any other session: the main one.
export function run(hook) {
  const who = role(hook.agent_type);
  if (hook.agent_id) return { id: hook.agent_id, role: who, transcript: hook.agent_transcript_path ?? null };
  return who && roles().includes(who) ? { id: hook.session_id ?? null, role: who, transcript: hook.transcript_path ?? null } : null;
}
// run one of the validators of story/validators/, with the repo's own Python and no uv, so the hook stays
// fast; it returns what it printed and whether it passed
export function validator(name, args, timeout = 60000) {
  const env = { ...process.env, PYTHONPATH: [root, process.env.PYTHONPATH].filter(Boolean).join(path.delimiter) };
  const r = spawnSync(path.join(root, '.venv', 'bin', 'python'), ['-m', `story.validators.${name}`, ...args], { encoding: 'utf8', timeout, env });
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() };
}
// hand a reason back to the model: the tool call is refused, or the agent keeps working
export function refuse(reason) { process.stderr.write(reason + '\n'); process.exit(2); }
// the story and the section a file of the book belongs to: content/[group/]<story>/...
export function place(file) {
  const rel = path.relative(process.cwd(), path.resolve(file)).split(path.sep);
  if (rel[0] !== 'content') return null;
  for (let i = 1; i < rel.length; i++) {
    if (!fs.existsSync(path.join(...rel.slice(0, i + 1), 'story.yaml'))) continue;
    const rest = rel.slice(i + 1), tail = rest.join('/');
    // a section's generator, .plans/pages050.mjs, is the section's file too
    const section = (rest[0] === 'pages' || rest[0] === '.plan' ? rest[1] : '')?.match(/^(\d{3})-/)?.[1]
      ?? tail.match(/^\.plans\/pages(\d{3})\./)?.[1] ?? null;
    return { story: rel[i], dir: rel.slice(0, i + 1).join('/'), rest, tail, section };
  }
  return null;
}
