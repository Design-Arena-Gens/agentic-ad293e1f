'use client'

import { useState, useRef, useEffect } from 'react'
import styles from './page.module.css'

interface Message {
  text: string
  sender: 'user' | 'agent'
  timestamp: Date
}

export default function Home() {
  const [isListening, setIsListening] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hello! I'm your AI call answering agent. How can I help you today?", sender: 'agent', timestamp: new Date() }
  ])
  const [transcript, setTranscript] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis

      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'en-US'

        recognitionRef.current.onresult = (event: any) => {
          let interimTranscript = ''
          let finalTranscript = ''

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' '
            } else {
              interimTranscript += transcript
            }
          }

          if (finalTranscript) {
            setTranscript('')
            handleUserMessage(finalTranscript.trim())
          } else {
            setTranscript(interimTranscript)
          }
        }

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          setIsListening(false)
        }

        recognitionRef.current.onend = () => {
          if (isListening) {
            recognitionRef.current?.start()
          }
        }
      }
    }
  }, [])

  const handleUserMessage = (text: string) => {
    const userMessage: Message = {
      text,
      sender: 'user',
      timestamp: new Date()
    }
    setMessages(prev => [...prev, userMessage])

    setTimeout(() => {
      const response = generateResponse(text)
      const agentMessage: Message = {
        text: response,
        sender: 'agent',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, agentMessage])
      speak(response)
    }, 500)
  }

  const generateResponse = (userInput: string): string => {
    const input = userInput.toLowerCase()

    if (input.includes('hello') || input.includes('hi')) {
      return "Hello! It's great to hear from you. How can I assist you today?"
    } else if (input.includes('how are you')) {
      return "I'm functioning perfectly, thank you for asking! How can I help you?"
    } else if (input.includes('help') || input.includes('support')) {
      return "I'm here to help! I can answer questions, take messages, provide information, or direct your call. What do you need assistance with?"
    } else if (input.includes('hours') || input.includes('open')) {
      return "Our business hours are Monday through Friday, 9 AM to 5 PM. Is there anything else you'd like to know?"
    } else if (input.includes('appointment') || input.includes('schedule')) {
      return "I can help you schedule an appointment. What day and time works best for you?"
    } else if (input.includes('speak to') || input.includes('talk to') || input.includes('transfer')) {
      return "I understand you'd like to speak with someone. Let me check who's available to assist you."
    } else if (input.includes('message') || input.includes('leave a message')) {
      return "Of course! I'll take your message. Please go ahead and tell me what you'd like me to relay."
    } else if (input.includes('thank')) {
      return "You're very welcome! Is there anything else I can help you with?"
    } else if (input.includes('bye') || input.includes('goodbye')) {
      return "Thank you for calling! Have a wonderful day. Goodbye!"
    } else if (input.includes('price') || input.includes('cost')) {
      return "I can provide pricing information. Which product or service are you interested in?"
    } else if (input.includes('location') || input.includes('address')) {
      return "We're located at 123 Main Street, Suite 100. Would you like directions?"
    } else {
      return "I understand. Let me help you with that. Could you provide me with a bit more detail about what you need?"
    }
  }

  const speak = (text: string) => {
    if (synthRef.current) {
      synthRef.current.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.95
      utterance.pitch = 1.0
      utterance.volume = 1.0

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)

      synthRef.current.speak(utterance)
    }
  }

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    } else {
      recognitionRef.current?.start()
      setIsListening(true)
    }
  }

  const sendTextMessage = (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const input = form.elements.namedItem('message') as HTMLInputElement
    const text = input.value.trim()

    if (text) {
      handleUserMessage(text)
      input.value = ''
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.agentIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </div>
          <h1>AI Call Agent</h1>
          <p className={styles.status}>
            {isListening ? '🔴 Listening...' : isSpeaking ? '🔊 Speaking...' : '⚪ Ready'}
          </p>
        </div>

        <div className={styles.messagesContainer}>
          {messages.map((msg, idx) => (
            <div key={idx} className={`${styles.message} ${styles[msg.sender]}`}>
              <div className={styles.messageContent}>
                <p>{msg.text}</p>
                <span className={styles.timestamp}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          {transcript && (
            <div className={`${styles.message} ${styles.user} ${styles.interim}`}>
              <div className={styles.messageContent}>
                <p>{transcript}</p>
              </div>
            </div>
          )}
        </div>

        <div className={styles.controls}>
          <button
            className={`${styles.voiceButton} ${isListening ? styles.active : ''}`}
            onClick={toggleListening}
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" stroke="currentColor" strokeWidth="2" />
              <line x1="8" y1="23" x2="16" y2="23" stroke="currentColor" strokeWidth="2" />
            </svg>
            {isListening ? 'Stop Listening' : 'Start Call'}
          </button>

          <form onSubmit={sendTextMessage} className={styles.textForm}>
            <input
              type="text"
              name="message"
              placeholder="Or type your message..."
              className={styles.textInput}
            />
            <button type="submit" className={styles.sendButton}>Send</button>
          </form>
        </div>

        <div className={styles.info}>
          <p>💡 Click "Start Call" to use voice, or type your message below</p>
        </div>
      </div>
    </main>
  )
}
