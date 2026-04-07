'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getFormById } from '@/lib/storage'
import type { Form } from '@/lib/types'
import { FormBuilder } from '@/components/form-builder/form-builder'
import { Loader2 } from 'lucide-react'

export default function EditFormPage() {
  const params = useParams()
  const router = useRouter()
  const [form, setForm] = useState<Form | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadForm = async () => {
      const id = params.id as string
      const loadedForm = await getFormById(id)
      
      if (!loadedForm) {
        router.push('/admin')
        return
      }
      
      setForm(loadedForm)
      setIsLoading(false)
    }
    
    loadForm()
  }, [params.id, router])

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

  return <FormBuilder initialForm={form} />
}
