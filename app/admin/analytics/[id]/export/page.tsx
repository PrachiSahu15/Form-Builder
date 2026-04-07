'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import * as XLSX from 'xlsx'
import { getFormById, getResponsesByFormId } from '@/lib/storage'
import type { Form, FormResponse } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Download, FileSpreadsheet, Loader2, CheckCircle2 } from 'lucide-react'
import { format } from 'date-fns'

export default function ExportPage() {
  const params = useParams()
  const router = useRouter()
  const [form, setForm] = useState<Form | null>(null)
  const [responses, setResponses] = useState<FormResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [exportComplete, setExportComplete] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      const id = params.id as string
      const loadedForm = await getFormById(id)
      
      if (!loadedForm) {
        router.push('/admin/analytics')
        return
      }
      
      const loadedResponses = await getResponsesByFormId(id)
      setForm(loadedForm)
      setResponses(loadedResponses)
      setIsLoading(false)
    }
    
    loadData()
  }, [params.id, router])

  const handleExport = () => {
    if (!form) return
    
    setIsExporting(true)
    setExportComplete(false)

    // Create headers
    const headers = ['Response ID', 'Submitted At', ...form.questions.map((q) => q.title)]

    // Create data rows
    const data = responses.map((response) => {
      const row: (string | number)[] = [
        response.id,
        format(new Date(response.submittedAt), 'yyyy-MM-dd HH:mm:ss'),
      ]

      form.questions.forEach((question) => {
        const answer = response.answers.find((a) => a.questionId === question.id)
        let value = ''

        if (answer) {
          if (typeof answer.value === 'string') {
            if (question.type === 'mcq' && question.options) {
              const option = question.options.find((o) => o.id === answer.value)
              value = option?.label || answer.value
            } else {
              value = answer.value
            }
          } else if (Array.isArray(answer.value) && question.options) {
            value = answer.value
              .map((v) => question.options?.find((o) => o.id === v)?.label || v)
              .join(', ')
          }
        }

        row.push(value)
      })

      return row
    })

    // Create workbook
    const wb = XLSX.utils.book_new()
    
    // Responses sheet
    const wsResponses = XLSX.utils.aoa_to_sheet([headers, ...data])
    
    // Set column widths
    wsResponses['!cols'] = headers.map((_, i) => ({
      wch: i === 0 ? 25 : i === 1 ? 20 : 30
    }))
    
    XLSX.utils.book_append_sheet(wb, wsResponses, 'Responses')

    // Summary sheet
    const summaryData = [
      ['Form Title', form.title],
      ['Description', form.description || 'N/A'],
      ['Total Responses', responses.length],
      ['Total Questions', form.questions.length],
      ['Export Date', format(new Date(), 'yyyy-MM-dd HH:mm:ss')],
      [],
      ['Question Summary'],
      ['Question', 'Type', 'Required'],
      ...form.questions.map((q) => [q.title, q.type.toUpperCase(), q.required ? 'Yes' : 'No']),
    ]
    
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData)
    wsSummary['!cols'] = [{ wch: 40 }, { wch: 15 }, { wch: 10 }]
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary')

    // Generate file name
    const fileName = `${form.title.replace(/[^a-z0-9]/gi, '_')}_responses_${format(new Date(), 'yyyyMMdd')}.xlsx`

    // Download
    XLSX.writeFile(wb, fileName)

    setIsExporting(false)
    setExportComplete(true)
    
    // Reset complete status after 3 seconds
    setTimeout(() => setExportComplete(false), 3000)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!form) {
    return null
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/admin/analytics/${form.id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Export Data</h1>
          <p className="text-muted-foreground">Download responses as Excel file</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-lg">
              <FileSpreadsheet className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>{form.title}</CardTitle>
              <CardDescription>
                {responses.length} response{responses.length !== 1 ? 's' : ''} ready to export
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <h3 className="font-medium mb-2">Export includes:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>All {responses.length} responses with timestamps</li>
                <li>Answers for all {form.questions.length} questions</li>
                <li>Form summary sheet with metadata</li>
              </ul>
            </div>

            <Button 
              onClick={handleExport} 
              disabled={isExporting || responses.length === 0}
              className="w-full"
              size="lg"
            >
              {isExporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Excel file...
                </>
              ) : exportComplete ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Download Complete!
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download Excel File
                </>
              )}
            </Button>

            {responses.length === 0 && (
              <p className="text-sm text-muted-foreground text-center">
                No responses to export yet. Share your form to collect responses.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
