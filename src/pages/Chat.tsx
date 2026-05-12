// src/pages/Chat.tsx
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Loader2, Bot, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import ChatSidebar from "@/components/chat/ChatSidebar";
import SatisfactionCheck from "@/components/chat/SatisfactionCheck";
import ReactMarkdown from "react-markdown";
import { translateText, isUrdu } from "@/lib/translator";
import { isTravelPlan } from "@/lib/pdfGenerator";
import { useChatStore } from "@/store/chatStore";
import { useAuthStore } from "@/store/authStore";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const initialMessage: Message = {
  id: "1",
  role: "assistant",
  content: `# Welcome to Safarnama.ai! 🇵🇰

I'm your AI travel assistant, here to help you plan an unforgettable journey through Pakistan.

**I can help you with:**
- 📍 Destination recommendations
- 🗓️ Custom itinerary planning
- 🏨 Accommodation suggestions
- 🚗 Transportation options
- 💰 Budget planning
- 📋 Travel tips and safety advice

**Try asking me:**
- "Plan a 7-day trip to Northern Pakistan"
- "What's the best time to visit Hunza Valley?"
- "Suggest a budget-friendly itinerary for families"

How can I help you plan your Pakistani adventure today?`,
  timestamp: new Date(),
};

const Chat = () => {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ur'>('en');
  const [recognition, setRecognition] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // NEW
  const [showSatisfactionCheck, setShowSatisfactionCheck] = useState(false);
  const [satisfactionApproved, setSatisfactionApproved] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { user } = useAuthStore();

  const {
    currentChatId,
    messages: dbMessages,
    createChat,
    addMessage,
    generateChatTitle,
    loading: messagesLoading,

    // NEW
    setPendingTravelPlan,
    clearPendingTravelPlan,
    saveTravelPlan,
    downloadTravelPlan,
  } = useChatStore();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [dbMessages, showSatisfactionCheck]);
  useEffect(() => {
  if (dbMessages.length === 0) {
    setShowSatisfactionCheck(false);
    setSatisfactionApproved(false);
    clearPendingTravelPlan();
  }
}, [dbMessages, clearPendingTravelPlan]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognitionInstance = new SpeechRecognition();

        recognitionInstance.continuous = false;
        recognitionInstance.interimResults = false;
        recognitionInstance.lang =
          language === 'ur' ? 'ur-PK' : 'en-US';

        recognitionInstance.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
        };

        recognitionInstance.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };

        recognitionInstance.onend = () => {
          setIsListening(false);
        };

        setRecognition(recognitionInstance);
      }
    }
  }, [language]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!input.trim() || isLoading || !user) return;

    const userInput = input.trim();

    setInput("");
    setIsLoading(true);

    let chatId = currentChatId;

    try {
      // Create chat
      if (!chatId) {
        const title = generateChatTitle(userInput);
        chatId = await createChat(title);

        if (!chatId) {
          throw new Error("Failed to create chat");
        }
      }

      // Save user msg
      await addMessage(chatId, "user", userInput);

      // Urdu translation
      let englishInput = userInput;

      if (language === "ur" || isUrdu(userInput)) {
        englishInput = await translateText(
          userInput,
          "ur",
          "en"
        );
      }

      // FIX: Build conversation history from current chat's messages only.
      // Sending chat_id lets the backend scope/reset its session per chat,
      // and history gives it the correct context instead of its own memory.
      const history = dbMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Backend call
      const response = await fetch(
        "https://imagistically-predegenerate-helga.ngrok-free.dev/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: englishInput,
            chat_id: chatId,
            history,
            use_rag: true,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      let responseText = data.response;
      const responseType = data.type;

      // Translate back
      if (language === "ur") {
        responseText = await translateText(
          responseText,
          "en",
          "ur"
        );
      }

      // Save assistant msg
      await addMessage(
        chatId,
        "assistant",
        responseText,
        "backend"
      );

      // ONLY show PDF if backend explicitly says it's a plan
      if (responseType === "plan") {
        const chatTitle =
          dbMessages.length > 0
            ? generateChatTitle(dbMessages[0].content)
            : "Travel Plan";

        setPendingTravelPlan(
          chatId,
          responseText,
          chatTitle
        );

        setShowSatisfactionCheck(true);
        setSatisfactionApproved(false);
      }

    } catch (error) {
      console.error("Error:", error);

      const fallbackText =
        language === "ur"
          ? "معذرت، ایک خرابی واقع ہوئی۔ براہ کرم دوبارہ کوشش کریں۔"
          : getSimulatedResponse(userInput);

      await addMessage(
        chatId!,
        "assistant",
        fallbackText,
        "local"
      );

      // Local fallback detection
      if (isTravelPlan(fallbackText)) {
        const chatTitle =
          dbMessages.length > 0
            ? generateChatTitle(
                dbMessages[0].content
              )
            : "Travel Plan";

        setPendingTravelPlan(
          chatId!,
          fallbackText,
          chatTitle
        );

        setShowSatisfactionCheck(true);
        setSatisfactionApproved(false);
      }
    } finally {
      setIsLoading(false);
    }
  };
  // NEW HANDLERS
  const handleApprovePlan = async () => {
    setSatisfactionApproved(true);
    await saveTravelPlan();
  };

  const handleRequestChanges = () => {
    setShowSatisfactionCheck(false);
    setSatisfactionApproved(false);

    clearPendingTravelPlan();

    inputRef.current?.focus();
  };

  const handleDownloadPlan = async () => {
    await downloadTravelPlan();
  };

  const getSimulatedResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();

    if (input.includes("hunza") || input.includes("northern")) {
      return `## Hunza Valley Adventure 🏔️

Great choice! Hunza Valley is one of Pakistan's most stunning destinations. Here's what I recommend:

### Best Time to Visit
**April to October** offers the best weather, with autumn (September-October) being particularly magical with golden apricot orchards.

### Must-See Places
1. **Baltit Fort** - 700-year-old heritage site
2. **Eagle's Nest** - Panoramic viewpoint
3. **Attabad Lake** - Stunning turquoise waters
4. **Passu Cones** - Dramatic mountain formations

### Suggested Itinerary (5 Days)
- Day 1: Arrive in Gilgit, drive to Karimabad
- Day 2: Explore Baltit & Altit Forts
- Day 3: Attabad Lake boating excursion
- Day 4: Passu and Khunjerab Pass
- Day 5: Return journey

Would you like me to create a detailed day-by-day itinerary or help with accommodation recommendations?`;
    }

    if (input.includes("budget") || input.includes("cost")) {
      return `## Budget Planning for Pakistan 💰

Here's a general budget breakdown for traveling in Pakistan:

### Daily Budget Estimates (per person)

| Category | Budget | Mid-Range | Luxury |
|----------|--------|-----------|--------|
| Accommodation | $10-20 | $30-60 | $80+ |
| Food | $5-10 | $15-25 | $40+ |
| Transport | $10-20 | $30-50 | $80+ |

### Money-Saving Tips
- Travel in groups to share jeep costs
- Stay in local guesthouses for authentic experiences
- Eat at local dhabas (roadside restaurants)
- Book through local tour operators

Would you like a detailed budget breakdown for a specific destination or trip duration?`;
    }

    return `## I'd Love to Help! 🌟

Thank you for your interest in exploring Pakistan! I can help you with:

- **Specific Destinations**: Tell me where you'd like to go
- **Trip Duration**: How many days are you planning?
- **Travel Style**: Adventure, cultural, relaxation?
- **Budget Range**: Helps me tailor recommendations

Just share more details about your dream trip, and I'll create a personalized plan for you!

For example, try asking:
- "Plan a romantic trip to Swat Valley"
- "What are the best hiking trails in Pakistan?"
- "Family-friendly destinations for summer"`;
  };

  const toggleVoice = () => {
    if (!recognition) {
      const message =
        language === 'ur'
          ? 'آپ کے براؤزر میں آواز کی پہچان دستیاب نہیں ہے۔ براہ کرم Chrome، Edge، یا Safari استعمال کریں۔'
          : 'Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.';

      alert(message);
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      try {
        recognition.lang =
          language === 'ur' ? 'ur-PK' : 'en-US';

        recognition.start();
        setIsListening(true);
      } catch (error) {
        console.error(
          'Error starting speech recognition:',
          error
        );

        setIsListening(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Show empty state (welcome screen) when no real DB messages exist
  const isEmpty = dbMessages.length === 0;

  return (
    <div className="h-screen bg-background overflow-hidden">
      <Navbar />

      <div className="flex h-full pt-14">

        {/* Sidebar */}
        <ChatSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main panel */}
        <div className="flex-1 flex flex-col lg:ml-64 min-w-0 h-full">

          {/* Empty State */}
          {isEmpty && !messagesLoading && (
            <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mb-5">
                <Bot className="w-7 h-7 text-primary-foreground" />
              </div>

              <h1 className="text-2xl font-semibold text-foreground mb-2">
                {language === 'ur'
                  ? 'سفرنامہ میں خوش آمدید'
                  : 'How can I help you today?'}
              </h1>

              <p className="text-muted-foreground text-sm max-w-sm mb-8">
                {language === 'ur'
                  ? 'پاکستان کے سفر کے بارے میں کچھ بھی پوچھیں'
                  : 'Ask me anything about traveling in Pakistan — destinations, itineraries, tips, and more.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                {[
                  {
                    icon: '🏔️',
                    text: 'Plan a 7-day trip to Northern Pakistan',
                  },
                  {
                    icon: '🌸',
                    text: 'Best time to visit Hunza Valley?',
                  },
                  {
                    icon: '💰',
                    text: 'Budget-friendly itinerary for families',
                  },
                  {
                    icon: '🧭',
                    text: 'Hidden gems off the beaten path',
                  },
                ].map((chip) => (
                  <button
                    key={chip.text}
                    onClick={() => setInput(chip.text)}
                    className="flex items-center gap-2.5 text-left px-4 py-3 rounded-xl border border-border bg-card hover:bg-accent hover:border-accent-foreground/20 transition-colors text-sm text-foreground/80"
                  >
                    <span className="text-base flex-shrink-0">
                      {chip.icon}
                    </span>

                    <span>{chip.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading */}
          {messagesLoading && (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
            </div>
          )}

          {/* Messages */}
          {!isEmpty && !messagesLoading && (
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">

                {/* Mobile sidebar toggle */}
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="w-4 h-4 mr-2" />
                  Chats
                </Button>

                <AnimatePresence>
                  {(dbMessages as unknown as Message[]).map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`flex gap-3 ${
                        message.role === 'user'
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Bot className="w-4 h-4 text-primary-foreground" />
                        </div>
                      )}

                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground rounded-tr-sm'
                            : 'bg-secondary text-foreground rounded-tl-sm'
                        }`}
                      >
                        {message.role === 'assistant' ? (
                          <div className="prose prose-sm max-w-none prose-headings:text-foreground prose-p:text-foreground/85 prose-li:text-foreground/85 prose-strong:text-foreground prose-table:text-sm">
                            <ReactMarkdown>
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">
                            {message.content}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}

                  {/* NEW */}
                  {showSatisfactionCheck &&
                    dbMessages.length > 0 && (
                      <SatisfactionCheck
                        onApprove={handleApprovePlan}
                        onRequestChanges={handleRequestChanges}
                        onDownload={handleDownloadPlan}
                        isApproved={satisfactionApproved}
                      />
                    )}
                </AnimatePresence>

                {/* Thinking indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-primary-foreground" />
                    </div>

                    <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />

                      <span className="text-sm">
                        {language === 'ur'
                          ? 'سوچ رہا ہوں...'
                          : 'Thinking...'}
                      </span>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>
          )}

          {/* Input Bar */}
          <div className="px-4 pb-4 pt-2">
            <div className="max-w-3xl mx-auto">

              {/* Language pills */}
              <div className="flex items-center gap-1.5 mb-2 px-1">
                <span className="text-xs text-muted-foreground mr-0.5">
                  {language === 'ur' ? 'زبان:' : 'Language:'}
                </span>

                {(['en', 'ur'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`text-xs px-2.5 py-0.5 rounded-full border transition-colors ${
                      language === lang
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'
                    }`}
                  >
                    {lang === 'en' ? '🇬🇧 EN' : '🇵🇰 اردو'}
                  </button>
                ))}

                {isListening && (
                  <span className="ml-auto text-xs text-primary animate-pulse">
                    {language === 'ur'
                      ? 'سن رہا ہوں... 🎤'
                      : 'Listening... 🎤'}
                  </span>
                )}
              </div>

              {/* Input container */}
              <div className="relative flex items-end gap-2 rounded-2xl border border-input bg-card px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-ring">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    isListening
                      ? (language === 'ur'
                          ? 'سن رہا ہوں...'
                          : 'Listening...')
                      : (language === 'ur'
                          ? 'پاکستان میں سفر کے بارے میں پوچھیں...'
                          : 'Message Safarnama.ai')
                  }
                  rows={1}
                  className={`flex-1 resize-none bg-transparent py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[36px] max-h-[160px] ${
                    language === 'ur'
                      ? 'text-right'
                      : 'text-left'
                  }`}
                  style={{ height: 'auto' }}
                  dir={language === 'ur' ? 'rtl' : 'ltr'}
                />

                <div className="flex items-center gap-1 flex-shrink-0 pb-0.5">

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={language === 'ur'
                      ? undefined
                      : toggleVoice}
                    disabled={language === 'ur'}
                    className={`h-8 w-8 rounded-lg transition-colors ${
                      isListening
                        ? 'bg-green-500 hover:bg-green-600 text-white'
                        : language === 'ur'
                          ? 'opacity-30 cursor-not-allowed'
                          : 'text-muted-foreground hover:text-foreground'
                    }`}
                    title={
                      language === 'ur'
                        ? 'Voice not available in Urdu'
                        : isListening
                          ? 'Stop recording'
                          : 'Voice input'
                    }
                  >
                    {isListening
                      ? <Mic className="w-4 h-4" />
                      : <MicOff className="w-4 h-4" />}
                  </Button>

                  <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim() || isLoading}
                    onClick={handleSubmit}
                    className="h-8 w-8 rounded-lg"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <p className="text-center text-xs text-muted-foreground mt-2">
                {language === 'ur'
                  ? 'Safarnama.ai کبھی کبھار غلط معلومات فراہم کر سکتا ہے۔'
                  : 'Safarnama.ai may occasionally provide inaccurate information.'}
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Chat;