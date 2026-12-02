// cap.M1: the context cap. The only home of the cap constants and formulas.
// Pure: reads the event and the snapshot it is given and returns a verdict; the engine applies the named effect.
const RULE = 'cap.M1';
const DRAIN_RULE = 'cap.M2';
export const DEFAULT_THRESHOLD = 180000;
export const MIN_THRESHOLD = 60000;
export const MAX_THRESHOLD = 250000;
const FREEZE_NUM = 9;
const FREEZE_DEN = 10;
const HANDOFF_NAME = /^[0-9]{2,3}[a-z]?-[a-z0-9-]{1,64}\.md$/;
const LEDGER_NAME = /^[0-9]{2,3}[a-z]?-[a-z0-9-]{1,64}\.findings\.md$/;
const MAX_NAMED = 35;

const STEP_REASON = 'aico context cap: this Step reached the hand-over point. Write your Handoff with status: handover to your Output path now, then end. Every other tool is refused.';
const STOP_REASON = 'aico context cap: this Step was refused tools at the hand-over point. If your Handoff is not written yet, write it now with status: handover to your Output path. Then end.';
const FREEZE_REASON = 'aico context cap: the Lead Handoff is written. End your turn now, call no tool, with these lines: STATUS: handover; the handoff line below; next: <what the next Lead session does first>. Every tool is refused.';
const FROZEN_REASON = 'aico context cap: this Lead agent is frozen. Every tool is refused. End your turn now with these lines: STATUS: handover; the handoff line below; next: <what the next Lead session does first>.';
const DRAIN_REASON = `${DRAIN_RULE}: Steps are still running. Poll their Output paths and run step-close for each Step that finished, then end with your STATUS block. A lost Step ends blocked, without step-close.`;
const WAIT_REASON = `${RULE}: a Step is still running. Wait for it to finish before you dispatch another.`;
const ROLE_SPAWN_REASON = `${RULE}: a Role never spawns the Lead.`;
const LEAD_BG_REASON = `${RULE}: the Lead dispatches Roles in the foreground.`;
const MAIN_BG_REASON = `${RULE}: main runs the Lead in the foreground.`;
const MAIN_ONLY_LEAD_REASON = `${RULE}: main spawns only the Lead. Spawn aico:project-manager; the Lead dispatches the Roles.`;
const UNREADABLE = `${RULE}: unreadable`;
const RUN_UNREADABLE = `${RULE}: unreadable. CEO: the run state of the active run cannot be read at the hand-over point. Fix or remove the malformed lead-handover.jsonl in the run folder, or check the run state with run-state show, then retry.`;

const isObj = (v) => v !== null && typeof v === 'object';

// The freeze point: floor(threshold x 0.9), in integers.
export function freezeAt(threshold) {
  return Math.floor((threshold * FREEZE_NUM) / FREEZE_DEN);
}

// A cap value from settings: an integer in range passes; anything else gives the default and one warning.
export function resolveThreshold(raw) {
  if (Number.isInteger(raw) && raw >= MIN_THRESHOLD && raw <= MAX_THRESHOLD) return { threshold: raw, warning: null };
  let named = '';
  if (raw !== null && raw !== undefined) {
    // eslint-disable-next-line no-control-regex
    named = ` ${String(raw).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, MAX_NAMED)}`;
  }
  return {
    threshold: DEFAULT_THRESHOLD,
    warning: `aico cap: ignoring context cap${named || ' (not a number)'}, valid is ${MIN_THRESHOLD}-${MAX_THRESHOLD}; using ${DEFAULT_THRESHOLD}`,
  };
}

const deny = (message, effect) => (effect ? { v: 'deny', rule: RULE, message, effect } : { v: 'deny', rule: RULE, message });

function dirOf(normalized) {
  const i = normalized.lastIndexOf('/');
  return i === -1 ? '' : normalized.slice(0, i);
}

// 'handoff' or 'ledger' when the call is one Write of a new Handoff or findings ledger directly in the run folder.
function writeKind(event, run) {
  const tool = event.tool;
  if (tool.name !== 'Write' || !Array.isArray(tool.paths) || tool.paths.length !== 1) return null;
  const p = tool.paths[0];
  if (!isObj(p) || p.exists === true || typeof p.real !== 'string' || typeof run.folder !== 'string') return null;
  const real = p.real.replaceAll('\\', '/');
  if (real.split('/').includes('..')) return null;
  const base = real.slice(real.lastIndexOf('/') + 1);
  const kind = HANDOFF_NAME.test(base) ? 'handoff' : LEDGER_NAME.test(base) ? 'ledger' : null;
  if (!kind) return null;
  if (dirOf(real).toLowerCase() !== run.folder.replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase()) return null;
  return kind;
}

