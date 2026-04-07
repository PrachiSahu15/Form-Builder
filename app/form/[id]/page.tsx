'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getFormById, saveResponse, generateId } from '@/lib/storage'
import type { Form, Answer, FormResponse } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { FileText, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'

export default function PublicFormPage() {
  const params = useParams()
  const [form, setForm] = useState<Form | null>(null)
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadForm = async () => {
      const id = params.id as string
      const loadedForm = await getFormById(id)
      
      if (!loadedForm || !loadedForm.isPublished) {
        setError('Form not found or not available')
        setIsLoading(false)
        return
      }
      
      setForm(loadedForm)
      
      // Initialize answers
      const initialAnswers: Record<string, string | string[]> = {}
      loadedForm.questions.forEach((q) => {
        initialAnswers[q.id] = q.type === 'checkbox' ? [] : ''
      })
      setAnswers(initialAnswers)
      setIsLoading(false)
    }
    
    loadForm()
  }, [params.id])

  const handleTextChange = (questionId: string, value: string) => {
    setAnswers({ ...answers, [questionId]: value })
  }

  const handleMcqChange = (questionId: string, value: string) => {
    setAnswers({ ...answers, [questionId]: value })
  }

  const handleCheckboxChange = (questionId: string, optionId: string, checked: boolean) => {
    const currentValues = (answers[questionId] as string[]) || []
    if (checked) {
      setAnswers({ ...answers, [questionId]: [...currentValues, optionId] })
    } else {
      setAnswers({ ...answers, [questionId]: currentValues.filter((v) => v !== optionId) })
    }
  }

  const validateForm = (): boolean => {
    if (!form) return false
    
    for (const question of form.questions) {
      if (question.required) {
        const answer = answers[question.id]
        if (!answer || (Array.isArray(answer) && answer.length === 0)) {
          alert(`Please answer the required question: "${question.title}"`)
          return false
        }
      }
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!form || !validateForm()) return
    
    setIsSubmitting(true)

    try {
      // Convert answers to FormResponse format
      const formAnswers: Answer[] = Object.entries(answers).map(([questionId, value]) => ({
        questionId,
        value,
      }))

      const response: FormResponse = {
        id: generateId(),
        formId: form.id,
        answers: formAnswers,
        submittedAt: new Date().toISOString(),
      }

      await saveResponse(response)
      setIsSubmitted(true)
    } catch (error) {
      alert('Error submitting form. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !form) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Form Not Available</h2>
            <p className="text-muted-foreground">
              {error || 'This form does not exist or is no longer accepting responses.'}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-success mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Thank You!</h2>
            <p className="text-muted-foreground">
              Your response has been submitted successfully.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Form Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl">{form.title}</CardTitle>
            {form.description && (
              <CardDescription className="text-base">{form.description}</CardDescription>
            )}
          </CardHeader>
        </Card>

        {/* Form Questions */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {form.questions.map((question, index) => (
              <Card key={question.id}>
                <CardContent className="pt-6">
                  <FieldGroup>
                    <Field>
                      <FieldLabel className="text-base">
                        {index + 1}. {question.title}
                        {question.required && (
                          <span className="text-destructive ml-1">*</span>
                        )}
                      </FieldLabel>

                      {question.type === 'text' && (
                        <Textarea
                          value={answers[question.id] as string}
                          onChange={(e) => handleTextChange(question.id, e.target.value)}
                          placeholder="Enter your answer"
                          rows={3}
                        />
                      )}

                      {question.type === 'mcq' && question.options && (
                        <RadioGroup
                          value={answers[question.id] as string}
                          onValueChange={(value) => handleMcqChange(question.id, value)}
                          className="mt-2"
                        >
                          {question.options.map((option) => (
                            <div key={option.id} className="flex items-center space-x-3">
                              <RadioGroupItem value={option.id} id={option.id} />
                              <label
                                htmlFor={option.id}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                              >
                                {option.label}
                              </label>
                            </div>
                          ))}
                        </RadioGroup>
                      )}

                      {question.type === 'checkbox' && question.options && (
                        <div className="space-y-2 mt-2">
                          {question.options.map((option) => (
                            <div key={option.id} className="flex items-center space-x-3">
                              <Checkbox
                                id={option.id}
                                checked={(answers[question.id] as string[])?.includes(option.id)}
                                onCheckedChange={(checked) =>
                                  handleCheckboxChange(question.id, option.id, checked as boolean)
                                }
                              />
                              <label
                                htmlFor={option.id}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                              >
                                {option.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                    </Field>
                  </FieldGroup>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-6">
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Response'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
