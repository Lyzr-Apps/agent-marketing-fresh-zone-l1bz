'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  FiHome, FiFolder, FiCopy, FiDownload, FiSend, FiX,
  FiChevronLeft, FiChevronRight, FiSearch, FiCheck, FiAlertCircle,
  FiEdit, FiImage, FiFileText, FiMail, FiLayout, FiTrendingUp,
  FiHash, FiTarget, FiType, FiBookOpen, FiArrowLeft, FiSave,
  FiTrash2, FiExternalLink, FiZap, FiStar, FiLayers
} from 'react-icons/fi'

// ========== TYPES ==========

interface CampaignBrief {
  topic: string
  contentType: 'Blog' | 'Social Media' | 'Email' | 'Landing Page'
  audience: string
  tone: string
  keywords: string[]
  notes: string
}

interface KeywordAnalysis {
  primary_keyword?: string
  keyword_density?: string
  keyword_placement?: string
}

interface ContentResult {
  content_type?: string
  headline?: string
  content_body?: string
  meta_description?: string
  seo_score?: number
  keyword_analysis?: KeywordAnalysis
  heading_structure?: string[]
  improvement_suggestions?: string[]
  key_takeaways?: string[]
  cta_text?: string
  word_count?: number
}

interface GraphicResult {
  design_description?: string
  design_type?: string
  color_palette?: string
  composition_notes?: string
}

interface Project {
  id: string
  name: string
  contentType: string
  brief: CampaignBrief
  content: ContentResult | null
  graphics: GraphicResult | null
  imageUrls: string[]
  createdAt: string
  status: 'draft' | 'complete'
}

// ========== CONSTANTS ==========

const MARKETING_COORDINATOR_ID = '699ffdd05c89478b3d0770ab'
const GRAPHIC_DESIGNER_ID = '699ffdd0f4446d4de57fdbe4'

const CONTENT_TYPES: CampaignBrief['contentType'][] = ['Blog', 'Social Media', 'Email', 'Landing Page']

const TONE_OPTIONS = ['Professional', 'Casual', 'Persuasive', 'Educational']

const CONTENT_TYPE_ICONS: Record<string, React.ReactNode> = {
  'Blog': <FiFileText className="w-4 h-4" />,
  'Social Media': <FiHash className="w-4 h-4" />,
  'Email': <FiMail className="w-4 h-4" />,
  'Landing Page': <FiLayout className="w-4 h-4" />,
}

const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'sample-1',
    name: 'AI in Healthcare Blog Post',
    contentType: 'Blog',
    brief: { topic: 'AI in Healthcare', contentType: 'Blog', audience: 'Healthcare professionals', tone: 'Professional', keywords: ['AI', 'healthcare', 'machine learning'], notes: '' },
    content: {
      content_type: 'Blog',
      headline: 'How AI is Revolutionizing Healthcare in 2025',
      content_body: '## Introduction\n\nArtificial intelligence is transforming how we approach healthcare, from diagnostics to patient care.\n\n## Key Applications\n\n- **Diagnostic Imaging**: AI algorithms can detect conditions with 95% accuracy\n- **Drug Discovery**: Reducing development timelines by 40%\n- **Personalized Treatment**: Tailoring therapies to individual patient profiles\n\n## The Future\n\nAs AI continues to advance, we can expect even more innovative applications in healthcare that improve patient outcomes and reduce costs.',
      meta_description: 'Discover how AI is transforming healthcare with breakthroughs in diagnostics, drug discovery, and personalized treatment.',
      seo_score: 87,
      keyword_analysis: { primary_keyword: 'AI in healthcare', keyword_density: '2.4%', keyword_placement: 'Title, H1, first paragraph, subheadings' },
      heading_structure: ['H1: How AI is Revolutionizing Healthcare', 'H2: Introduction', 'H2: Key Applications', 'H2: The Future'],
      improvement_suggestions: ['Add internal links to related articles', 'Include more statistics and data points', 'Add a FAQ section for better SEO'],
      key_takeaways: ['AI diagnostic accuracy reaches 95%', 'Drug discovery timelines reduced by 40%', 'Personalized treatment is the future of medicine'],
      cta_text: 'Download our free AI in Healthcare whitepaper',
      word_count: 850,
    },
    graphics: { design_description: 'A futuristic healthcare dashboard with AI neural network visualizations', design_type: 'Blog Header', color_palette: 'Blue, Teal, White', composition_notes: 'Clean modern layout with gradient overlay' },
    imageUrls: [],
    createdAt: '2025-02-24T10:30:00Z',
    status: 'complete',
  },
  {
    id: 'sample-2',
    name: 'Product Launch Social Campaign',
    contentType: 'Social Media',
    brief: { topic: 'New Product Launch', contentType: 'Social Media', audience: 'Tech enthusiasts', tone: 'Casual', keywords: ['product launch', 'innovation', 'tech'], notes: '' },
    content: {
      content_type: 'Social Media',
      headline: 'Something Big is Coming!',
      content_body: 'Get ready to experience innovation like never before. Our latest product is designed to change the way you work, play, and create.\n\nStay tuned for the big reveal this Friday!\n\n#Innovation #TechLaunch #ComingSoon',
      meta_description: 'Exciting new product launch coming this Friday. Stay tuned for the big reveal.',
      seo_score: 72,
      keyword_analysis: { primary_keyword: 'product launch', keyword_density: '1.8%', keyword_placement: 'Caption, hashtags' },
      heading_structure: [],
      improvement_suggestions: ['Add a countdown timer graphic', 'Include user testimonial teasers'],
      key_takeaways: ['Builds anticipation', 'Strong hashtag strategy', 'Clear call to action'],
      cta_text: 'Follow us for the big reveal',
      word_count: 45,
    },
    graphics: null,
    imageUrls: [],
    createdAt: '2025-02-23T14:00:00Z',
    status: 'complete',
  },
  {
    id: 'sample-3',
    name: 'Welcome Email Series',
    contentType: 'Email',
    brief: { topic: 'Welcome Email', contentType: 'Email', audience: 'New subscribers', tone: 'Persuasive', keywords: ['welcome', 'onboarding', 'getting started'], notes: '' },
    content: null,
    graphics: null,
    imageUrls: [],
    createdAt: '2025-02-22T09:15:00Z',
    status: 'draft',
  },
]

