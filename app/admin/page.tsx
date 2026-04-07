'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getForms, deleteForm, getResponsesByFormId } from '@/lib/storage'
import type { Form } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyMedia, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { 
  PlusCircle, 
  MoreVertical, 
  Eye, 
  Pencil, 
  Trash2, 
  BarChart3, 
  Link as LinkIcon,
  FileText,
  Users
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function AdminDashboard() {
  const [forms, setForms] = useState<Form[]>([])
  const [responseCounts, setResponseCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    loadForms()
  }, [])

  const loadForms = async () => {
    const loadedForms = await getForms()
    setForms(loadedForms)
    
    // Get response counts for each form
    const counts: Record<string, number> = {}
    for (const form of loadedForms) {
      const responses = await getResponsesByFormId(form.id)
      counts[form.id] = responses.length
    }
    setResponseCounts(counts)
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this form? All responses will also be deleted.')) {
      await deleteForm(id)
      loadForms()
    }
  }

  const copyShareLink = (formId: string) => {
    const url = `${window.location.origin}/form/${formId}`
    navigator.clipboard.writeText(url)
    alert('Link copied to clipboard!')
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Manage your forms and view responses</p>
        </div>
        <Button asChild>
          <Link href="/admin/forms/new">
            <PlusCircle className="h-4 w-4 mr-2" />
            Create Form
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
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
                <p className="text-2xl font-bold">
                  {Object.values(responseCounts).reduce((a, b) => a + b, 0)}
                </p>
                <p className="text-sm text-muted-foreground">Total Responses</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-chart-3/10 rounded-lg">
                <Eye className="h-5 w-5 text-chart-3" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {forms.filter((f) => f.isPublished).length}
                </p>
                <p className="text-sm text-muted-foreground">Published Forms</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Forms List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Forms</CardTitle>
          <CardDescription>Click on a form to edit or view its responses</CardDescription>
        </CardHeader>
        <CardContent>
          {forms.length === 0 ? (
            <Empty className="py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileText className="h-5 w-5" />
                </EmptyMedia>
                <EmptyTitle>No forms yet</EmptyTitle>
                <EmptyDescription>
                  Create your first form to start collecting responses.
                </EmptyDescription>
              </EmptyHeader>
              <Button asChild>
                <Link href="/admin/forms/new">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Form
                </Link>
              </Button>
            </Empty>
          ) : (
            <div className="divide-y divide-border">
              {forms.map((form) => (
                <div
                  key={form.id}
                  className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium truncate">{form.title}</h3>
                      {form.isPublished ? (
                        <span className="px-2 py-0.5 text-xs bg-success/10 text-success rounded-full">
                          Published
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs bg-muted text-muted-foreground rounded-full">
                          Draft
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span>{form.questions.length} questions</span>
                      <span>{responseCounts[form.id] || 0} responses</span>
                      <span>
                        Updated {formatDistanceToNow(new Date(form.updatedAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/admin/analytics/${form.id}`}>
                        <BarChart3 className="h-4 w-4" />
                        <span className="sr-only">View analytics</span>
                      </Link>
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">More options</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/forms/${form.id}`}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        {form.isPublished && (
                          <>
                            <DropdownMenuItem asChild>
                              <Link href={`/form/${form.id}`} target="_blank">
                                <Eye className="h-4 w-4 mr-2" />
                                Preview
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copyShareLink(form.id)}>
                              <LinkIcon className="h-4 w-4 mr-2" />
                              Copy Link
                            </DropdownMenuItem>
                          </>
                        )}
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(form.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
