/**
 * dsh-chat-plus host plugin.
 *
 * For Sessions that run one of the configured "chat" presets it:
 *   1. creates a per-session subdirectory inside the Session's original project
 *      directory (the Workspace root) and switches the Session's effective
 *      working directory to it;
 *   2. contributes a small runtime-context line with the current time and that
 *      folder, so the model can put chat artifacts in the right place;
 *   3. restores the Workspace root when a still-blank Session switches away
 *      from a chat preset, so a coding Session never starts inside a chat folder.
 *
 * The Session header keeps its original cwd: `workspace-root/change` is the
 * documented durable event for an effective directory change, and the Session
 * stays attached to the same Workspace. Nothing in the Session store moves.
 */

import { mkdir, stat } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'

export const name = 'chat-mode-folders'
export const inject = ['agents', 'agentPresets', 'workingDirectory', 'systemPrompt']

const MANAGED_FOLDER = /^\d{4}-\d{2}-\d{2}_\d{4}_[0-9a-f]{8}$/

function pad(value) {
  return String(value).padStart(2, '0')
}

function configuredPresets(config) {
  const raw = config?.presets
  if (typeof raw === 'string' && raw.length > 0) return [raw]
  if (Array.isArray(raw)) {
    const ids = raw.filter(id => typeof id === 'string' && id.length > 0)
    if (ids.length > 0) return ids
  }
  return ['chat']
}

function selectedPreset(presets, agent) {
  try {
    const live = presets.composedPreset(agent.ctx)
    if (live !== undefined) return live
    return presets.presetForSession(agent.session) ?? undefined
  } catch {
    return undefined
  }
}

function usesChat(presets, ids, agent) {
  if (agent.session.header.origin === 'subagent') return false
  const preset = selectedPreset(presets, agent)
  return preset !== undefined && (ids.includes('*') || ids.includes(preset))
}

function folderNameFor(session) {
  const created = session.header.createdAt
  const stamp = new Date(typeof created === 'number' ? created : Date.now())
  const date = `${stamp.getFullYear()}-${pad(stamp.getMonth() + 1)}-${pad(stamp.getDate())}`
  const time = `${pad(stamp.getHours())}${pad(stamp.getMinutes())}`
  const short = String(session.id).replace(/^session-/, '').replace(/-/g, '').slice(0, 8)
  return `${date}_${time}_${short}`
}

function isManagedFolder(path, base) {
  return dirname(path) === resolve(base) && MANAGED_FOLDER.test(basename(path))
}

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

function formatNow() {
  const now = new Date()
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  return `${date} ${pad(now.getHours())}:${pad(now.getMinutes())}（${WEEKDAYS[now.getDay()]}）`
}

async function ensureChatFolder(ctx, ids, agent) {
  if (!usesChat(ctx.agentPresets, ids, agent)) return
  const session = agent.session
  const base = session.header.cwd
  if (typeof base !== 'string' || base.length === 0 || !isAbsolute(base)) return
  const current = ctx.workingDirectory.get(session)
  if (current !== base) {
    // A directory was already committed (resumed Session, or a prior run of
    // this plugin). Keep it; only recreate it when it disappeared.
    if (isManagedFolder(current, base)) {
      try {
        await stat(current)
      } catch {
        await mkdir(current, { recursive: true })
        ctx.logger.info(`chat-mode: recreated ${JSON.stringify(current)} for session ${session.id}`)
      }
    }
    return
  }
  const folder = join(base, folderNameFor(session))
  await mkdir(folder, { recursive: true })
  session.append('workspace-root/change', { cwd: folder })
  ctx.logger.info(`chat-mode: session ${session.id} works in ${JSON.stringify(folder)}`)
}

function revertIfManaged(ctx, ids, agent) {
  if (usesChat(ctx.agentPresets, ids, agent)) return
  const session = agent.session
  const base = session.header.cwd
  if (typeof base !== 'string' || base.length === 0) return
  const current = ctx.workingDirectory.get(session)
  if (current === base || !isManagedFolder(current, base)) return
  // The Session is still blank (the preset registry only allows a switch
  // before the first turn), so returning to the Workspace root is safe.
  session.append('workspace-root/change', { cwd: resolve(base) })
  ctx.logger.info(`chat-mode: session ${session.id} returned to ${JSON.stringify(resolve(base))}`)
}

function chatContextText(ctx, ids, context) {
  const agent = context.agent
  if (agent === undefined) return ''
  if (!usesChat(ctx.agentPresets, ids, agent)) return ''
  const folder = ctx.workingDirectory.get(agent.session)
  return [
    `现在的时间：${formatNow()}。`,
    `本次会话文件夹：${JSON.stringify(folder)}。`,
    '跟这次聊天有关的文件请放进这个文件夹。',
  ].join('\n')
}

export function apply(ctx, config) {
  const ids = configuredPresets(config)

  ctx.on('agent/created', async ({ agent }) => {
    try {
      await ensureChatFolder(ctx, ids, agent)
    } catch (error) {
      ctx.logger.warn(`chat-mode: could not prepare the session folder: ${String(error)}`)
    }
  })

  ctx.on('agent-preset/selected', (sessionId, agentPreset) => {
    const agent = ctx.agents.get(sessionId)
    if (agent === undefined) return
    if (ids.includes('*') || ids.includes(agentPreset)) {
      void ensureChatFolder(ctx, ids, agent).catch(error => {
        ctx.logger.warn(`chat-mode: could not prepare the session folder: ${String(error)}`)
      })
      return
    }
    try {
      revertIfManaged(ctx, ids, agent)
    } catch (error) {
      ctx.logger.warn(`chat-mode: could not restore the workspace root: ${String(error)}`)
    }
  })

  ctx.systemPrompt.context({
    name: 'chat:session',
    order: 9500,
    interpolate: false,
    text: context => chatContextText(ctx, ids, context),
  })
}
