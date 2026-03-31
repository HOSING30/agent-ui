import { computed, nextTick, ref } from 'vue'
import { defineStore } from 'pinia'
import { streamChat } from '../api/chat'

export interface AgentMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: string
}

export interface AgentProfile {
  id: string
  name: string
  description: string
  status: 'online' | 'draft' | 'paused'
  model: string
  owner: string
  temperature: number
  successRate: number
  todayRuns: number
  knowledgeBases: string[]
  tools: string[]
}

export interface SessionRecord {
  id: string
  agentId: string
  title: string
  channel: string
  pinned?: boolean
  isStreaming?: boolean
  messages: AgentMessage[]
}

const agentsSeed: AgentProfile[] = [
  {
    id: 'growth-copilot',
    name: '增长运营助理',
    description: '负责活动复盘、素材建议和私域转化跟进。',
    status: 'online',
    model: 'GPT-4.1 / Doubao-pro',
    owner: 'Growth Team',
    temperature: 0.7,
    successRate: 96,
    todayRuns: 184,
    knowledgeBases: ['活动复盘知识库', '投放素材规范', '品牌 FAQ'],
    tools: ['飞书日历', '数据看板', '企业知识库'],
  },
  {
    id: 'support-orchestrator',
    name: '客服分诊智能体',
    description: '自动识别工单优先级，分发到人工或自助流程。',
    status: 'online',
    model: 'DeepSeek-V3 / GPT-4.1-mini',
    owner: 'Support Team',
    temperature: 0.3,
    successRate: 92,
    todayRuns: 367,
    knowledgeBases: ['售后 SOP', '退款规则', '常见异常库'],
    tools: ['工单中心', '订单查询', '退款审批'],
  },
  {
    id: 'sales-lab',
    name: '销售话术实验室',
    description: '针对不同客群生成跟进节奏和销售对话建议。',
    status: 'draft',
    model: 'Claude / GPT-4.1',
    owner: 'Sales Ops',
    temperature: 0.85,
    successRate: 88,
    todayRuns: 52,
    knowledgeBases: ['客户画像标签', '销售最佳实践'],
    tools: ['CRM', '商机评分', '邮件草拟'],
  },
]

const sessionsSeed: SessionRecord[] = [
  {
    id: 'session-growth',
    agentId: 'growth-copilot',
    title: '春季活动复盘',
    channel: 'Web Chat',
    messages: [
      {
        id: 'm1',
        role: 'system',
        content: '你是增长运营助理，需要基于知识库与工具结果给出可执行结论。',
        createdAt: '09:10',
      },
      {
        id: 'm2',
        role: 'user',
        content: '帮我总结这次春季活动 ROI 下滑的主要原因，并给出 3 条优化动作。',
        createdAt: '09:12',
      },
      {
        id: 'm3',
        role: 'assistant',
        content:
          '初步判断是投放素材疲劳、社群承接链路断层和转化页表单过长。建议先做素材轮换、社群分层触达和缩短表单字段。',
        createdAt: '09:12',
      },
    ],
  },
  {
    id: 'session-support',
    agentId: 'support-orchestrator',
    title: '退款工单分诊',
    channel: 'API',
    messages: [
      {
        id: 'm4',
        role: 'user',
        content: '用户反馈商品破损且超过 7 天，应该怎么处理？',
        createdAt: '10:08',
      },
      {
        id: 'm5',
        role: 'assistant',
        content: '已命中“破损异常”规则，建议进入人工审批，同时调订单查询和物流异常记录。',
        createdAt: '10:08',
      },
    ],
  },
  {
    id: 'session-sales',
    agentId: 'sales-lab',
    title: 'B2B 客户跟进脚本',
    channel: 'Playground',
    messages: [
      {
        id: 'm6',
        role: 'user',
        content: '给金融行业客户设计一段首次沟通话术，控制在 120 字内。',
        createdAt: '11:26',
      },
      {
        id: 'm7',
        role: 'assistant',
        content:
          '您好，我们最近帮助多家金融团队缩短了 30% 的线索响应时间。如果您愿意，我可以结合现有流程给出一个 15 分钟内可验证的自动化方案。',
        createdAt: '11:26',
      },
    ],
  },
]

