// Form Builder Types

export type QuestionType = 'text' | 'mcq' | 'checkbox'

export interface Option {
  id: string
  label: string
}

export interface Question {
  id: string
  type: QuestionType
  title: string
  required: boolean
  options?: Option[] // For MCQ and Checkbox types
}

export interface Form {
  id: string
  title: string
  description: string
  questions: Question[]
  createdAt: string
  updatedAt: string
  isPublished: boolean
}

export interface Answer {
  questionId: string
  value: string | string[] // string for text/mcq, string[] for checkbox
}

export interface FormResponse {
  id: string
  formId: string
  answers: Answer[]
  submittedAt: string
}

// Auth Types
export interface AdminUser {
  email: string
  isAuthenticated: boolean
}

// Analytics Types
export interface QuestionAnalytics {
  questionId: string
  questionTitle: string
  questionType: QuestionType
  totalResponses: number
  distribution?: { label: string; count: number; percentage: number }[]
}

export interface FormAnalytics {
  formId: string
  formTitle: string
  totalResponses: number
  questionAnalytics: QuestionAnalytics[]
  responsesByDate: { date: string; count: number }[]
}
