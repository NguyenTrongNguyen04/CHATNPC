import { useMemo, useState } from 'react';
import { nanoid } from 'nanoid';
import { AnimatePresence } from 'framer-motion';
import { Send, ShieldCheck, Sparkles } from 'lucide-react';
import { MessageBubble } from './components/MessageBubble';
import { TypingIndicator } from './components/TypingIndicator';
import { sendChatRequest } from './lib/chatService';
import './App.css';

const initialMessages = [
  {
    id: 'intro',
    role: 'assistant',
    content:
      'Xin chào! ✨ Tớ là tinh linh chữa lành của bạn 💙 Tớ ở đây để giúp bạn chữa lành nỗi buồn, xoa dịu những lo âu và đồng hành cùng bạn trên hành trình chăm sóc sức khỏe tâm thần. Bạn đang cảm thấy thế nào hôm nay? Có điều gì khiến bạn buồn phiền mà tớ có thể giúp không? 🌱'
  }
];

function App() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  const placeholder = useMemo(
    () => [
      'Ví dụ: Tớ đang cảm thấy buồn và lo âu, làm sao để giảm bớt?',
      'Ví dụ: Làm thế nào để đối phó với stress trong công việc?',
      'Ví dụ: Tớ muốn hiểu về các dấu hiệu của trầm cảm'
    ][Math.floor(Math.random() * 3)],
    []
  );

  const quickPrompts = [
    'Tớ bị lo âu xã hội, làm sao tự tin hơn?',
    'Có cách nào ngủ sâu hơn khi đầu óc cứ chạy?',
    'Làm sao nói với gia đình rằng tớ cần thời gian nghỉ?',
    'Tớ muốn học cách đặt ranh giới mà không thấy áy náy.'
  ];

  const handlePromptFill = (text) => {
    setInput(text);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    setError(null);
    setInput('');

    const userMessage = { id: nanoid(), role: 'user', content: text };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const result = await sendChatRequest({
        message: text,
        history: [...messages, userMessage].slice(-6).map((m) => ({
          role: m.role,
          content: m.content
        }))
      });

      setMessages((prev) => [
        ...prev,
        { id: nanoid(), role: 'assistant', content: result.answer }
      ]);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isTyping) {
      handleSend();
    }
  };

  return (
    <div className="page">
      <div className="chat-surface">
        <header className="chat-topbar">
          <div className="topbar__text">
            <p className="eyebrow">Tinh linh chữa lành • AI tư vấn</p>
            <h1>TheraBot</h1>
            <p>Gemini 2.5 Flash • Mental health companion</p>
          </div>
          <div className="status-pill">
            <span />
            Đang hoạt động
          </div>
        </header>

        <section className="message-area">
          <AnimatePresence initial={false}>
            {messages.map((message, index) => (
              <MessageBubble key={message.id} message={message} index={index} />
            ))}
          </AnimatePresence>
          {isTyping && (
            <div className="bubble assistant thinking">
              <div className="bubble__avatar">
                <Sparkles size={18} />
              </div>
              <div>
                <div className="bubble__label">Tinh linh ✨</div>
                <TypingIndicator />
              </div>
            </div>
          )}
        </section>

        <div className="quick-prompts">
          <p className="quick-prompts__label">Gợi ý nhanh</p>
          <div className="quick-prompts__list">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handlePromptFill(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <form className="chat-input" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            placeholder={placeholder}
            onChange={(event) => setInput(event.target.value)}
            disabled={isTyping}
          />
          <button type="submit" disabled={isTyping || !input.trim()}>
            <Send size={18} />
          </button>
        </form>

        {error && <p className="error-banner">{error}</p>}
      </div>
      <div className="safety-banner">
        <div className="safety-icon">
          <ShieldCheck size={18} />
        </div>
        <div>
          <p>
            <strong>Lưu ý quan trọng:</strong> TheraBot chỉ hỗ trợ tư vấn, không thay thế điều trị y tế.
            Nếu bạn có ý định tự hại hoặc đang gặp khủng hoảng, hãy liên hệ ngay:
          </p>
          <ul>
            <li>111 – Tổng đài Quốc gia về Bảo vệ Trẻ em</li>
            <li>115 – Y tế khẩn cấp</li>
            <li>1900 599 978 – Trung tâm hỗ trợ khủng hoảng</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