function getNowTimeLabel() {
  return new Date().toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export const useWorkspaceStore = defineStore('workspace', () => {
  const agents = ref<AgentProfile[]>(agentsSeed)
  const sessions = ref<SessionRecord[]>(sessionsSeed)
  const activeAgentId = ref(agentsSeed[0].id)

  const activeAgent = computed(
    () => agents.value.find((agent) => agent.id === activeAgentId.value) ?? agents.value[0],
  )

  const sessionsForActiveAgent = computed(() =>
    sessions.value.filter((session) => session.agentId === activeAgentId.value),
  )

  const dashboardStats = computed(() => {
    const totalRuns = agents.value.reduce((sum, agent) => sum + agent.todayRuns, 0)
    const averageSuccess = Math.round(
      agents.value.reduce((sum, agent) => sum + agent.successRate, 0) / agents.value.length,
    )

    return {
      totalAgents: agents.value.length,
      onlineAgents: agents.value.filter((agent) => agent.status === 'online').length,
      totalRuns,
      averageSuccess,
    }
  })

  function selectAgent(agentId: string) {
    activeAgentId.value = agentId
  }

  function getAgentById(agentId: string) {
    return agents.value.find((agent) => agent.id === agentId) ?? null
  }

  function getSessionById(sessionId: string | null | undefined) {
    if (!sessionId) {
      return null
    }

    return sessions.value.find((session) => session.id === sessionId) ?? null
  }

  function createSession(input?: {
    agentId?: string
    title?: string
    channel?: string
  }) {
    const agentId = input?.agentId ?? activeAgent.value.id
    const title = input?.title?.trim() || `新对话 ${getNowTimeLabel()}`
    const session: SessionRecord = {
      id: crypto.randomUUID(),
      agentId,
      title,
      channel: input?.channel ?? 'Web Chat',
      messages: [],
    }

    sessions.value.unshift(session)
    activeAgentId.value = agentId
    return session
  }

  async function sendUserMessage(sessionId: string, content: string) {
    const session = getSessionById(sessionId)
    const agent = session ? getAgentById(session.agentId) : null
    const question = content.trim()

    if (!session || !agent || !question) {
      return
    }

    if (session.isStreaming) {
      throw new Error('当前会话仍在生成回复，请稍后再试')
    }

    const timestamp = getNowTimeLabel()
    const assistantMessage: AgentMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      createdAt: timestamp,
    }

    session.messages.push({
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      createdAt: timestamp,
    })
    session.messages.push(assistantMessage)
    session.isStreaming = true
    agent.todayRuns += 1

    try {
      await streamChat(
        {
          session_id: sessionId,
          question,
        },
        {
          onChunk: async (chunk) => {
            assistantMessage.content += chunk
            await nextTick()
          },
        },
      )

      if (!assistantMessage.content.trim()) {
        assistantMessage.content = '未收到有效回复内容。'
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '流式请求失败，请检查服务是否可用'

      assistantMessage.content =
        assistantMessage.content.trim() || `请求失败：${message}`
      throw error
    } finally {
      session.isStreaming = false
    }
  }

  function togglePinSession(sessionId: string) {
    const session = sessions.value.find((item) => item.id === sessionId)
    if (!session) {
      return
    }

    session.pinned = !session.pinned
  }

  function deleteSession(sessionId: string) {
    const index = sessions.value.findIndex((item) => item.id === sessionId)
    if (index === -1) {
      return
    }

    sessions.value.splice(index, 1)
  }

  return {
    agents,
    sessions,
    activeAgentId,
    activeAgent,
    sessionsForActiveAgent,
    dashboardStats,
    selectAgent,
    getAgentById,
    getSessionById,
    createSession,
    sendUserMessage,
    togglePinSession,
    deleteSession,
  }
})
