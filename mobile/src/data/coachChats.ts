import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'

/**
 * Saved coach conversations, kept on the phone only (they can mention weight, food and health).
 * The message shape is opaque here so coach.tsx owns it.
 */
export type SavedMsg = { id: string; me: boolean; text: string; action?: unknown }
export type Chat = { id: string; title: string; at: number; archived: boolean; msgs: SavedMsg[] }

const KEY = 'gymos-coach-chats-v1'
const MAX = 50
let chats: Chat[] = []
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(chats)).catch(() => {})

AsyncStorage.getItem(KEY)
  .then(r => {
    if (!r) return
    chats = JSON.parse(r) as Chat[]
    emit()
  })
  .catch(() => {})

export const newChatId = () => `ch${Date.now()}`

export const coachChats = {
  /** Create or update a chat. Empty chats are never stored. */
  save(id: string, msgs: SavedMsg[]) {
    if (!msgs.length) return
    const first = msgs.find(m => m.me)?.text ?? msgs[0].text
    const old = chats.find(c => c.id === id)
    const chat: Chat = { id, title: first.length > 48 ? first.slice(0, 47) + '…' : first, at: Date.now(), archived: old?.archived ?? false, msgs }
    chats = [chat, ...chats.filter(c => c.id !== id)].slice(0, MAX)
    emit()
    persist()
  },
  setArchived(id: string, archived: boolean) {
    chats = chats.map(c => (c.id === id ? { ...c, archived } : c))
    emit()
    persist()
  },
  remove(id: string) {
    chats = chats.filter(c => c.id !== id)
    emit()
    persist()
  },
  get: (id: string) => chats.find(c => c.id === id),
}

export function useCoachChats() {
  return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => chats)
}
