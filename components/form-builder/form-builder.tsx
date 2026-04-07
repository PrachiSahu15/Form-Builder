'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Form, Question, QuestionType } from '@/lib/types'
import { saveForm, generateId } from '@/lib/storage'
import { QuestionEditor } from './question-editor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { Plus, Save, Eye, ArrowLeft, Link as LinkIcon } from 'lucide-react'

interface FormBuilderProps {
  initialForm?: Form
}

const createDefaultQuestion = (type: QuestionType = 'text'): Question => ({
  id: generateId(),
  type,
  title: '',
  required: false,
  options: type === 'text' ? undefined : [
    { id: generateId(), label: 'Option 1' },
    { id: generateId(), label: 'Option 2' },
  ],
})

export function FormBuilder({ initialForm }: FormBuilderProps) {
  const router = useRouter()
  const [form, setForm] = useState<Form>(() => {
    if (initialForm) return initialForm
    return {
      id: generateId(),
      title: '',
      description: '',
      questions: [createDefaultQuestion()],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublished: false,
    }
  })
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    if (!form.title.trim()) {
      alert('Please enter a form title')
      return
    }
    if (form.questions.some((q) => !q.title.trim())) {
      alert('Please fill in all question titles')
      return
    }

    setIsSaving(true)
    try {
      const updatedForm = {
        ...form,
        updatedAt: new Date().toISOString(),
      }
      await saveForm(updatedForm)
      setForm(updatedForm)
      alert('Form saved successfully!')
    } catch (error) {
      alert('Error saving form. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublishToggle = async () => {
    if (!form.isPublished && !form.title.trim()) {
      alert('Please enter a form title before publishing')
      return
    }
    try {
      const updatedForm = {
        ...form,
        isPublished: !form.isPublished,
        updatedAt: new Date().toISOString(),
      }
      await saveForm(updatedForm)
      setForm(updatedForm)
    } catch (error) {
      alert('Error updating form. Please try again.')
    }
  }

  const addQuestion = (type: QuestionType = 'text') => {
    setForm({
      ...form,
      questions: [...form.questions, createDefaultQuestion(type)],
    })
  }

  const updateQuestion = (index: number, question: Question) => {
    const newQuestions = [...form.questions]
    newQuestions[index] = question
    setForm({ ...form, questions: newQuestions })
  }

  const deleteQuestion = (index: number) => {
    if (form.questions.length <= 1) {
      alert('You need at least one question')
      return
    }
    setForm({
      ...form,
      questions: form.questions.filter((_, i) => i !== index),
    })
  }

  const copyShareLink = () => {
    const url = `${window.location.origin}/form/${form.id}`
    navigator.clipboard.writeText(url)
    alert('Link copied to clipboard!')
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {initialForm ? 'Edit Form' : 'Create Form'}
            </h1>
            <p className="text-muted-foreground">
              Build your form and add questions
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {form.isPublished && (
            <>
              <Button variant="outline" onClick={copyShareLink}>
                <LinkIcon className="h-4 w-4 mr-2" />
                Copy Link
              </Button>
              <Button variant="outline" asChild>
                <a href={`/form/${form.id}`} target="_blank" rel="noopener noreferrer">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </a>
              </Button>
            </>
          )}
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Form Details */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Form Details</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Enter form title"
              />
            </Field>
            <Field>
              <FieldLabel>Description (optional)</FieldLabel>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Add a description for your form"
                rows={3}
              />
            </Field>
            <div className="flex items-center justify-between pt-2">
              <div>
                <p className="font-medium">Publish Form</p>
                <p className="text-sm text-muted-foreground">
                  Make your form available via a public link
                </p>
              </div>
              <Switch
                checked={form.isPublished}
                onCheckedChange={handlePublishToggle}
              />
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Questions</h2>
          <span className="text-sm text-muted-foreground">
            {form.questions.length} question{form.questions.length !== 1 ? 's' : ''}
          </span>
        </div>

        {form.questions.map((question, index) => (
          <QuestionEditor
            key={question.id}
            question={question}
            onUpdate={(q) => updateQuestion(index, q)}
            onDelete={() => deleteQuestion(index)}
          />
        ))}

        {/* Add Question Buttons */}
        <div className="flex flex-wrap gap-2 pt-4">
          <Button variant="outline" onClick={() => addQuestion('text')}>
            <Plus className="h-4 w-4 mr-2" />
            Text Question
          </Button>
          <Button variant="outline" onClick={() => addQuestion('mcq')}>
            <Plus className="h-4 w-4 mr-2" />
            Multiple Choice
          </Button>
          <Button variant="outline" onClick={() => addQuestion('checkbox')}>
            <Plus className="h-4 w-4 mr-2" />
            Checkboxes
          </Button>
        </div>
      </div>
    </div>
  )
}
