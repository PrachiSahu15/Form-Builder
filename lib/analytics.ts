import type { Form, FormResponse, FormAnalytics, QuestionAnalytics } from './types'
import { format, subDays, parseISO } from 'date-fns'

export function calculateFormAnalytics(
  form: Form,
  responses: FormResponse[]
): FormAnalytics {
  const questionAnalytics: QuestionAnalytics[] = form.questions.map((question) => {
    const answers = responses.map((r) => 
      r.answers.find((a) => a.questionId === question.id)?.value
    ).filter(Boolean)

    const analytics: QuestionAnalytics = {
      questionId: question.id,
      questionTitle: question.title,
      questionType: question.type,
      totalResponses: answers.length,
    }

    // Calculate distribution for MCQ and Checkbox questions
    if (question.type === 'mcq' || question.type === 'checkbox') {
      const optionCounts: Record<string, number> = {}
      
      // Initialize counts for all options
      question.options?.forEach((opt) => {
        optionCounts[opt.id] = 0
      })

      // Count responses
      answers.forEach((answer) => {
        if (question.type === 'mcq') {
          if (typeof answer === 'string' && optionCounts[answer] !== undefined) {
            optionCounts[answer]++
          }
        } else if (question.type === 'checkbox' && Array.isArray(answer)) {
          answer.forEach((optId) => {
            if (optionCounts[optId] !== undefined) {
              optionCounts[optId]++
            }
          })
        }
      })

      const totalForPercentage = question.type === 'mcq' 
        ? answers.length 
        : Object.values(optionCounts).reduce((a, b) => a + b, 0)

      analytics.distribution = question.options?.map((opt) => ({
        label: opt.label,
        count: optionCounts[opt.id] || 0,
        percentage: totalForPercentage > 0 
          ? Math.round((optionCounts[opt.id] / totalForPercentage) * 100)
          : 0,
      }))
    }

    return analytics
  })

  // Calculate responses by date (last 7 days)
  const responsesByDate: { date: string; count: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i)
    const dateStr = format(date, 'yyyy-MM-dd')
    const count = responses.filter((r) => {
      const responseDate = format(parseISO(r.submittedAt), 'yyyy-MM-dd')
      return responseDate === dateStr
    }).length
    responsesByDate.push({
      date: format(date, 'MMM dd'),
      count,
    })
  }

  return {
    formId: form.id,
    formTitle: form.title,
    totalResponses: responses.length,
    questionAnalytics,
    responsesByDate,
  }
}

// Get text responses for a question
export function getTextResponses(
  questionId: string,
  responses: FormResponse[]
): { text: string; submittedAt: string }[] {
  return responses
    .map((r) => {
      const answer = r.answers.find((a) => a.questionId === questionId)
      if (answer && typeof answer.value === 'string') {
        return {
          text: answer.value,
          submittedAt: r.submittedAt,
        }
      }
      return null
    })
    .filter((r): r is { text: string; submittedAt: string } => r !== null && r.text.trim() !== '')
}