const AGENT_INFO = [
  { id: MARKETING_COORDINATOR_ID, name: 'Marketing Coordinator', purpose: 'Orchestrates content creation and SEO optimization' },
  { id: GRAPHIC_DESIGNER_ID, name: 'Graphic Designer', purpose: 'Generates marketing visuals with DALL-E 3' },
]

// ========== HELPER FUNCTIONS ==========

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function getSeoColor(score: number): string {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-500'
}

function getSeoLabel(score: number): string {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  return 'Needs Work'
}

// ========== SPINNER ==========

function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn("animate-spin", className)} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

// ========== ERROR BOUNDARY ==========

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ========== SEO SCORE RING ==========

function SeoScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 40
  const offset = circumference - (score / 100) * circumference
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444'

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
        <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-1000" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color }}>{score}</span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">SEO</span>
      </div>
    </div>
  )
}

// ========== KEYWORD TAG INPUT ==========

function KeywordInput({
  keywords,
  onAdd,
  onRemove,
}: {
  keywords: string[]
  onAdd: (kw: string) => void
  onRemove: (idx: number) => void
}) {
  const [inputVal, setInputVal] = useState('')

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputVal.trim()) {
      e.preventDefault()
      onAdd(inputVal.trim())
      setInputVal('')
    }
    if (e.key === 'Backspace' && !inputVal && keywords.length > 0) {
      onRemove(keywords.length - 1)
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5 p-2 rounded-lg border border-border bg-background min-h-[42px] items-center">
      {keywords.map((kw, idx) => (
        <Badge key={idx} variant="secondary" className="gap-1 text-xs pl-2 pr-1 py-0.5">
          {kw}
          <button onClick={() => onRemove(idx)} className="ml-0.5 hover:text-destructive transition-colors">
            <FiX className="w-3 h-3" />
          </button>
        </Badge>
      ))}
      <input
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={keywords.length === 0 ? 'Type keyword, press Enter...' : ''}
        className="flex-1 min-w-[100px] bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  )
}

// ========== CONTENT TYPE CHIP GROUP ==========

function ContentTypeChips({
  selected,
  onSelect,
}: {
  selected: CampaignBrief['contentType']
  onSelect: (t: CampaignBrief['contentType']) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {CONTENT_TYPES.map((type) => (
        <button
          key={type}
          onClick={() => onSelect(type)}
          className={cn("flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-200", selected === type ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20" : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground")}
        >
          {CONTENT_TYPE_ICONS[type]}
          {type}
        </button>
      ))}
    </div>
  )
}

// ========== SIDEBAR COMPONENT ==========

