'use client'

import { useState } from 'react'
import type { Question, Option, QuestionType } from '@/lib/types'
import { generateId } from '@/lib/storage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { GripVertical, Trash2, Plus, X } from 'lucide-react'

interface QuestionEditorProps {
  question: Question
  onUpdate: (question: Question) => void
  onDelete: () => void
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
}

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'text', label: 'Text Answer' },
  { value: 'mcq', label: 'Multiple Choice' },
  { value: 'checkbox', label: 'Checkboxes' },
]

export function QuestionEditor({
  question,
  onUpdate,
  onDelete,
  dragHandleProps,
}: QuestionEditorProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  const handleTypeChange = (type: QuestionType) => {
    const updatedQuestion: Question = {
      ...question,
      type,
      options: type === 'text' ? undefined : question.options || [
        { id: generateId(), label: 'Option 1' },
        { id: generateId(), label: 'Option 2' },
      ],
    }
    onUpdate(updatedQuestion)
  }

  const handleAddOption = () => {
    const newOption: Option = {
      id: generateId(),
      label: `Option ${(question.options?.length || 0) + 1}`,
    }
    onUpdate({
      ...question,
      options: [...(question.options || []), newOption],
    })
  }

  const handleUpdateOption = (optionId: string, label: string) => {
    onUpdate({
      ...question,
      options: question.options?.map((opt) =>
        opt.id === optionId ? { ...opt, label } : opt
      ),
    })
  }

  const handleDeleteOption = (optionId: string) => {
    if ((question.options?.length || 0) <= 2) {
      alert('You need at least 2 options')
      return
    }
    onUpdate({
      ...question,
      options: question.options?.filter((opt) => opt.id !== optionId),
    })
  }

  return (
    <Card className="border-border">
      <CardHeader className="p-4">
        <div className="flex items-center gap-3">
          <div
            {...dragHandleProps}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex-1 text-left font-medium truncate"
          >
            {question.title || 'Untitled Question'}
          </button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="px-4 pb-4 pt-0">
          <FieldGroup>
            <Field>
              <FieldLabel>Question</FieldLabel>
              <Input
                value={question.title}
                onChange={(e) => onUpdate({ ...question, title: e.target.value })}
                placeholder="Enter your question"
              />
            </Field>

            <div className="flex items-center gap-4">
              <Field className="flex-1">
                <FieldLabel>Type</FieldLabel>
                <Select
                  value={question.type}
                  onValueChange={(v) => handleTypeChange(v as QuestionType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {QUESTION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <div className="flex items-center gap-2 pt-6">
                <Switch
                  id={`required-${question.id}`}
                  checked={question.required}
                  onCheckedChange={(checked) =>
                    onUpdate({ ...question, required: checked })
                  }
                />
                <label
                  htmlFor={`required-${question.id}`}
                  className="text-sm text-muted-foreground"
                >
                  Required
                </label>
              </div>
            </div>

            {(question.type === 'mcq' || question.type === 'checkbox') && (
              <div className="space-y-2">
                <FieldLabel>Options</FieldLabel>
                {question.options?.map((option, index) => (
                  <div key={option.id} className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center text-sm text-muted-foreground">
                      {question.type === 'mcq' ? (
                        <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                      ) : (
                        <div className="w-4 h-4 rounded border-2 border-muted-foreground" />
                      )}
                    </div>
                    <Input
                      value={option.label}
                      onChange={(e) => handleUpdateOption(option.id, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteOption(option.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddOption}
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Option
                </Button>
              </div>
            )}
          </FieldGroup>
        </CardContent>
      )}
    </Card>
  )
}
