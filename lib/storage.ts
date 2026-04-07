// Local Storage Keys
const STORAGE_KEYS = {
  AUTH: 'formbuilder_auth',
  FORMS: 'formbuilder_forms',
  RESPONSES: 'formbuilder_responses',
} as const

import type { Form, FormResponse, AdminUser } from './types'
import { db, isFirebaseConfigured } from './firebase'
import {
  collection,
  query,
  getDocs,
  doc,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore'

// Use localStorage only when Firebase is not configured.
let useLocalStorage = typeof window === 'undefined' || !isFirebaseConfigured

function getFirestoreDb() {
  return db
}

// Helper to safely access localStorage (for auth only)
function getStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function setStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}

// LocalStorage implementations
function getFormsFromStorage(): Form[] {
  return getStorage(STORAGE_KEYS.FORMS, [])
}

function saveFormsToStorage(forms: Form[]): void {
  setStorage(STORAGE_KEYS.FORMS, forms)
}

function getResponsesFromStorage(): FormResponse[] {
  return getStorage(STORAGE_KEYS.RESPONSES, [])
}

function saveResponsesToStorage(responses: FormResponse[]): void {
  setStorage(STORAGE_KEYS.RESPONSES, responses)
}

// Convert Firestore timestamp to ISO string
function timestampToString(timestamp: Timestamp | any): string {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate().toISOString()
  }
  return timestamp
}

// Forms CRUD - Now async with Firestore
export async function getForms(): Promise<Form[]> {
  const firestore = getFirestoreDb()
  if (useLocalStorage || !firestore) {
    return getFormsFromStorage()
  }

  try {
    const querySnapshot = await getDocs(collection(firestore, 'forms'))
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: timestampToString(doc.data().createdAt),
      updatedAt: timestampToString(doc.data().updatedAt)
    } as Form))
  } catch (error) {
    console.error('Error fetching forms:', error)
    return getFormsFromStorage()
  }
}

export async function getFormById(id: string): Promise<Form | undefined> {
  const firestore = getFirestoreDb()
  if (useLocalStorage || !firestore) {
    const forms = getFormsFromStorage()
    return forms.find(form => form.id === id)
  }

  try {
    // Add timeout to prevent infinite loading
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    const docSnap = await getDoc(doc(firestore, 'forms', id))
    clearTimeout(timeoutId)

    if (docSnap.exists()) {
      const data = docSnap.data()
      return {
        id: docSnap.id,
        ...data,
        createdAt: timestampToString(data.createdAt),
        updatedAt: timestampToString(data.updatedAt)
      } as Form
    }
    return undefined
  } catch (error) {
    console.error('Error fetching form:', error)
    const forms = getFormsFromStorage()
    return forms.find(form => form.id === id)
  }
}

export async function saveForm(form: Form): Promise<void> {
  const firestore = getFirestoreDb()
  if (useLocalStorage || !firestore) {
    const forms = getFormsFromStorage()
    const existingIndex = forms.findIndex(f => f.id === form.id)
    if (existingIndex >= 0) {
      forms[existingIndex] = { ...form, updatedAt: new Date().toISOString() }
    } else {
      forms.push({ ...form, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    }
    saveFormsToStorage(forms)
    return
  }

  try {
    const sanitizedQuestions = form.questions.map((question) => ({
      ...question,
      options: question.type === 'text' ? [] : question.options ?? []
    }))

    const formData = {
      ...form,
      questions: sanitizedQuestions,
      updatedAt: serverTimestamp(),
      createdAt: form.createdAt ? Timestamp.fromDate(new Date(form.createdAt)) : serverTimestamp()
    }

    await setDoc(doc(db, 'forms', form.id), formData)
  } catch (error) {
    console.error('Error saving form:', error)
    const forms = getFormsFromStorage()
    const existingIndex = forms.findIndex(f => f.id === form.id)
    if (existingIndex >= 0) {
      forms[existingIndex] = { ...form, updatedAt: new Date().toISOString() }
    } else {
      forms.push({ ...form, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    }
    saveFormsToStorage(forms)
  }
}

export async function deleteForm(id: string): Promise<void> {
  const firestore = getFirestoreDb()
  if (useLocalStorage || !firestore) {
    const forms = getFormsFromStorage().filter(f => f.id !== id)
    saveFormsToStorage(forms)
    const responses = getResponsesFromStorage().filter(r => r.formId !== id)
    saveResponsesToStorage(responses)
    return
  }

  try {
    const batch = writeBatch(firestore)

    // Delete form
    batch.delete(doc(db, 'forms', id))

    // Delete all responses for this form
    const responsesSnapshot = await getDocs(query(collection(db, 'responses')))
    responsesSnapshot.docs.forEach(doc => {
      if (doc.data().formId === id) {
        batch.delete(doc.ref)
      }
    })

    await batch.commit()
  } catch (error) {
    console.error('Error deleting form:', error)
    const forms = getFormsFromStorage().filter(f => f.id !== id)
    saveFormsToStorage(forms)
    const responses = getResponsesFromStorage().filter(r => r.formId !== id)
    saveResponsesToStorage(responses)
  }
}

// Responses CRUD - Now async with Firestore
export async function getResponses(): Promise<FormResponse[]> {
  const firestore = getFirestoreDb()
  if (useLocalStorage || !firestore) {
    return getResponsesFromStorage()
  }

  try {
    const querySnapshot = await getDocs(collection(firestore, 'responses'))
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      submittedAt: timestampToString(doc.data().submittedAt)
    } as FormResponse))
  } catch (error) {
    console.error('Error fetching responses:', error)
    return getResponsesFromStorage()
  }
}

export async function getResponsesByFormId(formId: string): Promise<FormResponse[]> {
  const firestore = getFirestoreDb()
  if (useLocalStorage || !firestore) {
    const responses = getResponsesFromStorage()
    return responses.filter(r => r.formId === formId)
  }

  try {
    const querySnapshot = await getDocs(collection(firestore, 'responses'))
    return querySnapshot.docs
      .filter(doc => doc.data().formId === formId)
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
        submittedAt: timestampToString(doc.data().submittedAt)
      } as FormResponse))
  } catch (error) {
    console.error('Error fetching responses:', error)
    const responses = getResponsesFromStorage()
    return responses.filter(r => r.formId === formId)
  }
}

export async function saveResponse(response: FormResponse): Promise<void> {
  const firestore = getFirestoreDb()
  if (useLocalStorage || !firestore) {
    const responses = getResponsesFromStorage()
    const newResponse = { ...response, id: response.id || generateId(), submittedAt: new Date().toISOString() }
    responses.push(newResponse)
    saveResponsesToStorage(responses)
    return
  }

  try {
    const responseData = {
      ...response,
      submittedAt: serverTimestamp()
    }
    await addDoc(collection(firestore, 'responses'), responseData)
  } catch (error) {
    console.error('Error saving response:', error)
    const responses = getResponsesFromStorage()
    const newResponse = { ...response, id: response.id || generateId(), submittedAt: new Date().toISOString() }
    responses.push(newResponse)
    saveResponsesToStorage(responses)
  }
}

// Auth - Keep local for demo
export function getAuthState(): AdminUser | null {
  return getStorage<AdminUser | null>(STORAGE_KEYS.AUTH, null)
}

export function setAuthState(user: AdminUser | null): void {
  setStorage(STORAGE_KEYS.AUTH, user)
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
