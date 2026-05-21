import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { Loader2, Send, MessageSquare, User as UserIcon } from 'lucide-react';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  is_absent_parent?: boolean;
}

interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
  sender?: User;
  receiver?: User;
}

const InternalMessage = () => {
  const { t } = useTranslation();
  const [conversations, setConversations] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await api.get('/user'); // Assuming an endpoint to get current user info
        setCurrentUser(res.data);
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    const fetchConversations = async () => {
      setLoading(true);
      try {
        const res = await api.get('/chat/conversations');
        setConversations(res.data.data);
      } catch (error) {
        console.error("Error fetching conversations:", error);
        alert(t('error_loading_conversations', 'Erreur lors du chargement des conversations.'));
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, [t]);

  useEffect(() => {
    if (selectedUser) {
      const fetchMessages = async () => {
        setLoading(true);
        try {
          const res = await api.get(`/chat/messages/${selectedUser.id}`);
          setMessages(res.data.data);
        } catch (error: any) {
          console.error("Error fetching messages:", error);
          if (error.response?.status === 403) {
            alert(t('chat_not_authorized', 'Vous n\'êtes pas autorisé à chatter avec cet utilisateur.'));
            setSelectedUser(null); // Désélectionner l'utilisateur non autorisé
          } else {
            alert(t('error_loading_messages', 'Erreur lors du chargement des messages.'));
          }
        } finally {
          setLoading(false);
        }
      };
      fetchMessages();
      // Poll for new messages every few seconds (for real-time simulation)
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser, t]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    setSending(true);
    try {
      const res = await api.post('/chat/send', {
        receiver_id: selectedUser.id,
        content: newMessage,
      });
      setMessages((prevMessages) => [...prevMessages, res.data.data]);
      setNewMessage('');
    } catch (error: any) {
      console.error("Error sending message:", error);
      if (error.response?.status === 403) {
        alert(t('chat_not_authorized', 'Vous n\'êtes pas autorisé à envoyer un message à cet utilisateur.'));
      } else {
        alert(t('message_send_error', 'Erreur lors de l\'envoi du message.'));
      }
    } finally {
      setSending(false);
    }
  };

  if (loading && conversations.length === 0) {
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="animate-spin text-emerald-600" size={40} />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white rounded-3xl shadow-lg overflow-hidden">
      {/* Sidebar des conversations */}
      <div className="w-1/4 border-r border-slate-100 p-4 overflow-y-auto">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <MessageSquare className="text-emerald-600" size={20} /> {t('conversations')}
        </h2>
        {conversations.length === 0 ? (
          <p className="text-slate-500 text-sm">{t('no_conversations', 'Aucune conversation trouvée.')}</p>
        ) : (
          <ul>
            {conversations.map((user) => (
              <li
                key={user.id}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer mb-2 transition-colors ${
                  selectedUser?.id === user.id ? 'bg-emerald-100 text-emerald-800' : 'hover:bg-slate-50'
                } ${user.is_absent_parent ? 'border-l-4 border-red-500 bg-red-50' : ''}`}
                onClick={() => setSelectedUser(user)}
              >
                <UserIcon size={18} className={user.is_absent_parent ? "text-red-500" : "text-slate-500"} />
                <div className="flex-1">
                  <span className="font-medium">{user.name} ({user.role})</span>
                  {user.is_absent_parent && (
                    <div className="text-xs text-red-600 font-medium mt-1">
                      {t('parent_absent_student', 'Parent d\'élève absent')}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Zone de chat principale */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
              <UserIcon size={20} className="text-emerald-600" />
              <h3 className="text-lg font-bold text-slate-800">{selectedUser.name}</h3>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_id === currentUser?.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-xl ${
                      msg.sender_id === currentUser?.id
                        ? 'bg-emerald-500 text-white rounded-br-none'
                        : 'bg-slate-100 text-slate-800 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <span className="text-xs opacity-75 mt-1 block">
                      {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 flex items-center gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={t('message_placeholder', 'Écrivez votre message ici...')}
                className="flex-1 p-3 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500"
                disabled={sending}
              />
              <button
                type="submit"
                className="bg-emerald-600 text-white p-3 rounded-xl shadow-lg shadow-emerald-200 active:scale-95 transition-all"
                disabled={sending}
              >
                {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-lg">
            {t('select_conversation', 'Sélectionnez une conversation pour commencer.')}
          </div>
        )}
      </div>
    </div>
  );
};

export default InternalMessage;