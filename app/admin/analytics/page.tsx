'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getForms, getResponsesByFormId } from '@/lib/storage'
import type { Form } from '@/lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { BarChart3, FileText, Users, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AnalyticsOverviewPage() {
  const [forms, setForms] = useState<Form[]>([])
  const [responseCounts, setResponseCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    const loadData = async () => {
      const loadedForms = await getForms()
      setForms(loadedForms)
      
      const counts: Record<string, number> = {}
      for (const form of loadedForms) {
        const responses = await getResponsesByFormId(form.id)
        counts[form.id] = responses.length
      }
      setResponseCounts(counts)
    }
    
    loadData()
  }, [])

  const totalResponses = Object.values(responseCounts).reduce((a, b) => a + b, 0)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">View response analytics for your forms</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{forms.length}</p>
                <p className="text-sm text-muted-foreground">Total Forms</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-chart-2/10 rounded-lg">
                <Users className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalResponses}</p>
                <p className="text-sm text-muted-foreground">Total Responses</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-chart-3/10 rounded-lg">
                <BarChart3 className="h-5 w-5 text-chart-3" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {forms.length > 0 ? Math.round(totalResponses / forms.length) : 0}
                </p>
                <p className="text-sm text-muted-foreground">Avg per Form</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Forms List */}
      <Card>
        <CardHeader>
          <CardTitle>Form Analytics</CardTitle>
          <CardDescription>Select a form to view detailed analytics</CardDescription>
        </CardHeader>
        <CardContent>
          {forms.length === 0 ? (
            <Empty className="py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BarChart3 className="h-5 w-5" />
                </EmptyMedia>
                <EmptyTitle>No forms to analyze</EmptyTitle>
                <EmptyDescription>
                  Create a form first to start collecting and analyzing responses.
                </EmptyDescription>
              </EmptyHeader>
              <Button asChild>
                <Link href="/admin/forms/new">Create Form</Link>
              </Button>
            </Empty>
          ) : (
            <div className="divide-y divide-border">
              {forms.map((form) => (
                <Link
                  key={form.id}
                  href={`/admin/analytics/${form.id}`}
                  className="flex items-center justify-between py-4 first:pt-0 last:pb-0 hover:bg-muted/50 -mx-4 px-4 transition-colors rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{form.title}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span>{form.questions.length} questions</span>
                      <span>{responseCounts[form.id] || 0} responses</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-sm">View Analytics</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
