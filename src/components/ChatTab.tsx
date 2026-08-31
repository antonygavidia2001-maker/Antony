import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageCircle, Heart, Flame } from 'lucide-react';
import { ChatMessage, Habit, UserStats } from '../types';
import { DogSittingIcon, DogHappyIcon, DogFaceIcon, BoneIcon } from '../icons/DomingoIcons';

interface ChatTabProps {
  habits: Habit[];
  stats: UserStats;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'domingo',
    text: '¡Guau guau! 🐾 ¡Hola! Soy Domingo. Estoy aquí para motivarte a cumplir tus hábitos diarios y cuidarte. ¿Cómo te sientes hoy?',
    timestamp: 'Ahora',
    quickReplies: [
      '¿Cómo creo un hábito duradero?',
      'Dame motivación canina 🔥',
      '¿Para qué sirven las fotos de prueba?',
      '¡Buen chico Domingo! ❤️',
    ],
  },
];

export const ChatTab: React.FC<ChatTabProps> = ({ habits, stats }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const generateDomingoReply = (userText: string): string => {
    const lower = userText.toLowerCase();

    if (lower.includes('hábito') || lower.includes('duradero') || lower.includes('consejo')) {
      return '¡Guau! 🐕 El truco de los hábitos es empezar pequeño (como un cachorrito). Por ejemplo: no intentes correr una maratón el primer día, empieza caminando 10 minutos y sube tu foto. ¡La constancia supera a la intensidad!';
    }

    if (lower.includes('motivacion') || lower.includes('motivación') || lower.includes('ánimo') || lower.includes('fuego')) {
      return `¡Guau guau! 🔥 Tienes una racha de ${stats.currentStreak} días y has acumulado ${stats.bones} huesos. ¡Eres imparable! Si completas tus hábitos hoy, te prometo mover la cola de felicidad. 🐶✨`;
    }

    if (lower.includes('foto') || lower.includes('prueba') || lower.includes('vida')) {
      return '📸 ¡La "Prueba de Vida" es mágica! Al sacarte una foto bebiendo agua, leyendo o paseando, tu cerebro registra el logro visualmente y además ganas +10 huesos de premio. ¡Es tu álbum de victorias!';
    }

    if (lower.includes('hueso') || lower.includes('premio') || lower.includes('trofeo')) {
      return `🦴 Actualmente tienes ${stats.bones} huesos guardados en tu cuenco. Ganas 5 huesos por cada hábito cumplido y 10 por cada foto de prueba. ¡Sigue así para desbloquear todos los trofeos!`;
    }

    if (lower.includes('buen chico') || lower.includes('lindo') || lower.includes('te quiero') || lower.includes('amor')) {
      return '¡Woof! *mueve la cola emocionado y da saltitos* 🥰🐾 ¡Gracias! Tú también eres un humano extraordinario. ¡Vamos a conquistar el día juntos!';
    }

    if (lower.includes('agua') || lower.includes('beber')) {
      return '💧 ¡El agua es vida! Ten una botella siempre a la vista en tu escritorio. Cada sorbo cuenta para mantenerte con energía como un perrito en el parque.';
    }

    const randomReplies = [
      '¡Guau! Me alegra charlar contigo. Recuerda que cada pequeño paso que das hoy construye la persona que quieres ser mañana. 🐾',
      '¡Oído atento! 🐶 ¿Has revisado tu lista de hoy? Aún podemos marcar otro hábito antes de que caiga la noche.',
      '¡Woof! *se sienta junto a ti y te da la patita* 🐾 ¡Estoy muy orgulloso de tu esfuerzo diario!',
      '¡Guau! Los hábitos se construyen día a día. Si alguna vez fallas un día, ¡no te preocupes! Lo importante es no fallar dos veces seguidas.',
    ];
    return randomReplies[Math.floor(Math.random() * randomReplies.length)];
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    const newMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const replyText = generateDomingoReply(text);
      const domingoMsg: ChatMessage = {
        id: `domingo-${Date.now()}`,
        sender: 'domingo',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, domingoMsg]);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#eafcff] flex flex-col pb-24">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#eafcff]/90 backdrop-blur-md px-4 pt-4 pb-3 border-b border-[#cbf1fb]/50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#ffd984] flex items-center justify-center shadow-xs">
            <DogHappyIcon className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-black text-lg text-[#4a3628] leading-tight">Chat con Domingo</h2>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>En línea (listo para animarte)</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-black text-amber-900 bg-[#ffd984]/60 px-2.5 py-1 rounded-full border border-[#ffd984]">
          <BoneIcon className="w-3.5 h-3.5" />
          <span>{stats.bones} 🦴</span>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-end gap-2 max-w-[85%]">
              {msg.sender === 'domingo' && (
                <div className="w-7 h-7 rounded-full bg-[#ffd984] flex items-center justify-center shrink-0 mb-1">
                  <DogFaceIcon className="w-5 h-5" />
                </div>
              )}

              <div
                className={`p-4 rounded-3xl text-sm font-medium leading-relaxed shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-[#f39c12] text-white rounded-br-xs'
                    : 'bg-white text-[#4a3628] rounded-bl-xs border border-[#cbf1fb]'
                }`}
              >
                {msg.text}
              </div>
            </div>

            <span className="text-[9px] font-bold text-stone-400 mt-1 px-2">
              {msg.timestamp}
            </span>

            {/* Quick replies if any */}
            {msg.quickReplies && (
              <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-sm pl-9">
                {msg.quickReplies.map((reply, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(reply)}
                    className="text-xs font-bold px-3 py-1.5 rounded-full bg-white hover:bg-[#ffd984]/40 text-[#0a5c6e] border border-[#cbf1fb] shadow-2xs transition-all active:scale-95 text-left"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-stone-400 pl-2">
            <div className="w-7 h-7 rounded-full bg-[#ffd984] flex items-center justify-center">
              <DogFaceIcon className="w-5 h-5" />
            </div>
            <div className="bg-white px-3.5 py-2 rounded-full border border-[#cbf1fb] text-xs font-bold flex items-center gap-1">
              <span>Domingo está escribiendo</span>
              <span className="animate-bounce">🐾</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-white border-t border-stone-100 sticky bottom-16 z-10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex items-center gap-2 max-w-md mx-auto"
        >
          <input
            id="chat-input-field"
            type="text"
            placeholder="Pregúntale a Domingo o cuéntale tu día..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-3 bg-stone-50 border border-stone-200 rounded-full text-xs font-bold text-[#4a3628] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#f39c12] focus:bg-white"
          />
          <button
            id="send-chat-btn"
            type="submit"
            disabled={!inputText.trim()}
            className="w-11 h-11 rounded-full bg-[#f39c12] disabled:opacity-40 hover:bg-[#e08e0b] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
