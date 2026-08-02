// components/event-chat.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { buttonVariants } from '@/components/ui/button'
import { sendEventMessage } from '@/app/actions/events'

interface Message {
  id: string
  content: string
  createdAt: string
  userId: string
  userName?: string
}

export default function EventChat({
  eventId,
  currentUserId,
  initialMessages,
}: {
  eventId: string
  currentUserId: string
  initialMessages: Message[]
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const channel = supabase
      .channel(`event-chat-${eventId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'event_messages',
          filter: `event_id=eq.${eventId}`,
        },
        async (payload) => {
          const newMsg = payload.new as {
            id: string
            content: string
            created_at: string
            user_id: string
          }

          let userName = 'Member'
          if (newMsg.user_id === currentUserId) {
            userName = 'You'
          } else {
            const { data: userData } = await supabase
              .from('users')
              .select('given_name, lastname')
              .eq('id', newMsg.user_id)
              .single()

            if (userData) {
              userName = `${userData.given_name || ''} ${userData.lastname || ''}`.trim() || 'Member'
            }
          }

          const formattedMessage: Message = {
            id: newMsg.id,
            content: newMsg.content,
            createdAt: newMsg.created_at,
            userId: newMsg.user_id,
            userName,
          }

          setMessages((prev) => {
            if (prev.some((m) => m.id === formattedMessage.id)) return prev
            return [...prev, formattedMessage]
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [eventId, currentUserId])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isSending) return

    setIsSending(true)
    const contentToSend = newMessage
    setNewMessage('')

    const formData = new FormData()
    formData.append('eventId', eventId)
    formData.append('content', contentToSend)

    try {
      await sendEventMessage(formData)
    } catch (error) {
      console.error('Error sending message:', error)
      setNewMessage(contentToSend) // Restore text on error
    } finally {
      setIsSending(false)
    }
  }

  const formatTimestamp = (dateString?: string) => {
    if (!dateString) return 'Just now'
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return 'Just now'
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="flex flex-col h-[450px] rounded-xl border bg-card shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-muted/30 font-heading font-semibold text-sm">Event Discussion</div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.userId === currentUserId
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
              >
                <span className="text-[11px] font-medium text-muted-foreground mb-1 px-1">
                  {isMe ? 'You' : msg.userName || 'Member'}
                </span>
                <div
                  className={`rounded-2xl px-4 py-2 text-sm ${
                    isMe
                      ? 'bg-primary text-primary-foreground rounded-br-none'
                      : 'bg-muted text-foreground rounded-bl-none'
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 px-1">{formatTimestamp(msg.createdAt)}</span>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-3 border-t bg-card flex items-center gap-2">
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message to attendees..."
          className="flex-1"
        />
        <button
          type="submit"
          disabled={isSending || !newMessage.trim()}
          className={buttonVariants({ variant: 'default', size: 'icon' })}
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  )
}