function AppSidebar({
  activeScreen,
  setActiveScreen,
  collapsed,
  setCollapsed,
}: {
  activeScreen: string
  setActiveScreen: (s: string) => void
  collapsed: boolean
  setCollapsed: (b: boolean) => void
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
    { id: 'projects-history', label: 'Projects', icon: <FiFolder className="w-5 h-5" /> },
  ]

  return (
    <div className={cn("h-screen flex flex-col border-r border-border bg-card/80 backdrop-blur-[16px] transition-all duration-300 flex-shrink-0", collapsed ? "w-16" : "w-60")}>
      <div className="flex items-center justify-between p-4 h-16">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <FiZap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm tracking-tight whitespace-nowrap">Command Center</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto flex-shrink-0">
            <FiZap className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
      </div>
      <div className="px-3 mb-1">
        <button onClick={() => setCollapsed(!collapsed)} className="w-full flex items-center justify-center p-1.5 rounded-lg hover:bg-muted transition-colors">
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>
      <Separator />
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => (
          <TooltipProvider key={item.id}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setActiveScreen(item.id)}
                  className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200", activeScreen === item.id || (activeScreen === 'content-output' && item.id === 'dashboard') ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
                >
                  {item.icon}
                  {!collapsed && <span>{item.label}</span>}
                </button>
              </TooltipTrigger>
              {collapsed && <TooltipContent side="right">{item.label}</TooltipContent>}
            </Tooltip>
          </TooltipProvider>
        ))}
      </nav>
      <Separator />
      <div className="p-3">
        {!collapsed ? (
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 mb-1">Agents</p>
            {AGENT_INFO.map((agent) => (
              <div key={agent.id} className="flex items-start gap-2 px-2 py-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{agent.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {AGENT_INFO.map((agent) => (
              <TooltipProvider key={agent.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  </TooltipTrigger>
                  <TooltipContent side="right">{agent.name}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ========== HEADER COMPONENT ==========

function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="h-16 flex items-center justify-between px-6 border-b border-border bg-card/50 backdrop-blur-[16px] flex-shrink-0">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight truncate">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Badge variant="outline" className="text-xs font-normal border-primary/30 text-primary">
          <FiZap className="w-3 h-3 mr-1" />
          AI Powered
        </Badge>
      </div>
    </div>
  )
}

// ========== DASHBOARD SCREEN ==========

function DashboardScreen({
  brief,
  setBrief,
  onGenerate,
  isGenerating,
  projects,
  onOpenProject,
  error,
}: {
  brief: CampaignBrief
  setBrief: React.Dispatch<React.SetStateAction<CampaignBrief>>
  onGenerate: () => void
  isGenerating: boolean
  projects: Project[]
  onOpenProject: (p: Project) => void
  error: string | null
}) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader title="Marketing Command Center" subtitle="Create AI-powered marketing campaigns" />
      <ScrollArea className="flex-1">
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Campaign Brief Form */}
            <div className="lg:col-span-2">
              <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FiEdit className="w-4 h-4 text-primary" />
                    Campaign Brief
                  </CardTitle>
                  <CardDescription className="text-xs">Define your content strategy and let AI create optimized marketing content.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Content Type</Label>
                    <ContentTypeChips selected={brief.contentType} onSelect={(t) => setBrief(prev => ({ ...prev, contentType: t }))} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="topic" className="text-xs font-medium">Topic *</Label>
                    <Input
                      id="topic"
                      placeholder="e.g. The Future of Remote Work in 2025"
                      value={brief.topic}
                      onChange={(e) => setBrief(prev => ({ ...prev, topic: e.target.value }))}
                      className="bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="audience" className="text-xs font-medium">Target Audience</Label>
                    <Input
                      id="audience"
                      placeholder="e.g. Marketing professionals, ages 25-45"
                      value={brief.audience}
                      onChange={(e) => setBrief(prev => ({ ...prev, audience: e.target.value }))}
                      className="bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Tone</Label>
                    <Select value={brief.tone} onValueChange={(v) => setBrief(prev => ({ ...prev, tone: v }))}>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select tone..." />
                      </SelectTrigger>
                      <SelectContent>
                        {TONE_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Primary Keywords</Label>
                    <KeywordInput
                      keywords={brief.keywords}
                      onAdd={(kw) => setBrief(prev => ({ ...prev, keywords: [...prev.keywords, kw] }))}
                      onRemove={(idx) => setBrief(prev => ({ ...prev, keywords: prev.keywords.filter((_, i) => i !== idx) }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-xs font-medium">Additional Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Any special requirements, references, or guidelines..."
                      value={brief.notes}
                      onChange={(e) => setBrief(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                      className="bg-background resize-none"
                    />
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 p-3 rounded-lg border border-destructive/50 bg-destructive/5 text-sm">
                      <FiAlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-destructive">Generation Failed</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={onGenerate}
                    disabled={!brief.topic.trim() || isGenerating}
                    className="w-full h-11 text-sm font-semibold shadow-md shadow-primary/20 transition-all duration-200"
                  >
                    {isGenerating ? (
                      <>
                        <Spinner className="w-4 h-4 mr-2" />
                        Generating Content...
                      </>
                    ) : (
                      <>
                        <FiSend className="w-4 h-4 mr-2" />
                        Generate Content
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Recent Projects */}
            <div className="lg:col-span-3">
              <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FiFolder className="w-4 h-4 text-primary" />
                    Recent Projects
                  </CardTitle>
                  <CardDescription className="text-xs">Your latest marketing campaigns and content projects.</CardDescription>
                </CardHeader>
                <CardContent>
                  {projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mb-4">
                        <FiLayers className="w-7 h-7 text-muted-foreground" />
                      </div>
                      <h3 className="font-medium text-sm mb-1">No projects yet</h3>
                      <p className="text-xs text-muted-foreground max-w-[250px]">Create your first campaign using the brief form to get started.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {projects.slice(0, 6).map((project) => (
                        <button
                          key={project.id}
                          onClick={() => onOpenProject(project)}
                          className="text-left p-4 rounded-xl border border-border bg-background hover:border-primary/40 hover:shadow-md transition-all duration-200 group"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <Badge variant="secondary" className="text-[10px] gap-1 px-2 py-0.5">
                              {CONTENT_TYPE_ICONS[project.contentType]}
                              {project.contentType}
                            </Badge>
                            <Badge variant={project.status === 'complete' ? 'default' : 'outline'} className={cn("text-[10px] px-1.5 py-0", project.status === 'complete' ? 'bg-green-500/10 text-green-700 border-green-200' : '')}>
                              {project.status === 'complete' ? 'Complete' : 'Draft'}
                            </Badge>
                          </div>
                          <h4 className="font-medium text-sm mb-1 group-hover:text-primary transition-colors truncate">{project.name}</h4>
                          <p className="text-xs text-muted-foreground">{formatDate(project.createdAt)}</p>
                          {project.content?.headline && (
                            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{project.content.headline}</p>
                          )}
                          {project.imageUrls.length > 0 && (
                            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                              <FiImage className="w-3 h-3" />
                              <span>{project.imageUrls.length} graphic{project.imageUrls.length > 1 ? 's' : ''}</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

// ========== CONTENT OUTPUT SCREEN ==========

function ContentOutputScreen({
  brief,
  content,
  graphics,
  imageUrls,
  isGeneratingGraphics,
  onGenerateGraphics,
  onSaveProject,
  onBack,
  seoSidebarOpen,
  setSeoSidebarOpen,
  activeAgentId,
  graphicsError,
}: {
  brief: CampaignBrief
  content: ContentResult | null
  graphics: GraphicResult | null
  imageUrls: string[]
  isGeneratingGraphics: boolean
  onGenerateGraphics: () => void
  onSaveProject: () => void
  onBack: () => void
  seoSidebarOpen: boolean
  setSeoSidebarOpen: (b: boolean) => void
  activeAgentId: string | null
  graphicsError: string | null
}) {
  const [copiedContent, setCopiedContent] = useState(false)
  const [copiedMeta, setCopiedMeta] = useState(false)
  const [savedFeedback, setSavedFeedback] = useState(false)

  const handleCopyContent = useCallback(async () => {
    const text = `${content?.headline ?? ''}\n\n${content?.content_body ?? ''}`
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopiedContent(true)
      setTimeout(() => setCopiedContent(false), 2000)
    }
  }, [content])

  const handleCopyMeta = useCallback(async () => {
    const ok = await copyToClipboard(content?.meta_description ?? '')
    if (ok) {
      setCopiedMeta(true)
      setTimeout(() => setCopiedMeta(false), 2000)
    }
  }, [content])

  const handleSave = useCallback(() => {
    onSaveProject()
    setSavedFeedback(true)
    setTimeout(() => setSavedFeedback(false), 2000)
  }, [onSaveProject])

  const seoScore = typeof content?.seo_score === 'number' ? content.seo_score : 0
  const headingStructure = Array.isArray(content?.heading_structure) ? content.heading_structure : []
  const improvementSuggestions = Array.isArray(content?.improvement_suggestions) ? content.improvement_suggestions : []
  const keyTakeaways = Array.isArray(content?.key_takeaways) ? content.key_takeaways : []

  const handleDownloadImage = useCallback((url: string, idx: number) => {
    const a = document.createElement('a')
    a.href = url
    a.target = '_blank'
    a.download = `marketing-graphic-${idx + 1}.png`
    a.click()
  }, [])

  const handleDownloadAll = useCallback(() => {
    imageUrls.forEach((url, idx) => {
      setTimeout(() => {
        const a = document.createElement('a')
        a.href = url
        a.target = '_blank'
        a.download = `marketing-graphic-${idx + 1}.png`
        a.click()
      }, idx * 300)
    })
  }, [imageUrls])

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader title="Content Output" subtitle={content?.headline ?? brief.topic} />

      {/* Action Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/30 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onBack} className="text-xs gap-1.5">
            <FiArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </Button>
          {content?.content_type && (
            <Badge variant="secondary" className="text-xs gap-1">
              {CONTENT_TYPE_ICONS[content.content_type] ?? null}
              {content.content_type}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopyContent} className="text-xs gap-1.5">
            {copiedContent ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5" />}
            {copiedContent ? 'Copied' : 'Copy Content'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleSave} className="text-xs gap-1.5">
            {savedFeedback ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiSave className="w-3.5 h-3.5" />}
            {savedFeedback ? 'Saved!' : 'Save Project'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSeoSidebarOpen(!seoSidebarOpen)} className="text-xs gap-1.5">
            <FiTrendingUp className="w-3.5 h-3.5" />
            {seoSidebarOpen ? 'Hide SEO' : 'Show SEO'}
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6">
          <div className={cn("grid gap-6", seoSidebarOpen ? "grid-cols-1 lg:grid-cols-5" : "grid-cols-1")}>
            {/* Content Panel */}
            <div className={cn(seoSidebarOpen ? "lg:col-span-3" : "max-w-4xl")}>
              <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                <CardContent className="p-6 space-y-5">
                  {/* Headline */}
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight leading-tight">{content?.headline ?? 'Untitled'}</h1>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {(content?.word_count ?? 0) > 0 && (
                        <span className="flex items-center gap-1">
                          <FiType className="w-3 h-3" />
                          {content?.word_count} words
                        </span>
                      )}
                      {content?.cta_text && (
                        <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
                          CTA: {content.cta_text}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Content Body */}
                  <div className="prose-sm">
                    {renderMarkdown(content?.content_body ?? '')}
                  </div>

                  {/* Key Takeaways */}
                  {keyTakeaways.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                          <FiStar className="w-4 h-4 text-primary" />
                          Key Takeaways
                        </h3>
                        <ul className="space-y-2">
                          {keyTakeaways.map((takeaway, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                              <FiCheck className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{takeaway}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}

                  {/* CTA */}
                  {content?.cta_text && (
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Call to Action</p>
                      <p className="text-sm font-semibold text-primary">{content.cta_text}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Graphics Section */}
              <Card className="mt-6 backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FiImage className="w-4 h-4 text-primary" />
                    Marketing Graphics
                  </CardTitle>
                  <CardDescription className="text-xs">AI-generated visuals for your campaign.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!graphics && imageUrls.length === 0 && !isGeneratingGraphics && !graphicsError && (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 rounded-xl bg-muted/60 flex items-center justify-center mx-auto mb-3">
                        <FiImage className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">Generate visuals to complement your content.</p>
                      <Button onClick={onGenerateGraphics} disabled={isGeneratingGraphics} className="gap-1.5 shadow-md shadow-primary/20">
                        <FiImage className="w-4 h-4" />
                        Generate Graphics
                      </Button>
                    </div>
                  )}

                  {graphicsError && (
                    <div className="flex items-start gap-2 p-3 rounded-lg border border-destructive/50 bg-destructive/5 text-sm">
                      <FiAlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-destructive">Graphics Generation Failed</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{graphicsError}</p>
                        <Button variant="outline" size="sm" onClick={onGenerateGraphics} className="mt-2 text-xs">Try Again</Button>
                      </div>
                    </div>
                  )}

                  {isGeneratingGraphics && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                        <Spinner className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-sm font-medium">Generating marketing visuals...</p>
                          <p className="text-xs text-muted-foreground">This may take a moment</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Skeleton className="h-40 rounded-xl" />
                        <Skeleton className="h-40 rounded-xl" />
                      </div>
                    </div>
                  )}

                  {/* Graphics metadata */}
                  {graphics && !isGeneratingGraphics && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      {graphics.design_type && (
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Design Type</p>
                          <p className="text-sm font-medium">{graphics.design_type}</p>
                        </div>
                      )}
                      {graphics.color_palette && (
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Color Palette</p>
                          <p className="text-sm font-medium">{graphics.color_palette}</p>
                        </div>
                      )}
                      {graphics.design_description && (
                        <div className="p-3 rounded-lg bg-muted/30 sm:col-span-2">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Description</p>
                          <p className="text-sm">{graphics.design_description}</p>
                        </div>
                      )}
                      {graphics.composition_notes && (
                        <div className="p-3 rounded-lg bg-muted/30 sm:col-span-2">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Composition Notes</p>
                          <p className="text-sm">{graphics.composition_notes}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Image Gallery */}
                  {imageUrls.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-medium">{imageUrls.length} Generated Image{imageUrls.length > 1 ? 's' : ''}</p>
                        {imageUrls.length > 1 && (
                          <Button variant="outline" size="sm" onClick={handleDownloadAll} className="text-xs gap-1">
                            <FiDownload className="w-3 h-3" />
                            Download All
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {imageUrls.map((url, idx) => (
                          <div key={idx} className="relative group rounded-xl overflow-hidden border border-border">
                            <img src={url} alt={`Marketing graphic ${idx + 1}`} className="w-full h-48 object-cover" loading="lazy" />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                              <div className="flex gap-2">
                                <a href={url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/90 hover:bg-white transition-colors">
                                  <FiExternalLink className="w-4 h-4 text-foreground" />
                                </a>
                                <button onClick={() => handleDownloadImage(url, idx)} className="p-2 rounded-lg bg-white/90 hover:bg-white transition-colors">
                                  <FiDownload className="w-4 h-4 text-foreground" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Regenerate button if graphics already exist */}
                  {graphics && !isGeneratingGraphics && (
                    <div className="pt-2">
                      <Button variant="outline" size="sm" onClick={onGenerateGraphics} className="gap-1.5 text-xs">
                        <FiImage className="w-3.5 h-3.5" />
                        Regenerate Graphics
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* SEO Sidebar */}
            {seoSidebarOpen && (
              <div className="lg:col-span-2 space-y-4">
                {/* SEO Score */}
                <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-sm flex items-center gap-2">
                        <FiTrendingUp className="w-4 h-4 text-primary" />
                        SEO Score
                      </h3>
                      <Badge className={cn("text-xs", seoScore >= 80 ? 'bg-green-500/10 text-green-700 border-green-200' : seoScore >= 60 ? 'bg-yellow-500/10 text-yellow-700 border-yellow-200' : 'bg-red-500/10 text-red-700 border-red-200')} variant="outline">
                        {getSeoLabel(seoScore)}
                      </Badge>
                    </div>
                    <div className="flex justify-center mb-2">
                      <SeoScoreRing score={seoScore} />
                    </div>
                  </CardContent>
                </Card>

                {/* Keyword Analysis */}
                <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                  <CardContent className="p-5 space-y-3">
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <FiTarget className="w-4 h-4 text-primary" />
                      Keyword Analysis
                    </h3>
                    <div className="space-y-2.5">
                      {content?.keyword_analysis?.primary_keyword && (
                        <div className="p-2.5 rounded-lg bg-muted/30">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Primary Keyword</p>
                          <p className="text-sm font-medium mt-0.5">{content.keyword_analysis.primary_keyword}</p>
                        </div>
                      )}
                      {content?.keyword_analysis?.keyword_density && (
                        <div className="p-2.5 rounded-lg bg-muted/30">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Keyword Density</p>
                          <p className="text-sm font-medium mt-0.5">{content.keyword_analysis.keyword_density}</p>
                        </div>
                      )}
                      {content?.keyword_analysis?.keyword_placement && (
                        <div className="p-2.5 rounded-lg bg-muted/30">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Placement</p>
                          <p className="text-sm mt-0.5">{content.keyword_analysis.keyword_placement}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Meta Description */}
                <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm flex items-center gap-2">
                        <FiBookOpen className="w-4 h-4 text-primary" />
                        Meta Description
                      </h3>
                      <button onClick={handleCopyMeta} className="p-1 rounded hover:bg-muted transition-colors">
                        {copiedMeta ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5 text-muted-foreground" />}
                      </button>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border">
                      <p className="text-sm leading-relaxed">{content?.meta_description ?? 'No meta description generated'}</p>
                      <p className="text-[10px] text-muted-foreground mt-2">{(content?.meta_description ?? '').length} / 160 characters</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Heading Structure */}
                {headingStructure.length > 0 && (
                  <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                    <CardContent className="p-5 space-y-3">
                      <h3 className="font-semibold text-sm flex items-center gap-2">
                        <FiHash className="w-4 h-4 text-primary" />
                        Heading Structure
                      </h3>
                      <ul className="space-y-1.5">
                        {headingStructure.map((heading, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm">
                            <FiCheck className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
                            <span className="text-xs">{heading}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Improvement Suggestions */}
                {improvementSuggestions.length > 0 && (
                  <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                    <CardContent className="p-5 space-y-3">
                      <h3 className="font-semibold text-sm flex items-center gap-2">
                        <FiAlertCircle className="w-4 h-4 text-yellow-600" />
                        Improvement Suggestions
                      </h3>
                      <div className="space-y-1.5">
                        {improvementSuggestions.map((suggestion, idx) => (
                          <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-yellow-50/50 border border-yellow-200/50">
                            <span className="text-yellow-600 mt-0.5 flex-shrink-0 text-xs font-bold">{idx + 1}.</span>
                            <span className="text-xs text-yellow-800">{suggestion}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

// ========== CONTENT LOADING SCREEN ==========

function ContentLoadingScreen() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader title="Generating Content" subtitle="AI is creating your optimized content..." />
      <ScrollArea className="flex-1">
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-4">
              <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                <CardContent className="p-6 space-y-5">
                  <div className="flex items-center gap-3 mb-6">
                    <Spinner className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Creating & optimizing your content...</p>
                      <p className="text-xs text-muted-foreground">The Marketing Coordinator is orchestrating content creation and SEO analysis</p>
                    </div>
                  </div>
                  <Skeleton className="h-8 w-3/4 rounded-lg" />
                  <Skeleton className="h-4 w-full rounded" />
                  <Skeleton className="h-4 w-5/6 rounded" />
                  <Skeleton className="h-4 w-full rounded" />
                  <div className="h-4" />
                  <Skeleton className="h-4 w-2/3 rounded" />
                  <Skeleton className="h-4 w-full rounded" />
                  <Skeleton className="h-4 w-4/5 rounded" />
                  <div className="h-4" />
                  <Skeleton className="h-4 w-full rounded" />
                  <Skeleton className="h-4 w-3/4 rounded" />
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-2 space-y-4">
              <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                <CardContent className="p-5 space-y-4">
                  <Skeleton className="h-24 w-24 rounded-full mx-auto" />
                  <Skeleton className="h-4 w-1/2 mx-auto rounded" />
                </CardContent>
              </Card>
              <Card className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md">
                <CardContent className="p-5 space-y-3">
                  <Skeleton className="h-4 w-1/3 rounded" />
                  <Skeleton className="h-3 w-full rounded" />
                  <Skeleton className="h-3 w-5/6 rounded" />
                  <Skeleton className="h-3 w-4/5 rounded" />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

// ========== PROJECTS HISTORY SCREEN ==========

function ProjectsHistoryScreen({
  projects,
  onOpenProject,
  onDeleteProject,
}: {
  projects: Project[]
  onOpenProject: (p: Project) => void
  onDeleteProject: (id: string) => void
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string | null>(null)

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.content?.headline ?? '').toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = !filterType || p.contentType === filterType
      return matchesSearch && matchesType
    })
  }, [projects, searchQuery, filterType])

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader title="Projects History" subtitle={`${projects.length} campaign${projects.length !== 1 ? 's' : ''} total`} />
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterType(null)}
                className={cn("px-3 py-2 rounded-lg border text-xs font-medium transition-all", !filterType ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/40")}
              >
                All
              </button>
              {CONTENT_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(filterType === type ? null : type)}
                  className={cn("px-3 py-2 rounded-lg border text-xs font-medium transition-all flex items-center gap-1", filterType === type ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/40")}
                >
                  {CONTENT_TYPE_ICONS[type]}
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Projects Grid */}
          {filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mb-4">
                <FiFolder className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-sm mb-1">{projects.length === 0 ? 'No projects yet' : 'No matching projects'}</h3>
              <p className="text-xs text-muted-foreground max-w-[250px]">
                {projects.length === 0 ? 'Create your first campaign from the Dashboard.' : 'Try adjusting your search or filters.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((project) => (
                <Card key={project.id} className="backdrop-blur-[16px] bg-white/75 border-white/[0.18] shadow-md hover:shadow-lg transition-all duration-200 group cursor-pointer" onClick={() => onOpenProject(project)}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary" className="text-[10px] gap-1 px-2 py-0.5">
                        {CONTENT_TYPE_ICONS[project.contentType]}
                        {project.contentType}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Badge variant={project.status === 'complete' ? 'default' : 'outline'} className={cn("text-[10px] px-1.5 py-0", project.status === 'complete' ? 'bg-green-500/10 text-green-700 border-green-200' : '')}>
                          {project.status === 'complete' ? 'Complete' : 'Draft'}
                        </Badge>
                        <button
                          onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id) }}
                          className="p-1 rounded hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <FiTrash2 className="w-3 h-3 text-destructive" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm group-hover:text-primary transition-colors">{project.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(project.createdAt)}</p>
                    </div>
                    {project.content?.headline && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{project.content.headline}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                      {(project.content?.seo_score ?? 0) > 0 && (
                        <span className={cn("flex items-center gap-1 font-medium", getSeoColor(project.content?.seo_score ?? 0))}>
                          <FiTrendingUp className="w-3 h-3" />
                          SEO: {project.content?.seo_score}
                        </span>
                      )}
                      {project.imageUrls.length > 0 && (
                        <span className="flex items-center gap-1">
                          <FiImage className="w-3 h-3" />
                          {project.imageUrls.length} graphic{project.imageUrls.length > 1 ? 's' : ''}
                        </span>
                      )}
                      {(project.content?.word_count ?? 0) > 0 && (
                        <span className="flex items-center gap-1">
                          <FiType className="w-3 h-3" />
                          {project.content?.word_count}w
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

// ========== MAIN PAGE COMPONENT ==========

export default function Page() {
  // Screen state
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'content-output' | 'projects-history'>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [seoSidebarOpen, setSeoSidebarOpen] = useState(true)

  // Sample data toggle
  const [sampleMode, setSampleMode] = useState(false)

  // Campaign brief state
  const [brief, setBrief] = useState<CampaignBrief>({
    topic: '',
    contentType: 'Blog',
    audience: '',
    tone: 'Professional',
    keywords: [],
    notes: '',
  })

  // Agent responses
  const [contentResult, setContentResult] = useState<ContentResult | null>(null)
  const [graphicsResult, setGraphicsResult] = useState<GraphicResult | null>(null)
  const [imageUrls, setImageUrls] = useState<string[]>([])

  // Loading states
  const [isGeneratingContent, setIsGeneratingContent] = useState(false)
  const [isGeneratingGraphics, setIsGeneratingGraphics] = useState(false)

  // Error states
  const [contentError, setContentError] = useState<string | null>(null)
  const [graphicsError, setGraphicsError] = useState<string | null>(null)

  // Agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Projects
  const [projects, setProjects] = useState<Project[]>([])

  // Current project id for saving
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null)

  // Load projects from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('mcc_projects')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setProjects(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save projects to localStorage
  const saveProjectsToStorage = useCallback((updatedProjects: Project[]) => {
    try {
      localStorage.setItem('mcc_projects', JSON.stringify(updatedProjects))
    } catch {
      // ignore
    }
  }, [])

  // Apply sample data
  useEffect(() => {
    if (sampleMode) {
      setBrief({
        topic: 'The Future of Remote Work in 2025',
        contentType: 'Blog',
        audience: 'HR professionals and business leaders',
        tone: 'Professional',
        keywords: ['remote work', 'hybrid work', 'productivity', 'future of work'],
        notes: 'Include statistics and case studies. Focus on actionable insights.',
      })
      setProjects((prev) => {
        const sampleIds = SAMPLE_PROJECTS.map(sp => sp.id)
        const nonSamples = prev.filter(p => !sampleIds.includes(p.id))
        const merged = [...SAMPLE_PROJECTS, ...nonSamples]
        saveProjectsToStorage(merged)
        return merged
      })
    } else {
      setBrief({
        topic: '',
        contentType: 'Blog',
        audience: '',
        tone: 'Professional',
        keywords: [],
        notes: '',
      })
      setProjects((prev) => {
        const sampleIds = SAMPLE_PROJECTS.map(sp => sp.id)
        const nonSamples = prev.filter(p => !sampleIds.includes(p.id))
        saveProjectsToStorage(nonSamples)
        return nonSamples
      })
    }
  }, [sampleMode, saveProjectsToStorage])

  // Generate content handler
  const handleGenerateContent = useCallback(async () => {
    if (!brief.topic.trim()) return

    setIsGeneratingContent(true)
    setContentError(null)
    setContentResult(null)
    setGraphicsResult(null)
    setImageUrls([])
    setGraphicsError(null)
    setActiveAgentId(MARKETING_COORDINATOR_ID)
    setActiveScreen('content-output')
    setCurrentProjectId(null)

    const message = `Campaign Brief:
Topic: ${brief.topic}
Content Type: ${brief.contentType}
Target Audience: ${brief.audience || 'General audience'}
Tone: ${brief.tone}
Primary Keywords: ${brief.keywords.length > 0 ? brief.keywords.join(', ') : 'None specified'}
Additional Notes: ${brief.notes || 'None'}

Please create SEO-optimized ${brief.contentType} content based on this brief.`

    try {
      const result = await callAIAgent(message, MARKETING_COORDINATOR_ID)
      if (result.success) {
        const data = result?.response?.result
        const contentData: ContentResult = {
          content_type: data?.content_type ?? brief.contentType,
          headline: data?.headline ?? '',
          content_body: data?.content_body ?? '',
          meta_description: data?.meta_description ?? '',
          seo_score: typeof data?.seo_score === 'number' ? data.seo_score : 0,
          keyword_analysis: {
            primary_keyword: data?.keyword_analysis?.primary_keyword ?? '',
            keyword_density: data?.keyword_analysis?.keyword_density ?? '',
            keyword_placement: data?.keyword_analysis?.keyword_placement ?? '',
          },
          heading_structure: Array.isArray(data?.heading_structure) ? data.heading_structure : [],
          improvement_suggestions: Array.isArray(data?.improvement_suggestions) ? data.improvement_suggestions : [],
          key_takeaways: Array.isArray(data?.key_takeaways) ? data.key_takeaways : [],
          cta_text: data?.cta_text ?? '',
          word_count: typeof data?.word_count === 'number' ? data.word_count : 0,
        }
        setContentResult(contentData)
      } else {
        setContentError(result?.error ?? result?.response?.message ?? 'Failed to generate content. Please try again.')
        setActiveScreen('dashboard')
      }
    } catch (err) {
      setContentError(err instanceof Error ? err.message : 'An unexpected error occurred.')
      setActiveScreen('dashboard')
    } finally {
      setIsGeneratingContent(false)
      setActiveAgentId(null)
    }
  }, [brief])

  // Generate graphics handler
  const handleGenerateGraphics = useCallback(async () => {
    if (!contentResult) return

    setIsGeneratingGraphics(true)
    setGraphicsError(null)
    setActiveAgentId(GRAPHIC_DESIGNER_ID)

    const message = `Create marketing visuals for the following campaign:
Topic: ${brief.topic}
Content Type: ${brief.contentType}
Target Audience: ${brief.audience || 'General audience'}
Headline: ${contentResult?.headline ?? ''}
Content Summary: ${(contentResult?.content_body ?? '').substring(0, 500)}

Please generate professional marketing graphics suitable for ${brief.contentType} content including social media graphics, banners, and brand visuals.`

    try {
      const result = await callAIAgent(message, GRAPHIC_DESIGNER_ID)
      if (result.success) {
        const imgData = result?.response?.result
        const graphicData: GraphicResult = {
          design_description: imgData?.design_description ?? '',
          design_type: imgData?.design_type ?? '',
          color_palette: imgData?.color_palette ?? '',
          composition_notes: imgData?.composition_notes ?? '',
        }
        setGraphicsResult(graphicData)

        // Extract images from module_outputs at top level
        const images = result?.module_outputs?.artifact_files
        const urls = Array.isArray(images) ? images.map((f) => f?.file_url).filter((u): u is string => !!u) : []
        setImageUrls(urls)
      } else {
        setGraphicsError(result?.error ?? result?.response?.message ?? 'Failed to generate graphics.')
      }
    } catch (err) {
      setGraphicsError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsGeneratingGraphics(false)
      setActiveAgentId(null)
    }
  }, [brief, contentResult])

  // Save project handler
  const handleSaveProject = useCallback(() => {
    const projectId = currentProjectId ?? generateId()

    const newProject: Project = {
      id: projectId,
      name: contentResult?.headline ?? brief.topic ?? 'Untitled Project',
      contentType: brief.contentType,
      brief: { ...brief },
      content: contentResult,
      graphics: graphicsResult,
      imageUrls: Array.isArray(imageUrls) ? [...imageUrls] : [],
      createdAt: new Date().toISOString(),
      status: contentResult ? 'complete' : 'draft',
    }

    setProjects((prev) => {
      const existingIdx = prev.findIndex(p => p.id === projectId)
      let updated: Project[]
      if (existingIdx >= 0) {
        updated = [...prev]
        updated[existingIdx] = newProject
      } else {
        updated = [newProject, ...prev]
      }
      saveProjectsToStorage(updated)
      return updated
    })

    setCurrentProjectId(projectId)
  }, [brief, contentResult, graphicsResult, imageUrls, currentProjectId, saveProjectsToStorage])

  // Open project handler
  const handleOpenProject = useCallback((project: Project) => {
    setBrief(project.brief)
    setContentResult(project.content)
    setGraphicsResult(project.graphics)
    setImageUrls(Array.isArray(project.imageUrls) ? project.imageUrls : [])
    setCurrentProjectId(project.id)
    setContentError(null)
    setGraphicsError(null)

    if (project.content) {
      setActiveScreen('content-output')
    } else {
      setActiveScreen('dashboard')
    }
  }, [])

  // Delete project handler
  const handleDeleteProject = useCallback((id: string) => {
    setProjects((prev) => {
      const updated = prev.filter(p => p.id !== id)
      saveProjectsToStorage(updated)
      return updated
    })
  }, [saveProjectsToStorage])

  // Back to dashboard handler
  const handleBack = useCallback(() => {
    setActiveScreen('dashboard')
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
        {/* Background gradient */}
        <div className="fixed inset-0 pointer-events-none" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }} />

        <div className="relative flex h-screen">
          {/* Sidebar */}
          <AppSidebar
            activeScreen={activeScreen}
            setActiveScreen={(s) => setActiveScreen(s as 'dashboard' | 'content-output' | 'projects-history')}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
          />

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
            {/* Sample Data Toggle */}
            <div className="absolute top-4 right-6 z-10 flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={sampleMode}
                onCheckedChange={setSampleMode}
              />
            </div>

            {/* Active Agent Indicator */}
            {activeAgentId && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
                <Badge variant="outline" className="text-xs gap-1.5 bg-card/90 backdrop-blur-sm border-primary/30">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  {AGENT_INFO.find(a => a.id === activeAgentId)?.name ?? 'Agent'} is working...
                </Badge>
              </div>
            )}

            {/* Screen Router */}
            {activeScreen === 'dashboard' && (
              <DashboardScreen
                brief={brief}
                setBrief={setBrief}
                onGenerate={handleGenerateContent}
                isGenerating={isGeneratingContent}
                projects={projects}
                onOpenProject={handleOpenProject}
                error={contentError}
              />
            )}

            {activeScreen === 'content-output' && isGeneratingContent && (
              <ContentLoadingScreen />
            )}

            {activeScreen === 'content-output' && !isGeneratingContent && (
              <ContentOutputScreen
                brief={brief}
                content={contentResult}
                graphics={graphicsResult}
                imageUrls={imageUrls}
                isGeneratingGraphics={isGeneratingGraphics}
                onGenerateGraphics={handleGenerateGraphics}
                onSaveProject={handleSaveProject}
                onBack={handleBack}
                seoSidebarOpen={seoSidebarOpen}
                setSeoSidebarOpen={setSeoSidebarOpen}
                activeAgentId={activeAgentId}
                graphicsError={graphicsError}
              />
            )}

            {activeScreen === 'projects-history' && (
              <ProjectsHistoryScreen
                projects={projects}
                onOpenProject={handleOpenProject}
                onDeleteProject={handleDeleteProject}
              />
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
