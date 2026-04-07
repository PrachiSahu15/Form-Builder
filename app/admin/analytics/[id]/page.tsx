'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { getFormById, getResponsesByFormId } from '@/lib/storage'
import { calculateFormAnalytics, getTextResponses } from '@/lib/analytics'
import type { Form, FormResponse, FormAnalytics } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Users, 
  FileText, 
  Download, 
  Loader2,
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle
} from 'lucide-react'
import { formatDistanceToNow, format, differenceInHours } from 'date-fns'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart,
} from 'recharts'

const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
]

export default function FormAnalyticsPage() {
  const params = useParams()
  const router = useRouter()
  const [form, setForm] = useState<Form | null>(null)
  const [responses, setResponses] = useState<FormResponse[]>([])
  const [analytics, setAnalytics] = useState<FormAnalytics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      const id = params.id as string
      const loadedForm = await getFormById(id)
      
      if (!loadedForm) {
        router.push('/admin/analytics')
        return
      }
      
      const loadedResponses = await getResponsesByFormId(id)
      const calculatedAnalytics = calculateFormAnalytics(loadedForm, loadedResponses)
      
      setForm(loadedForm)
      setResponses(loadedResponses)
      setAnalytics(calculatedAnalytics)
      setIsLoading(false)
    }
    
    loadData()
  }, [params.id, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!form || !analytics) {
    return null
  }

  // Calculate additional metrics
  const completionRate = form.questions.length > 0 
    ? Math.round((responses.filter(r => r.answers.length === form.questions.length).length / Math.max(responses.length, 1)) * 100)
    : 0

  const avgResponseTime = responses.length > 1
    ? Math.round(differenceInHours(new Date(responses[responses.length - 1].submittedAt), new Date(responses[0].submittedAt)) / responses.length)
    : 0

  // Response rate by hour of day
  const responsesByHour = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, '0')}:00`,
    count: responses.filter(r => new Date(r.submittedAt).getHours() === i).length
  }))

  // Question completion data for radar chart
  const questionCompletionData = form.questions.map((q, i) => ({
    question: `Q${i + 1}`,
    fullName: q.title,
    answered: responses.filter(r => r.answers.some(a => a.questionId === q.id && a.value !== '')).length,
    total: responses.length
  }))

  // Cumulative responses over time
  const cumulativeData = analytics.responsesByDate.reduce((acc, curr, i) => {
    const prevTotal = i > 0 ? acc[i - 1].cumulative : 0
    acc.push({
      date: curr.date,
      daily: curr.count,
      cumulative: prevTotal + curr.count
    })
    return acc
  }, [] as { date: string; daily: number; cumulative: number }[])

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/analytics">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{form.title}</h1>
            <p className="text-muted-foreground">Analytics and response data</p>
          </div>
        </div>
        <Button asChild>
          <Link href={`/admin/analytics/${form.id}/export`}>
            <Download className="h-4 w-4 mr-2" />
            Export to Excel
          </Link>
        </Button>
      </div>

      {/* Stats Cards - Extended */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.totalResponses}</p>
                <p className="text-sm text-muted-foreground">Total Responses</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-chart-2/10 rounded-lg">
                <FileText className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <p className="text-2xl font-bold">{form.questions.length}</p>
                <p className="text-sm text-muted-foreground">Questions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-chart-3/10 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-chart-3" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completionRate}%</p>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-chart-4/10 rounded-lg">
                <Clock className="h-5 w-5 text-chart-4" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {responses.length > 0
                    ? formatDistanceToNow(new Date(responses[responses.length - 1].submittedAt), { addSuffix: true })
                    : 'N/A'}
                </p>
                <p className="text-sm text-muted-foreground">Last Response</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {responses.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BarChart3 className="h-5 w-5" />
                </EmptyMedia>
                <EmptyTitle>No responses yet</EmptyTitle>
                <EmptyDescription>
                  Share your form to start collecting responses and see analytics.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Main Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Response Trend - Area Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Response Trend (Last 7 Days)
                </CardTitle>
                <CardDescription>Daily and cumulative responses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={cumulativeData}>
                      <defs>
                        <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="date" 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Legend />
                      <Area 
                        type="monotone"
                        dataKey="cumulative" 
                        stroke="hsl(var(--primary))" 
                        fillOpacity={1}
                        fill="url(#colorCumulative)"
                        name="Cumulative"
                      />
                      <Line 
                        type="monotone"
                        dataKey="daily" 
                        stroke="hsl(var(--chart-2))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--chart-2))' }}
                        name="Daily"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Responses by Hour - Bar Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-chart-2" />
                  Responses by Hour
                </CardTitle>
                <CardDescription>When do users submit responses?</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={responsesByHour}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="hour" 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={10}
                        interval={2}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Bar 
                        dataKey="count" 
                        fill="hsl(var(--chart-2))" 
                        radius={[4, 4, 0, 0]}
                        name="Responses"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Question Completion Radar */}
          {form.questions.length > 2 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-chart-3" />
                  Question Response Distribution
                </CardTitle>
                <CardDescription>How many responses each question received</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={questionCompletionData}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis 
                        dataKey="question" 
                        tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                      />
                      <PolarRadiusAxis 
                        angle={30} 
                        domain={[0, responses.length]}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                      />
                      <Radar
                        name="Answered"
                        dataKey="answered"
                        stroke="hsl(var(--primary))"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.4}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value, name, props) => [
                          `${value} responses`,
                          props.payload.fullName
                        ]}
                      />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Summary Statistics Table */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Summary Statistics</CardTitle>
              <CardDescription>Key metrics for each question</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">#</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Question</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Type</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Responses</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Response Rate</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Top Answer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.questionAnalytics.map((qa, index) => {
                      const topAnswer = qa.distribution && qa.distribution.length > 0
                        ? qa.distribution.reduce((max, curr) => curr.count > max.count ? curr : max, qa.distribution[0])
                        : null
                      const responseRate = responses.length > 0 
                        ? Math.round((qa.totalResponses / responses.length) * 100)
                        : 0
                      
                      return (
                        <tr key={qa.questionId} className="border-b border-border/50 hover:bg-muted/30">
                          <td className="py-3 px-4 font-medium">{index + 1}</td>
                          <td className="py-3 px-4 max-w-[250px] truncate" title={qa.questionTitle}>
                            {qa.questionTitle}
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="secondary" className="uppercase text-xs">
                              {qa.questionType}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">{qa.totalResponses}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-primary rounded-full transition-all"
                                  style={{ width: `${responseRate}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground">{responseRate}%</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 max-w-[150px] truncate">
                            {topAnswer ? (
                              <span title={topAnswer.label}>
                                {topAnswer.label} ({topAnswer.percentage}%)
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Question Analytics */}
          <h2 className="text-xl font-semibold mb-4">Detailed Question Analytics</h2>
          <div className="space-y-6">
            {analytics.questionAnalytics.map((qa, index) => (
              <Card key={qa.questionId}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <span className="bg-primary/10 text-primary px-2 py-1 rounded text-sm font-bold">
                      Q{index + 1}
                    </span>
                    {qa.questionTitle}
                  </CardTitle>
                  <CardDescription>
                    {qa.totalResponses} responses | Type: {qa.questionType.toUpperCase()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {qa.questionType === 'text' ? (
                    <TextResponsesList 
                      responses={getTextResponses(qa.questionId, responses)} 
                    />
                  ) : (
                    qa.distribution && qa.distribution.length > 0 && (
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Pie Chart */}
                        <div className="h-[250px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={qa.distribution}
                                cx="50%"
                                cy="50%"
                                outerRadius={80}
                                innerRadius={40}
                                dataKey="count"
                                nameKey="label"
                                label={({ name, percent }) => 
                                  `${(percent * 100).toFixed(0)}%`
                                }
                                labelLine={false}
                              >
                                {qa.distribution.map((entry, i) => (
                                  <Cell 
                                    key={entry.label} 
                                    fill={CHART_COLORS[i % CHART_COLORS.length]} 
                                  />
                                ))}
                              </Pie>
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: 'hsl(var(--card))',
                                  border: '1px solid hsl(var(--border))',
                                  borderRadius: '8px',
                                }}
                              />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Horizontal Bar Distribution */}
                        <div className="space-y-3">
                          {qa.distribution.map((item, i) => (
                            <div key={item.label} className="space-y-1">
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                                  />
                                  <span className="truncate max-w-[180px]" title={item.label}>{item.label}</span>
                                </div>
                                <span className="text-muted-foreground font-medium">
                                  {item.count} ({item.percentage}%)
                                </span>
                              </div>
                              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{ 
                                    width: `${item.percentage}%`,
                                    backgroundColor: CHART_COLORS[i % CHART_COLORS.length]
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Recent Responses Table */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Recent Responses</CardTitle>
              <CardDescription>Last 10 form submissions with details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                        #
                      </th>
                      <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                        Submitted
                      </th>
                      {form.questions.map((q) => (
                        <th 
                          key={q.id} 
                          className="text-left py-3 px-2 font-medium text-muted-foreground max-w-[200px] truncate"
                        >
                          {q.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {responses.slice(-10).reverse().map((response, idx) => (
                      <tr key={response.id} className="border-b border-border/50 hover:bg-muted/30">
                        <td className="py-3 px-2 font-medium text-muted-foreground">
                          {responses.length - idx}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          {format(new Date(response.submittedAt), 'MMM dd, HH:mm')}
                        </td>
                        {form.questions.map((q) => {
                          const answer = response.answers.find((a) => a.questionId === q.id)
                          let displayValue = '-'
                          
                          if (answer) {
                            if (typeof answer.value === 'string') {
                              if (q.type === 'mcq' && q.options) {
                                const option = q.options.find((o) => o.id === answer.value)
                                displayValue = option?.label || answer.value
                              } else {
                                displayValue = answer.value || '-'
                              }
                            } else if (Array.isArray(answer.value) && q.options) {
                              displayValue = answer.value
                                .map((v) => q.options?.find((o) => o.id === v)?.label || v)
                                .join(', ') || '-'
                            }
                          }
                          
                          return (
                            <td 
                              key={q.id} 
                              className="py-3 px-2 max-w-[200px] truncate"
                              title={displayValue}
                            >
                              {displayValue}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

function TextResponsesList({ responses }: { responses: { text: string; submittedAt: string }[] }) {
  if (responses.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">No text responses yet.</p>
    )
  }

  return (
    <div className="space-y-3 max-h-[300px] overflow-y-auto">
      {responses.slice(0, 10).map((response, index) => (
        <div 
          key={index} 
          className="p-3 bg-muted/50 rounded-lg border border-border/50"
        >
          <p className="text-sm">{response.text}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatDistanceToNow(new Date(response.submittedAt), { addSuffix: true })}
          </p>
        </div>
      ))}
      {responses.length > 10 && (
        <p className="text-sm text-muted-foreground">
          + {responses.length - 10} more responses
        </p>
      )}
    </div>
  )
}