function judgeStep(event, run) {
  const kind = writeKind(event, run);
  const agent = isObj(run.agent) ? run.agent : {};
  if (kind === 'handoff' || (kind === 'ledger' && agent.ledger !== true)) return { v: 'allow', rule: RULE, effect: 'cap-step-record' };
  return deny(STEP_REASON, 'cap-step-record');
}

// The Lead agent at its hand-over point. Frozen denies every tool; a Step still running denies only a new dispatch; else the first call freezes. Main never reaches here.
function judgeLead(event, run) {
  if (run.frozen === true) return deny(FROZEN_REASON, 'cap-lead-frozen');
  if (run.stepRunning === true) return isSpawn(event) ? deny(WAIT_REASON) : { v: 'allow' };
  return deny(FREEZE_REASON, 'cap-lead-freeze');
}

const isSpawn = (event) => isObj(event.tool) && (event.tool.name === 'Agent' || event.tool.name === 'Task');
const isLeadTarget = (tool) => typeof tool.subagentType === 'string' && tool.subagentType.trim().toLowerCase() === 'project-manager';

// Spawn limits, checked before any token reading. Returns a deny or null.
function judgeSpawn(event) {
  if (!isSpawn(event)) return null;
  const tool = event.tool;
  const hasRun = isObj(event.run);
  if (event.session === 'step') {
    return tool.leadTarget === true || isLeadTarget(tool) ? deny(ROLE_SPAWN_REASON) : null;
  }
  if (event.session !== 'lead') return null;
  if (event.agentKey) return hasRun && tool.background === true ? deny(LEAD_BG_REASON) : null;
  if (tool.leadTarget === true || isLeadTarget(tool)) return tool.background === true ? deny(MAIN_BG_REASON) : null;
  return hasRun ? deny(MAIN_ONLY_LEAD_REASON) : null;
}

export function judge(event, snapshot) {
  if (!isObj(event)) return { v: 'allow' };
  const spawn = judgeSpawn(event);
  if (spawn) return spawn;
  if (!isObj(event.run)) return { v: 'allow' };
  // main (session lead, no agent) is never capped, at any token level.
  if (event.session === 'lead' && !event.agentKey) return { v: 'allow' };
  const tokens = isObj(event.tokens) ? event.tokens : {};
  if (tokens.state === 'error') return deny(UNREADABLE);
  if (!isObj(snapshot) || !Number.isInteger(snapshot.threshold) || snapshot.threshold <= 0) return deny(`${RULE}: snapshot-invalid`);
  const total = tokens.state === 'none' || !Number.isFinite(tokens.total) ? 0 : tokens.total;
  if (total < freezeAt(snapshot.threshold)) return { v: 'allow' };
  if (!isObj(event.tool)) return deny(UNREADABLE);
  if (event.run.error === true) return deny(RUN_UNREADABLE);
  return event.session === 'step' ? judgeStep(event, event.run) : judgeLead(event, event.run);
}

// SubagentStop (cap.M1): block a Step once when it was refused tools and has no Handoff on record.
// The host never re-blocks when stop_hook_active is true.
export function judgeStop(event) {
  const run = isObj(event) ? event.run : null;
  if (!isObj(run) || !isObj(run.agent) || typeof event.agentKey !== 'string') return { v: 'allow' };
  if (run.agent.deny === true && run.agent.handoff !== true) return deny(STOP_REASON);
  return { v: 'allow' };
}

// SubagentStop (cap.M2, the drain): block the Lead's stop, at any token level, while its Steps still run.
export function judgeDrain(event) {
  const run = isObj(event) ? event.run : null;
  const lead = isObj(event) && event.session === 'lead' && typeof event.agentKey === 'string' && event.agentKey !== '';
  if (lead && isObj(run) && run.stepRunning === true) return { v: 'deny', rule: DRAIN_RULE, message: DRAIN_REASON };
  return { v: 'allow' };
}
