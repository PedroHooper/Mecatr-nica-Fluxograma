import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  User,
  Sparkles,
  Loader2,
  HelpCircle,
  Zap,
  MessageSquare,
  Compass,
} from 'lucide-react';
import { ChatMessage, Discipline, CurriculumCourse, InternshipConfig } from '../types';

interface AiAssistantChatProps {
  course: CurriculumCourse;
  disciplines: Discipline[];
  internshipConfig: InternshipConfig;
}

export const AiAssistantChat: React.FC<AiAssistantChatProps> = ({
  course,
  disciplines,
  internshipConfig,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: `Olá! Sou o **Assistente IA Mecatrônica**. 🎓

Estou integrado à sua estrutura curricular de **${course.name}** e às suas configurações de estágio (**${internshipConfig.startHour} às ${internshipConfig.endHour}**).

Como posso ajudar você a otimizar seus horários hoje?`,
      timestamp: new Date(),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'Qual a melhor grade para quem faz estágio das 7h às 12h?',
    'Se eu pegar Dinâmica de Máquinas agora, quando consigo me formar?',
    'Quais disciplinas dependem de Resistência dos Materiais?',
    'Qual combinação gera menos conflitos de horários?',
    'Qual semestre maximiza meus horários livres para trabalhar?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      // Build current context payload
      const contextPayload = {
        courseName: course.name,
        university: course.university,
        totalCredits: course.totalCredits,
        completedDisciplines: disciplines.filter((d) => d.status === 'concluida').map((d) => `${d.code}: ${d.name}`),
        enrolledDisciplines: disciplines.filter((d) => d.status === 'em_andamento').map((d) => `${d.code}: ${d.name}`),
        pendingDisciplines: disciplines.filter((d) => d.status !== 'concluida').map((d) => `${d.code}: ${d.name} (Pré: ${d.prerequisites.join(', ')})`),
        internship: {
          hoursPerDay: internshipConfig.dailyHours,
          window: `${internshipConfig.startHour} - ${internshipConfig.endHour}`,
          type: internshipConfig.periodType,
        },
      };

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          context: contextPayload,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Falha na comunicação com servidor');
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: data.text || 'Sem resposta gerada.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error('Error fetching AI response:', err);
      const errorMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: 'assistant',
        text: `Desculpe, ocorreu uma instabilidade ao conectar à IA: ${err.message || 'Erro desconhecido'}. Por favor, tente novamente.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-1.5 text-blue-600 text-[11px] font-bold uppercase tracking-wider mb-0.5">
              <Bot className="w-3.5 h-3.5 text-blue-600" />
              <span>Assistente Inteligente de Carreira & Grade</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              Chatbot Acadêmico IA
              <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 max-w-xl">
              Tire dúvidas sobre sequências de matérias, opções de turmas, planejamento de estágio e previsão de formatura com suporte do Gemini 3.6 Flash.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Quick Prompts */}
        <div className="lg:col-span-4 space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2.5">
            <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
              <span>Perguntas Frequentes Sugeridas</span>
            </h3>

            <div className="space-y-1.5">
              {quickPrompts.map((promptText, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(promptText)}
                  className="w-full text-left p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 text-xs text-slate-700 transition font-medium flex items-center justify-between group"
                >
                  <span className="line-clamp-2 text-[11px]">{promptText}</span>
                  <Zap className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-500 flex-shrink-0 ml-1.5" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat Window */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col h-[560px]">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs flex-shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 border border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="font-bold mb-1 opacity-80 text-[10px] uppercase font-mono">
                      {isUser ? 'Você' : 'Assistente IA'}
                    </div>
                    {msg.text}
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200 flex-shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2.5 justify-start items-center">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-blue-700 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span>Analisando matriz curricular e calculando horários...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="pt-3 border-t border-slate-200 mt-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Digite sua dúvida sobre disciplinas, horários ou estágio..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
              <button
                type="submit"
                disabled={isLoading || !inputPrompt.trim()}
                className="p-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition shadow-xs font-semibold"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
