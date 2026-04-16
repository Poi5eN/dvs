import React, { useState, useEffect, useRef } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { FaRobot, FaTimes, FaPaperPlane, FaMicrophone, FaVolumeUp, FaEye, FaEyeSlash, FaGripVertical, FaCog, FaHome, FaBrain, FaLightbulb, FaBook, FaChartBar } from 'react-icons/fa';

const DigiSaathi = () => {
  const { currentColor } = useStateContext();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [position, setPosition] = useState({ x: window.innerWidth - 88, y: window.innerHeight - 88 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showSettings, setShowSettings] = useState(false);
  const [conversationContext, setConversationContext] = useState([]);
  const [userPreferences, setUserPreferences] = useState({});
  const messagesEndRef = useRef(null);
  const botRef = useRef(null);
  const chatWindowRef = useRef(null);

  // Enhanced AI knowledge base
  const knowledgeBase = {
    lessonPlanning: {
      keywords: ['lesson', 'plan', 'curriculum', 'objectives', 'activities', 'teaching'],
      responses: [
        "Let me help you create an engaging lesson plan! Here's my structured approach:\n\n📋 **Essential Components:**\n• Clear learning objectives (SMART goals)\n• Pre-assessment to gauge student knowledge\n• Engaging hook/warm-up activity\n• Direct instruction with examples\n• Guided practice opportunities\n• Independent practice/application\n• Formative assessment checkpoints\n• Closure and reflection\n\n🎯 **Pro Tips:**\n• Use Bloom's Taxonomy for objective levels\n• Include multiple learning modalities\n• Plan for differentiated instruction\n• Build in movement and brain breaks\n\nWhat subject and grade level are you planning for?",
        "I'll help you design a lesson that engages every student! Here's my framework:\n\n🚀 **The ENGAGE Model:**\n**E**ngage - Hook students with a compelling question\n**N**avigate - Guide through new concepts\n**G**uided Practice - Work together\n**A**pply - Independent application\n**G**auging - Assess understanding\n**E**xtend - Connect to real world\n\nWhich part would you like me to elaborate on?"
      ]
    },
    assessment: {
      keywords: ['assess', 'grade', 'evaluation', 'rubric', 'feedback', 'test'],
      responses: [
        "Smart assessment strategies coming up! 🎯\n\n**Formative Assessment Ideas:**\n• Exit tickets with 3-2-1 format\n• Digital polling (Kahoot, Mentimeter)\n• Think-pair-share discussions\n• Quick sketches or concept maps\n• Thumbs up/down understanding checks\n\n**Summative Assessment Tips:**\n• Use backward design from standards\n• Create clear rubrics beforehand\n• Include student self-assessment\n• Provide multiple ways to demonstrate learning\n• Give specific, actionable feedback\n\n**Time-Saving Tricks:**\n• Grade one skill at a time\n• Use voice recordings for feedback\n• Implement peer assessment\n• Focus on most critical errors\n\nWhat type of assessment are you working on?"
      ]
    },
    behavior: {
      keywords: ['behavior', 'management', 'discipline', 'classroom', 'rules', 'disruption'],
      responses: [
        "Positive classroom management is an art! 👥 Here's my research-backed approach:\n\n**Proactive Strategies:**\n• Establish clear, co-created expectations\n• Use positive behavior support systems\n• Create predictable routines and procedures\n• Build authentic relationships with students\n• Design engaging, appropriately challenging lessons\n\n**Responsive Techniques:**\n• Use proximity and non-verbal cues first\n• Implement restorative rather than punitive approaches\n• Provide choice and student voice\n• Use private redirections when possible\n• Focus on teaching replacement behaviors\n\n**Environmental Setup:**\n• Arrange seats for maximum engagement\n• Create calm-down spaces\n• Use visual cues and schedules\n• Minimize distractions\n\nWhat specific behavior challenge can I help you with?"
      ]
    },
    technology: {
      keywords: ['tech', 'digital', 'online', 'app', 'computer', 'tablet'],
      responses: [
        "Let's leverage technology for powerful learning! 💻\n\n**Free Educational Tools:**\n• **Content Creation:** Canva, Book Creator, Flipgrid\n• **Interactive Lessons:** Nearpod, Pear Deck, Padlet\n• **Assessment:** Google Forms, Quizizz, EdPuzzle\n• **Collaboration:** Google Workspace, Jamboard\n• **Coding:** Scratch, Code.org, Tynker\n\n**Integration Strategies:**\n• Start with one tool at a time\n• Model proper digital citizenship\n• Create clear tech expectations\n• Have backup plans for tech failures\n• Focus on learning goals, not the tool\n\n**Engagement Boosters:**\n• Virtual field trips\n• Student-created content\n• Real-world connections\n• Gamification elements\n\nWhich subject area would you like tech ideas for?"
      ]
    },
    differentiation: {
      keywords: ['different', 'diverse', 'special', 'needs', 'learning', 'styles', 'accommodate'],
      responses: [
        "Differentiation is key to reaching every learner! 🌟\n\n**The UDL Framework:**\n**Multiple Means of Engagement:**\n• Offer choice in topics/tools\n• Connect to student interests\n• Provide authentic contexts\n• Minimize threats and distractions\n\n**Multiple Means of Representation:**\n• Visual, auditory, and tactile options\n• Graphic organizers and concept maps\n• Text-to-speech and translation tools\n• Step-by-step instructions\n\n**Multiple Means of Action/Expression:**\n• Various assessment formats\n• Digital and analog options\n• Collaboration opportunities\n• Different response modalities\n\n**Practical Strategies:**\n• Flexible grouping\n• Tiered assignments\n• Learning contracts\n• Station rotations\n\nWhat's your biggest differentiation challenge?"
      ]
    }
  };

  // Enhanced AI response generation
  const generateIntelligentResponse = (userMessage, context = []) => {
    const message = userMessage.toLowerCase();
    const words = message.split(' ');
    
    // Analyze conversation context for continuity
    const recentTopics = context.slice(-3).map(msg => 
      msg.topic || 'general'
    );
    
    // Find best matching knowledge area
    let bestMatch = null;
    let highestScore = 0;
    
    Object.entries(knowledgeBase).forEach(([area, data]) => {
      const score = data.keywords.reduce((acc, keyword) => {
        if (message.includes(keyword)) {
          return acc + 2;
        }
        if (words.some(word => keyword.includes(word) || word.includes(keyword))) {
          return acc + 1;
        }
        return acc;
      }, 0);
      
      if (score > highestScore) {
        highestScore = score;
        bestMatch = { area, data };
      }
    });
    
    if (bestMatch && highestScore > 0) {
      const responses = bestMatch.data.responses;
      const response = responses[Math.floor(Math.random() * responses.length)];
      return { text: response, topic: bestMatch.area, confidence: highestScore };
    }
    
    // Contextual follow-ups
    if (context.length > 0) {
      const lastTopic = context[context.length - 1]?.topic;
      if (lastTopic && knowledgeBase[lastTopic]) {
        return {
          text: `Building on our ${lastTopic} discussion... ${getContextualFollowUp(lastTopic, message)}`,
          topic: lastTopic,
          confidence: 1
        };
      }
    }
    
    // Enhanced default responses with learning
    const defaultResponses = [
      "That's a thought-provoking question! 🤔 While I'm constantly expanding my knowledge, let me offer some general teaching insights that might help:\n\n• Every challenge is a learning opportunity\n• Student-centered approaches often yield the best results\n• Collaboration and communication are key\n• Data should drive instruction decisions\n\nCould you provide more specific details about your situation? I can offer more targeted advice on:\n📚 Lesson Planning • 🎯 Assessment • 👥 Classroom Management • 💻 EdTech • 🌟 Differentiation",
      
      "I love your curiosity! 🧠 Here's what I'm thinking about your question:\n\nEvery teaching situation is unique, but research shows that successful educators:\n• Build strong relationships first\n• Use data to inform decisions\n• Stay flexible and adaptive\n• Focus on growth over perfection\n\nLet's dig deeper! What specific aspect would you like to explore? I can share evidence-based strategies for any teaching challenge you're facing.",
      
      "Great question! 💡 Let me approach this from an educational research perspective:\n\nEffective teaching often involves:\n• Understanding your students' backgrounds and needs\n• Setting clear expectations and goals\n• Providing multiple pathways to success\n• Regular reflection and adjustment\n\nI'd love to give you more specific guidance! What grade level or subject area are you working with? The more context you provide, the better I can tailor my suggestions."
    ];
    
    return {
      text: defaultResponses[Math.floor(Math.random() * defaultResponses.length)],
      topic: 'general',
      confidence: 0.5
    };
  };

  const getContextualFollowUp = (topic, message) => {
    const followUps = {
      lessonPlanning: "What specific subject or grade level would you like to focus on for your lesson planning?",
      assessment: "Are you looking for formative assessment ideas or summative evaluation strategies?",
      behavior: "Would you like proactive prevention strategies or responsive intervention techniques?",
      technology: "Which specific educational technology area interests you most?",
      differentiation: "Are you looking to accommodate specific learning needs or just general differentiation strategies?"
    };
    
    return followUps[topic] || "How can I help you explore this topic further?";
  };

  // Initialize with enhanced welcome message
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const savedPrefs = localStorage.getItem('digiSaathi-preferences');
    const preferences = savedPrefs ? JSON.parse(savedPrefs) : {};
    
    setUserPreferences(preferences);
    
    const welcomeMessage = {
      id: 1,
      text: `Welcome back, ${user?.name || 'Educator'}! 🎓\n\nI'm DigiSaathi, your enhanced AI teaching assistant with advanced pedagogical knowledge. I'm here to help you with:\n\n🧠 **Intelligent Support For:**\n• Evidence-based lesson planning\n• Differentiated instruction strategies\n• Assessment and feedback techniques\n• Classroom management solutions\n• Educational technology integration\n• Professional development insights\n\n💡 **New Features:**\n• Contextual conversation memory\n• Personalized recommendations\n• Research-backed strategies\n• Adaptive learning suggestions\n\nWhat teaching challenge can I help you solve today?`,
      sender: 'bot',
      timestamp: new Date(),
      topic: 'welcome'
    };
    setMessages([welcomeMessage]);
    setConversationContext([{ topic: 'welcome', timestamp: new Date() }]);

    // Load saved preferences
    const savedPosition = localStorage.getItem('digiSaathi-position');
    const savedHidden = localStorage.getItem('digiSaathi-hidden');

    if (savedPosition) {
      setPosition(JSON.parse(savedPosition));
    }
    if (savedHidden) {
      setIsHidden(JSON.parse(savedHidden));
    }
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Save preferences when they change
  useEffect(() => {
    localStorage.setItem('digiSaathi-position', JSON.stringify(position));
  }, [position]);

  useEffect(() => {
    localStorage.setItem('digiSaathi-hidden', JSON.stringify(isHidden));
  }, [isHidden]);

  useEffect(() => {
    localStorage.setItem('digiSaathi-preferences', JSON.stringify(userPreferences));
  }, [userPreferences]);

  // Enhanced drag functionality with smooth movement
  const handleMouseDown = (e) => {
    setIsDragging(true);
    const rect = botRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    e.preventDefault();
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const handleMouseMove = (e) => {
    if (isDragging && botRef.current) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;

      // Get button dimensions
      const buttonWidth = 64;
      const buttonHeight = 64;
      
      // Keep within viewport bounds with smooth constraints
      const maxX = window.innerWidth - buttonWidth;
      const maxY = window.innerHeight - buttonHeight;

      const constrainedX = Math.max(0, Math.min(newX, maxX));
      const constrainedY = Math.max(0, Math.min(newY, maxY));

      setPosition({
        x: constrainedX,
        y: constrainedY
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  // Touch support for mobile with enhanced smoothness
  const handleTouchStart = (e) => {
    setIsDragging(true);
    const touch = e.touches[0];
    const rect = botRef.current.getBoundingClientRect();
    setDragOffset({
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    });
    e.preventDefault();
  };

  const handleTouchMove = (e) => {
    if (isDragging && botRef.current) {
      const touch = e.touches[0];
      const newX = touch.clientX - dragOffset.x;
      const newY = touch.clientY - dragOffset.y;

      const buttonWidth = 64;
      const buttonHeight = 64;
      const maxX = window.innerWidth - buttonWidth;
      const maxY = window.innerHeight - buttonHeight;

      setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Global event listeners for smooth dragging
  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (e) => handleMouseMove(e);
      const handleGlobalMouseUp = () => handleMouseUp();
      const handleGlobalTouchMove = (e) => handleTouchMove(e);
      const handleGlobalTouchEnd = () => handleTouchEnd();

      document.addEventListener('mousemove', handleGlobalMouseMove, { passive: false });
      document.addEventListener('mouseup', handleGlobalMouseUp);
      document.addEventListener('touchmove', handleGlobalTouchMove, { passive: false });
      document.addEventListener('touchend', handleGlobalTouchEnd);

      return () => {
        document.removeEventListener('mousemove', handleGlobalMouseMove);
        document.removeEventListener('mouseup', handleGlobalMouseUp);
        document.removeEventListener('touchmove', handleGlobalTouchMove);
        document.removeEventListener('touchend', handleGlobalTouchEnd);
      };
    }
  }, [isDragging, dragOffset]);

  const toggleVisibility = () => {
    setIsHidden(!isHidden);
  };

  const resetPosition = () => {
    setPosition({ x: window.innerWidth - 88, y: window.innerHeight - 88 });
  };

  // Enhanced message handling with context
  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Generate intelligent response with context
    setTimeout(() => {
      const aiResponse = generateIntelligentResponse(inputMessage, conversationContext);
      
      const botResponse = {
        id: Date.now() + 1,
        text: aiResponse.text,
        sender: 'bot',
        timestamp: new Date(),
        topic: aiResponse.topic,
        confidence: aiResponse.confidence
      };
      
      setMessages(prev => [...prev, botResponse]);
      setConversationContext(prev => [...prev, {
        topic: aiResponse.topic,
        message: inputMessage,
        timestamp: new Date()
      }]);
      setIsTyping(false);
    }, 1200 + Math.random() * 1800); // More realistic thinking time
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Enhanced voice recognition with better error handling
  const startVoiceRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setInputMessage(transcript);
        
        if (event.results[event.results.length - 1].isFinal) {
          setIsListening(false);
        }
      };
      
      recognition.onerror = (event) => {
        setIsListening(false);
        console.error('Speech recognition error:', event.error);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.start();
    } else {
      alert('Speech recognition is not supported in your browser. Please try Chrome or Edge.');
    }
  };

  // Enhanced text-to-speech with better voice options
  const speakMessage = (text) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      // Try to use a more natural voice if available
      const voices = speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => 
        voice.name.includes('Google') || voice.name.includes('Microsoft') || voice.name.includes('Natural')
      );
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      
      speechSynthesis.speak(utterance);
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Quick action buttons for common queries
  const quickActions = [
    { text: "Help me plan a lesson", icon: FaBook },
    { text: "Classroom management tips", icon: FaBrain },
    { text: "Assessment strategies", icon: FaChartBar },
    { text: "Technology integration", icon: FaLightbulb }
  ];

  const handleQuickAction = (actionText) => {
    setInputMessage(actionText);
    // Auto-send the message
    setTimeout(() => handleSendMessage(), 100);
  };

  return (
    <>
      {/* Hide/Show Toggle Button */}
      {isHidden && (
        <div className="fixed top-4 right-4 z-50">
          <button
            onClick={toggleVisibility}
            className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 transform hover:scale-110 group"
            title="Show DigiSaathi"
          >
            <FaEye className="text-lg" />
          </button>
        </div>
      )}

      {/* Enhanced Chat Button - Fully Draggable */}
      {!isHidden && (
        <div
          ref={botRef}
          className="fixed z-50 group select-none"
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            cursor: isDragging ? 'grabbing' : 'grab',
            transition: isDragging ? 'none' : 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onDoubleClick={resetPosition}
        >
          {/* Enhanced Controls */}
          <div className="absolute -top-3 -left-3 w-7 h-7 bg-gray-600 hover:bg-gray-700 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-grab active:cursor-grabbing shadow-lg">
            <FaGripVertical className="text-xs" />
          </div>

          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-7 h-7 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer shadow-lg" 
               onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); }}>
            <FaCog className="text-xs" />
          </div>

          <div className="absolute -top-3 -right-3 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer shadow-lg" 
               onClick={(e) => { e.stopPropagation(); toggleVisibility(); }}>
            <FaEyeSlash className="text-xs" />
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
            className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 relative overflow-hidden"
          >
            {/* Pulsing effect when listening */}
            {isListening && (
              <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-75"></div>
            )}
            
            {isOpen ? (
              <FaTimes className="text-xl relative z-10" />
            ) : (
              <FaRobot className={`text-xl relative z-10 ${!isOpen ? 'group-hover:animate-bounce' : ''}`} />
            )}
          </button>

          {!isOpen && (
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
              DigiSaathi - Enhanced AI Assistant
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
            </div>
          )}
        </div>
      )}

      {/* Enhanced Chat Window */}
      {isOpen && !isHidden && (
        <div
          ref={chatWindowRef}
          className="fixed w-96 h-[600px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col z-40 overflow-hidden"
          style={{
            left: position.x > window.innerWidth / 2 ? `${Math.max(0, position.x - 384)}px` : `${Math.min(window.innerWidth - 384, position.x + 80)}px`,
            top: position.y > window.innerHeight / 2 ? `${Math.max(0, position.y - 600)}px` : `${Math.min(window.innerHeight - 600, position.y + 80)}px`
          }}
        >
          {/* Enhanced Header */}
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <FaRobot className="text-lg" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">DigiSaathi</h3>
                  <p className="text-sm text-blue-100">Enhanced AI Teaching Assistant</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <FaTimes className="text-sm" />
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickAction(action.text)}
                  className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-700 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-600"
                >
                  <action.icon className="text-xs" />
                  {action.text}
                </button>
              ))}
            </div>
          </div>

          {/* Enhanced Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-100 dark:border-gray-600'
                  }`}
                >
                  <div className="text-sm whitespace-pre-line leading-relaxed">{message.text}</div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${
                        message.sender === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {formatTime(message.timestamp)}
                      </span>
                      {message.topic && message.sender === 'bot' && (
                        <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                          {message.topic}
                        </span>
                      )}
                    </div>
                    {message.sender === 'bot' && (
                      <button
                        onClick={() => speakMessage(message.text)}
                        className="ml-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        title="Listen to response"
                      >
                        <FaVolumeUp className="text-sm" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-gray-700 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-600">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">DigiSaathi is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Enhanced Input */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="flex items-end space-x-3">
              <div className="flex-1 relative">
                <textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask DigiSaathi about teaching strategies, lesson plans, or any educational challenge..."
                  className="w-full p-4 pr-12 border-2 border-gray-200 dark:border-gray-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none transition-all duration-200 text-sm leading-relaxed"
                  rows="2"
                  maxLength="500"
                />
                <button
                  onClick={startVoiceRecognition}
                  disabled={isListening}
                  className={`absolute right-4 top-4 transition-all duration-200 ${
                    isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-blue-600'
                  }`}
                  title={isListening ? 'Listening...' : 'Voice input'}
                >
                  <FaMicrophone className="text-lg" />
                </button>
                <div className="absolute bottom-2 right-12 text-xs text-gray-400">
                  {inputMessage.length}/500
                </div>
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-2xl flex items-center justify-center transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg"
                title="Send message"
              >
                <FaPaperPlane className="text-sm" />
              </button>
            </div>
            
            {/* Character count and status */}
            <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
              <span>
                {isListening ? '🎙️ Listening...' : 'Press Enter to send, Shift+Enter for new line'}
              </span>
              <span className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${isTyping ? 'bg-yellow-400' : 'bg-green-400'}`}></div>
                {isTyping ? 'Thinking' : 'Ready'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Settings Panel */}
      {showSettings && !isHidden && (
        <div
          className="fixed w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-40 p-6 max-h-96 overflow-y-auto"
          style={{
            left: position.x > window.innerWidth / 2 ? `${Math.max(0, position.x - 320)}px` : `${Math.min(window.innerWidth - 320, position.x + 80)}px`,
            top: position.y > window.innerHeight / 2 ? `${Math.max(0, position.y - 200)}px` : `${Math.min(window.innerHeight - 400, position.y + 80)}px`
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">DigiSaathi Settings</h3>
            <button
              onClick={() => setShowSettings(false)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 p-1"
            >
              <FaTimes />
            </button>
          </div>

          <div className="space-y-6">
            {/* Position Controls */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Position Controls</h4>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={resetPosition}
                  className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 text-sm shadow-sm"
                >
                  <FaHome className="text-xs" />
                  Reset Position
                </button>
                <button
                  onClick={() => setPosition({ x: 24, y: 24 })}
                  className="px-4 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 text-sm shadow-sm"
                >
                  Top Left
                </button>
                <button
                  onClick={() => setPosition({ x: window.innerWidth - 88, y: 24 })}
                  className="px-4 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 text-sm shadow-sm"
                >
                  Top Right
                </button>
                <button
                  onClick={() => setPosition({ x: 24, y: window.innerHeight - 88 })}
                  className="px-4 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 text-sm shadow-sm"
                >
                  Bottom Left
                </button>
              </div>
            </div>

            {/* Current Status */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Current Status</h4>
              <div className="space-y-2">
                <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                  <div className="font-medium mb-1">Position:</div>
                  X: {Math.round(position.x)}px, Y: {Math.round(position.y)}px
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                  <div className="font-medium mb-1">Conversation Context:</div>
                  {conversationContext.length} messages tracked
                </div>
              </div>
            </div>

            {/* AI Features */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">AI Features</h4>
              <div className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  Enhanced pedagogical knowledge base
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  Contextual conversation memory
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  Intelligent response generation
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  Voice recognition & synthesis
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  Adaptive learning suggestions
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">How to Use</h4>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Drag anywhere on the bot to move it smoothly</li>
                <li>• Hover to see control options</li>
                <li>• Double-click to reset to default position</li>
                <li>• Use quick action buttons for common queries</li>
                <li>• Voice input available via microphone button</li>
                <li>• All preferences are automatically saved</li>
              </ul>
            </div>

            {/* Reset Options */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
              <button
                onClick={() => {
                  setConversationContext([]);
                  setMessages([{
                    id: Date.now(),
                    text: "Conversation context cleared! How can I help you today?",
                    sender: 'bot',
                    timestamp: new Date()
                  }]);
                  setShowSettings(false);
                }}
                className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm"
              >
                Clear Conversation History
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DigiSaathi;