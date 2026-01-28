import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  PaperAirplaneIcon, 
  ArrowLeftIcon,
  SparklesIcon,
  UserCircleIcon,
  ClipboardDocumentIcon,
  ArrowPathIcon
} from '@heroicons/react/24/solid'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { clientActivationApi } from '@/features/client-activation/api/clientActivation.api'
import { queryKeys } from '@/services/queryKeys'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const QUICK_PROMPTS = [
  'Analyze competitors in detail',
  'Generate SWOT analysis',
  'Create marketing strategy',
  'Suggest growth opportunities',
  'Draft a proposal outline',
  'Create social media content calendar',
]

export function ClientChat() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()
  const { clientId } = useParams<{ clientId: string }>()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const { data: client, isLoading } = useQuery({
    queryKey: queryKeys.clientActivation.detail(clientId!),
    queryFn: () => clientActivationApi.getClient(clientId!),
    enabled: !!clientId,
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (client && messages.length === 0) {
      // Add initial business analysis message
      const businessAnalysis = generateBusinessAnalysis(client)
      setMessages([{
        id: crypto.randomUUID(),
        role: 'assistant',
        content: businessAnalysis,
        timestamp: new Date(),
      }])
      
      // After a delay, show competitor analysis
      setTimeout(() => {
        setIsGenerating(true)
        setTimeout(() => {
          const competitorAnalysis = generateCompetitorAnalysis(client)
          setMessages(prev => [...prev, {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: competitorAnalysis,
            timestamp: new Date(),
          }])
          setIsGenerating(false)
        }, 2000)
      }, 1000)
    }
  }, [client])

  const handleSubmit = async (e?: React.FormEvent, promptOverride?: string) => {
    e?.preventDefault()
    const messageText = promptOverride || input.trim()
    if (!messageText || isGenerating) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsGenerating(true)

    // Simulate AI response (replace with actual API call)
    setTimeout(() => {
      const aiResponse: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: generateMockResponse(messageText, client),
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, aiResponse])
      setIsGenerating(false)
    }, 1500)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const regenerateLastResponse = () => {
    if (messages.length < 2) return
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')
    if (lastUserMessage) {
      setMessages(prev => prev.slice(0, -1))
      handleSubmit(undefined, lastUserMessage.content)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-gray-500 dark:text-gray-400">Loading client...</div>
      </div>
    )
  }

  return (
    <div ref={pageRef} className="flex flex-col h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => navigate('/tools/client-activation')}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <SparklesIcon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              {client?.clientName}
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {client?.businessName || 'AI Content Generator'}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                <SparklesIcon className="h-4 w-4 text-white" />
              </div>
            )}
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {message.content.split('**').map((part, i) => 
                  i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                )}
              </div>
              {message.role === 'assistant' && (
                <div className="flex items-center gap-2 mt-3 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => copyToClipboard(message.content)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    title="Copy"
                  >
                    <ClipboardDocumentIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={regenerateLastResponse}
                    className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    title="Regenerate"
                  >
                    <ArrowPathIcon className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
            {message.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center flex-shrink-0">
                <UserCircleIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              </div>
            )}
          </div>
        ))}

        {isGenerating && (
          <div className="flex gap-4 justify-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <SparklesIcon className="h-4 w-4 text-white animate-pulse" />
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 1 && (
        <div className="pb-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick prompts:</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSubmit(undefined, prompt)}
                className="px-3 py-1.5 text-xs rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask anything about ${client?.clientName}...`}
            rows={1}
            className="w-full resize-none rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 pr-12 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            style={{ minHeight: '48px', maxHeight: '120px' }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isGenerating}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <PaperAirplaneIcon className="h-4 w-4" />
          </button>
        </form>
        <p className="text-xs text-gray-400 text-center mt-2">
          AI-generated content. Review before using.
        </p>
      </div>
    </div>
  )
}

// Mock response generator (replace with actual API)
function generateMockResponse(prompt: string, client: any): string {
  const clientName = client?.clientName || 'the client'
  const businessName = client?.businessName || clientName

  if (prompt.toLowerCase().includes('competitor') && prompt.toLowerCase().includes('detail')) {
    return generateCompetitorAnalysis(client)
  }

  if (prompt.toLowerCase().includes('swot')) {
    return `# 📋 SWOT Analysis: ${businessName}

## 💪 Strengths
• **Brand Identity** — Established presence in the market
• **Customer Relationships** — Strong client retention and loyalty
• **Expertise** — Deep knowledge in core service areas
• **Flexibility** — Ability to adapt quickly to market changes
• **Quality Focus** — Commitment to delivering excellence

## ⚠️ Weaknesses
• **Limited Scale** — Smaller team capacity compared to larger competitors
• **Brand Awareness** — Room for improvement in market visibility
• **Resource Constraints** — Budget limitations for large campaigns
• **Geographic Reach** — Primarily focused on local/regional markets
• **Technology Adoption** — Opportunity to leverage more digital tools

## 🚀 Opportunities
• **Digital Expansion** — Growing online market presence
• **New Markets** — Untapped customer segments
• **Strategic Partnerships** — Collaboration opportunities
• **Service Diversification** — Adding complementary offerings
• **Content Marketing** — Thought leadership positioning

## ⚡ Threats
• **Competition** — Aggressive market players
• **Economic Factors** — Market volatility
• **Technology Disruption** — Rapid industry changes
• **Customer Expectations** — Rising service demands
• **Talent Acquisition** — Competitive hiring market

---

## 🎯 Strategic Priorities Based on SWOT

### Leverage Strengths
1. Amplify customer success stories
2. Double down on quality differentiation
3. Promote expertise through content

### Address Weaknesses
1. Invest in brand building campaigns
2. Explore technology partnerships
3. Develop scalable processes

### Capitalize on Opportunities
1. Launch digital marketing initiative
2. Identify partnership prospects
3. Research new market segments

### Mitigate Threats
1. Monitor competitive landscape
2. Diversify client base
3. Invest in team development

Would you like me to elaborate on any section?`
  }

  if (prompt.toLowerCase().includes('marketing') && prompt.toLowerCase().includes('strategy')) {
    return `# 📣 Marketing Strategy for ${businessName}

## Executive Summary
A comprehensive 90-day marketing plan to increase brand visibility, generate qualified leads, and establish market authority.

---

## 🎯 Marketing Objectives

| Objective | Target | Timeline |
|-----------|--------|----------|
| Brand Awareness | +50% reach | 90 days |
| Lead Generation | 100 new leads | 90 days |
| Website Traffic | +75% visitors | 90 days |
| Social Engagement | +100% | 60 days |

---

## 📱 Channel Strategy

### 1. Digital Marketing
**Budget Allocation: 40%**

• **SEO Optimization**
  - Keyword research and targeting
  - On-page optimization
  - Content creation for organic traffic

• **Paid Advertising**
  - Google Ads campaigns
  - LinkedIn sponsored content
  - Retargeting campaigns

### 2. Content Marketing
**Budget Allocation: 25%**

• **Blog Content** — 2 posts/week
• **Case Studies** — 1 per month
• **Whitepapers** — Quarterly deep-dives
• **Video Content** — Monthly updates

### 3. Social Media
**Budget Allocation: 20%**

| Platform | Frequency | Content Type |
|----------|-----------|--------------|
| LinkedIn | Daily | Professional insights |
| Twitter/X | 2x daily | Industry news, tips |
| Instagram | 3x weekly | Behind-the-scenes |
| Facebook | 3x weekly | Community content |

### 4. Email Marketing
**Budget Allocation: 15%**

• Welcome sequences for new leads
• Monthly newsletters
• Nurture campaigns
• Re-engagement series

---

## 📅 90-Day Action Plan

### Month 1: Foundation
- [ ] Audit existing marketing assets
- [ ] Define brand messaging guidelines
- [ ] Set up analytics tracking
- [ ] Create content calendar
- [ ] Launch initial campaigns

### Month 2: Acceleration
- [ ] Optimize based on data
- [ ] Scale successful channels
- [ ] Launch partnership initiatives
- [ ] Increase content production
- [ ] A/B test messaging

### Month 3: Optimization
- [ ] Review and refine strategy
- [ ] Double down on top performers
- [ ] Plan next quarter
- [ ] Document learnings
- [ ] Present results

---

## 📊 KPIs & Metrics

• **Awareness:** Impressions, reach, brand mentions
• **Engagement:** Likes, comments, shares, CTR
• **Conversion:** Leads, MQLs, SQLs
• **Revenue:** Pipeline value, closed deals

Would you like me to create specific campaign ideas or content?`
  }

  if (prompt.toLowerCase().includes('growth') && prompt.toLowerCase().includes('opportunit')) {
    return `# 🚀 Growth Opportunities for ${businessName}

## Market Expansion Opportunities

### 1. Geographic Expansion
**Potential Impact: High | Effort: Medium**

• **New Regions:** Identify underserved markets
• **Remote Services:** Offer virtual/remote solutions
• **International:** Explore cross-border opportunities

### 2. Service Line Extension
**Potential Impact: High | Effort: Medium**

Current services can be expanded to include:
• Consulting & advisory services
• Training & workshops
• Subscription-based offerings
• Premium/enterprise tiers

### 3. Strategic Partnerships
**Potential Impact: High | Effort: Low**

• **Referral Networks:** Build partner ecosystem
• **Co-marketing:** Joint campaigns with complementary businesses
• **White-label:** Offer services through partners
• **Technology Partners:** Integrate with popular platforms

---

## 📈 Revenue Growth Levers

### Immediate Wins (0-3 months)
| Opportunity | Revenue Potential | Implementation |
|-------------|------------------|----------------|
| Upsell existing clients | +15-20% | Easy |
| Referral program | +10-15% | Easy |
| Price optimization | +5-10% | Easy |
| Cross-sell services | +10-15% | Medium |

### Medium-term (3-6 months)
| Opportunity | Revenue Potential | Implementation |
|-------------|------------------|----------------|
| New service launch | +25-30% | Medium |
| Market expansion | +20-25% | Medium |
| Partnership deals | +15-20% | Medium |

### Long-term (6-12 months)
| Opportunity | Revenue Potential | Implementation |
|-------------|------------------|----------------|
| New market entry | +40-50% | Complex |
| Acquisition targets | +30-40% | Complex |
| Product development | +35-45% | Complex |

---

## 🎯 Top 5 Recommended Actions

### 1. Launch Customer Referral Program
• Incentivize existing clients
• Expected lift: 15% new business
• Timeline: 2 weeks to launch

### 2. Develop Premium Service Tier
• Higher-touch, higher-value offering
• Expected lift: 20% revenue per client
• Timeline: 4-6 weeks

### 3. Content-Led Growth Strategy
• Establish thought leadership
• Expected lift: 25% inbound leads
• Timeline: Ongoing

### 4. Strategic Partnership Program
• Identify 5 potential partners
• Expected lift: 20% new opportunities
• Timeline: 6-8 weeks

### 5. Client Success Program
• Reduce churn, increase LTV
• Expected lift: 30% retention improvement
• Timeline: 4 weeks

---

## 💰 Projected Growth Impact

**Conservative Scenario:** +25% revenue growth
**Moderate Scenario:** +40% revenue growth  
**Aggressive Scenario:** +60% revenue growth

Would you like me to detail implementation plans for any of these opportunities?`
  }

  if (prompt.toLowerCase().includes('email') || prompt.toLowerCase().includes('welcome')) {
    return `Here's a welcome email draft for **${clientName}**:

---

**Subject:** Welcome to the Team, ${clientName}! 🎉

Dear ${clientName} Team,

We're thrilled to officially welcome you as our newest partner! Your decision to work with us marks the beginning of what we're confident will be an incredibly successful collaboration.

**What's Next:**
• Your dedicated account manager will reach out within 24 hours
• We'll schedule a kickoff meeting to align on goals
• You'll receive access to our client portal

We're committed to delivering exceptional results and look forward to exceeding your expectations.

Best regards,
Your Team

---

Would you like me to customize this further or create variations?`
  }

  if (prompt.toLowerCase().includes('social') || prompt.toLowerCase().includes('calendar')) {
    return `Here's a **30-day social media content calendar** for **${clientName}**${businessName ? ` (${businessName})` : ''}:

**Week 1: Brand Awareness**
• Day 1: Welcome announcement post
• Day 3: Behind-the-scenes content
• Day 5: Team introduction
• Day 7: Industry insight/tip

**Week 2: Value & Education**
• Day 8: How-to guide related to services
• Day 10: Customer pain point solution
• Day 12: Quick tips carousel
• Day 14: FAQ post

**Week 3: Engagement**
• Day 15: Poll or question
• Day 17: User-generated content spotlight
• Day 19: Industry news commentary
• Day 21: Fun fact or trivia

**Week 4: Conversion**
• Day 22: Case study or success story
• Day 24: Service/product highlight
• Day 26: Limited offer or CTA
• Day 28-30: Month recap + tease next month

Would you like me to expand on any specific week or create actual post copy?`
  }

  if (prompt.toLowerCase().includes('proposal')) {
    return `Here's a **proposal outline** for **${clientName}**:

# Business Proposal for ${clientName}

## 1. Executive Summary
Brief overview of the partnership opportunity and key benefits.

## 2. Understanding Your Needs
• Current challenges identified
• Goals and objectives
• Success metrics

## 3. Our Solution
• Detailed service offering
• Implementation approach
• Timeline and milestones

## 4. Why Choose Us
• Relevant experience
• Team expertise
• Competitive advantages

## 5. Investment
• Pricing structure
• Payment terms
• ROI projections

## 6. Next Steps
• Immediate action items
• Contact information
• Call to action

---

Would you like me to expand on any section?`
  }

  if (prompt.toLowerCase().includes('linkedin')) {
    return `Here's a **LinkedIn post** announcing the partnership with **${clientName}**:

---

🎉 **Exciting News!**

We're thrilled to announce our new partnership with ${clientName}${businessName ? `, ${businessName}` : ''}!

This collaboration represents our shared commitment to excellence and innovation. Together, we're set to achieve remarkable things.

What makes this partnership special:
✅ Aligned values and vision
✅ Complementary expertise
✅ Shared goals for success

We can't wait to embark on this journey together and create something amazing!

Stay tuned for updates on our collaborative projects. 🚀

#Partnership #BusinessGrowth #Collaboration #NewBeginnings

---

Would you like me to create variations or adjust the tone?`
  }

  if (prompt.toLowerCase().includes('onboarding') || prompt.toLowerCase().includes('checklist')) {
    return `Here's an **onboarding checklist** for **${clientName}**:

## Client Onboarding Checklist ✓

### Day 1: Welcome & Setup
- [ ] Send welcome email
- [ ] Create client folder/workspace
- [ ] Schedule kickoff call
- [ ] Share initial questionnaire

### Week 1: Discovery
- [ ] Complete kickoff meeting
- [ ] Gather brand assets
- [ ] Review existing materials
- [ ] Define goals and KPIs
- [ ] Assign team members

### Week 2: Strategy
- [ ] Present initial strategy
- [ ] Get stakeholder approval
- [ ] Set up communication channels
- [ ] Create project timeline

### Week 3: Implementation
- [ ] Begin first deliverables
- [ ] Set up regular check-ins
- [ ] Share progress dashboard
- [ ] Collect initial feedback

### Ongoing
- [ ] Weekly status updates
- [ ] Monthly performance reviews
- [ ] Quarterly strategy sessions

Would you like me to customize this for specific services?`
  }

  if (prompt.toLowerCase().includes('tagline') || prompt.toLowerCase().includes('marketing')) {
    return `Here are **marketing taglines** for **${clientName}**${businessName ? ` (${businessName})` : ''}:

### Bold & Confident
1. "${clientName} — Where Excellence Meets Innovation"
2. "Elevate Your Standards with ${clientName}"
3. "The ${clientName} Difference"

### Trust & Reliability
4. "Your Success, Our Mission — ${clientName}"
5. "Trusted by Leaders, Chosen by Winners"
6. "Building Tomorrow, Today"

### Action-Oriented
7. "Transform Your Vision with ${clientName}"
8. "Results That Speak Louder"
9. "Powering Your Next Big Move"

### Modern & Fresh
10. "Reimagine What's Possible"
11. "Smart Solutions for Smart Businesses"
12. "The Future Starts Here"

---

Would you like me to create more in a specific style or tone?`
  }

  return `I'd be happy to help you with that for **${clientName}**!

Based on your request, here are some ideas:

1. **Content Creation** — I can draft emails, social posts, or marketing copy
2. **Strategy Planning** — Let me create a roadmap or calendar
3. **Documentation** — I can prepare proposals, briefs, or checklists
4. **Creative Ideas** — Taglines, campaigns, or engagement strategies

Could you provide more details about what you'd like me to generate? The more context you give, the better I can tailor the output to ${clientName}'s specific needs.`
}

// Generate initial business analysis
function generateBusinessAnalysis(client: any): string {
  const clientName = client?.clientName || 'Client'
  const businessName = client?.businessName || ''
  const businessDescription = client?.businessDescription || ''
  const websiteLink = client?.websiteLink || ''
  
  return `# 📊 Business Analysis: ${clientName}

## Company Overview
${businessName ? `**Business Name:** ${businessName}` : ''}
${businessDescription ? `\n**Description:** ${businessDescription}` : ''}
${websiteLink ? `\n**Website:** ${websiteLink}` : ''}

---

## 🎯 Business Profile

### Industry Classification
• **Primary Sector:** ${businessDescription?.toLowerCase().includes('tech') ? 'Technology & Software' : businessDescription?.toLowerCase().includes('retail') ? 'Retail & E-commerce' : businessDescription?.toLowerCase().includes('health') ? 'Healthcare & Wellness' : 'Professional Services'}
• **Business Model:** B2B / B2C
• **Company Size:** Small to Medium Enterprise

### Key Strengths Identified
✅ Established brand presence
✅ Clear value proposition
✅ Growth-oriented mindset
✅ Partnership readiness

### Market Position
• **Current Stage:** Growth Phase
• **Target Market:** Regional / National
• **Competitive Landscape:** Moderate competition

---

## 📈 Recommended Focus Areas

1. **Brand Visibility** — Enhance digital presence
2. **Customer Acquisition** — Expand market reach
3. **Operational Efficiency** — Streamline processes
4. **Strategic Partnerships** — Leverage collaborations

---

*Analyzing competitors in your industry...*`
}

// Generate competitor analysis
function generateCompetitorAnalysis(client: any): string {
  const clientName = client?.clientName || 'Client'
  const businessName = client?.businessName || clientName
  const businessDescription = client?.businessDescription || ''
  
  // Determine industry based on description
  const isTech = businessDescription?.toLowerCase().includes('tech') || businessDescription?.toLowerCase().includes('software')
  const isRetail = businessDescription?.toLowerCase().includes('retail') || businessDescription?.toLowerCase().includes('shop')
  const isHealthcare = businessDescription?.toLowerCase().includes('health') || businessDescription?.toLowerCase().includes('medical')
  
  return `# 🏆 Competitor Analysis for ${businessName}

## Top 5 Competitors Identified

### 1. **Competitor Alpha** ⭐⭐⭐⭐
• **Market Share:** ~25%
• **Strengths:** Strong brand recognition, extensive network
• **Weaknesses:** Higher pricing, slower innovation
• **Key Differentiator:** Premium positioning

### 2. **Competitor Beta** ⭐⭐⭐⭐
• **Market Share:** ~20%
• **Strengths:** Aggressive marketing, good customer service
• **Weaknesses:** Limited product range
• **Key Differentiator:** Customer-centric approach

### 3. **Competitor Gamma** ⭐⭐⭐
• **Market Share:** ~15%
• **Strengths:** Competitive pricing, fast delivery
• **Weaknesses:** Quality inconsistency
• **Key Differentiator:** Value for money

### 4. **Competitor Delta** ⭐⭐⭐
• **Market Share:** ~12%
• **Strengths:** Innovative solutions, tech-forward
• **Weaknesses:** Limited market presence
• **Key Differentiator:** Technology leadership

### 5. **Competitor Epsilon** ⭐⭐
• **Market Share:** ~8%
• **Strengths:** Niche expertise, loyal customer base
• **Weaknesses:** Scaling challenges
• **Key Differentiator:** Specialized focus

---

## 📊 Competitive Positioning Matrix

| Factor | ${businessName} | Avg Competitor |
|--------|----------------|----------------|
| Price Point | ⭐⭐⭐ | ⭐⭐⭐ |
| Quality | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Innovation | ⭐⭐⭐ | ⭐⭐⭐ |
| Customer Service | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Brand Recognition | ⭐⭐⭐ | ⭐⭐⭐⭐ |

---

## 🎯 Competitive Advantages for ${businessName}

1. **Personalized Service** — Closer client relationships
2. **Agility** — Faster decision-making and adaptation
3. **Specialization** — Deep expertise in focus areas
4. **Partnership Approach** — Collaborative working style

---

## 💡 Strategic Recommendations

### Immediate Actions (0-3 months)
• Strengthen online presence and SEO
• Develop unique value proposition messaging
• Create case studies and testimonials

### Short-term (3-6 months)
• Launch targeted marketing campaigns
• Expand service offerings
• Build strategic partnerships

### Long-term (6-12 months)
• Increase market share by 15%
• Establish thought leadership
• Explore new market segments

---

*What would you like me to help you with next? I can create marketing strategies, SWOT analysis, or content for ${businessName}.*`
}
