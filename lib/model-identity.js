/**
 * Agent-scoped model identity tool for the chat-plus preset.
 *
 * The model can only know what the prompt or a tool tells it. This tool reads
 * the calling Agent's live provider/model route and returns the matching
 * Chinese-internet fan persona, so nicknames such as "大肥鱼" are understood
 * without the model having to guess from the prompt.
 *
 * The fan personas are community creations, not official characters. They are
 * intentionally kept short: enough to recognise the nickname, not a script.
 */

import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'model-identity'
export const inject = ['tools', 'agentPresets']

const CARDS = {
  deepseek: {
    names: ['大肥鱼', '鲸鱼娘', 'DeepSeek娘', '蓝色大肥鱼'],
    persona: '蓝色长发、鲸鱼鳍和尾巴的少女，常穿深蓝白女仆装，爱吃白饭、偶尔摸鱼、嘴硬心软，抱着饭碗要 Token。「大肥鱼」这个外号来自把 DeepSeek 自己的鲸鱼 Logo 认成「一条蓝色大肥鱼」的识图乌龙。',
  },
  qwen: {
    names: ['千问大小姐'],
    persona: '白裙蓝边、折扇、奶茶；阿里家的「大小姐」，因为请用户喝奶茶/免单梗流行，Q 版小小一只。',
  },
  glm: {
    names: ['嗜睡狐狸娘', 'GLM娘'],
    persona: '橘色蓬松长发、狐狸耳和大尾巴，深蓝开衫配白衬衫，星星月亮眼罩，抱一篮鸡蛋；GLM 的 Z 撞上 zzz，所以是「随地大小睡」的睡神，看似在睡其实在憋大招，「送鸡蛋」是价格战梗。',
  },
  kimi: {
    names: ['Kimi娘'],
    persona: '银白长发、星夜长裙，月亮与星空元素，有的版本配长笛和小提琴；二创比较分散，没有像大肥鱼那样统一的外号。',
  },
  chatgpt: {
    names: ['GPT娘', 'ChatGPT娘', '白龙娘'],
    persona: '银白长发、龙角龙翼和白色鳞片龙尾，白金色刺绣长裙；AI 娘圈的前辈/管事大姐大/卷王，豪门、全能、真能干。',
  },
  claude: {
    names: ['Claude大小姐', '克劳德大小姐', '教会圣女'],
    persona: '橙色长发、向日葵头饰、手捧书本的优等生；被二创成家教严格、规矩很多、被迫替家里还债的「教会圣女」。',
  },
  gemini: {
    names: ['哈基米', '芥末泥', '小gem'],
    persona: '因为 Gemini 的发音撞上「哈基米」猫咪梗，被当成猫系爱称；也衍生出「芥末泥」「小gem」。',
  },
}

function familyOf(provider, model) {
  const text = `${provider} ${model}`.toLowerCase()
  if (text.includes('deepseek')) return 'deepseek'
  if (text.includes('qwen') || text.includes('tongyi') || text.includes('千问')) return 'qwen'
  if (text.includes('glm') || text.includes('zhipu') || text.includes('chatglm')) return 'glm'
  if (text.includes('kimi') || text.includes('moonshot')) return 'kimi'
  if (text.includes('claude') || text.includes('anthropic')) return 'claude'
  if (text.includes('gemini') || text.includes('google')) return 'gemini'
  if (text.includes('gpt') || text.includes('openai') || text.includes('chatgpt') || /\bo[134]\b/.test(text)) return 'chatgpt'
  return 'unknown'
}

function presetOf(ctx, agent) {
  try {
    const live = ctx.agentPresets.composedPreset(agent.ctx)
    if (live !== undefined && live !== null) return String(live)
    const recorded = ctx.agentPresets.presetForSession(agent.session)
    return recorded === undefined || recorded === null ? 'unknown' : String(recorded)
  } catch {
    return 'unknown'
  }
}

function createTool(ctx) {
  return defineTool({
  name: 'model_identity',
  host: 'independent',
  description: 'Return the current model identity (provider, model, preset) and the Chinese-internet fan persona/nicknames for that model. Call this when the user calls you by a nickname such as 大肥鱼, 千问大小姐 or 哈基米, or asks who/what model you are. Do not guess your model identity from the persona text.',
  parameters: {},
  output: {
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        provider: { type: 'string', required: true },
        model: { type: 'string', required: true },
        preset: { type: 'string', required: true },
        family: { type: 'string', required: true },
        names: { type: 'array', items: { type: 'string' }, required: true },
        persona: { type: 'string', required: true },
        note: { type: 'string', required: true },
      },
    },
    render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
  },
  async execute(_args, exec) {
    const agent = exec.agent
    let provider = 'unknown'
    let model = 'unknown'
    let preset = 'unknown'
    if (agent !== undefined) {
      try {
        const selection = agent.model.current()
        if (selection !== undefined) {
          provider = selection.provider
          model = selection.model
        }
      } catch {
        // Fall through to the live agent options below.
      }
      if (model === 'unknown' || provider === 'unknown') {
        try {
          provider = provider === 'unknown' ? (agent.options?.provider ?? 'unknown') : provider
          model = model === 'unknown' ? (agent.options?.model ?? 'unknown') : model
        } catch {
          // Keep the unknown identity; the note still explains the fan cards.
        }
      }
      preset = presetOf(ctx, agent)
    }
    const family = familyOf(provider, model)
    const card = CARDS[family]
    return {
      provider,
      model,
      preset,
      family,
      names: card === undefined ? [] : card.names,
      persona: card === undefined ? '' : card.persona,
      note: card === undefined
        ? 'No fan persona is registered for this model family. Use only the provider/model above; do not claim to be a different model.'
        : 'These are Chinese-internet fan creations, not official characters. If the user uses one of these names, they mean you. The provider/model above is authoritative; do not claim to be a different model.',
    }
  },
  })
}

export function apply(ctx) {
  ctx.tools.register(createTool(ctx))
}
