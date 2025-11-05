// Tipo para usuario de chat
export type ChatUser = {
  id: string
  fullName: string
  username: string
  profile?: string
  title?: string
  messages: Convo[]
}

// Tipo para mensaje/conversación
export type Convo = {
  sender: 'You' | string
  message: string
  timestamp: Date
}
