/**
 * Enhanced AI Assistant Page
 * Integrates the new voice assistant with stock management
 * Uses global language settings and modern voice features
 */

import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { 
    FaMicrophone, 
    FaMicrophoneSlash, 
    FaPaperPlane, 
    FaRobot, 
    FaTrash, 
    FaVolumeUp, 
    FaStop,
    FaSpinner,
    FaLeaf,
    FaLightbulb,
    FaBox
} from 'react-icons/fa';
import useVoiceRecorder from '../../hooks/useVoiceRecorder';
import ttsService from '../../utils/ttsService';
import axiosInstance from '../../utils/axiosConfig';

const AiAssistantPage = () => {
    
    // State
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [speakingMessageId, setSpeakingMessageId] = useState(null); // Track which message is being spoken
    const [error, setError] = useState(null);
    
    const messagesEndRef = useRef(null);
    
    // Get current language from Redux (global language settings)
    const { currentLanguage } = useSelector((state) => state.language);
    
    // Map language codes to speech recognition codes
    const langToSpeechCode = {
        'en': 'en-IN',
        'hi': 'hi-IN',
        'bn': 'bn-IN',
        'te': 'te-IN',
        'mr': 'mr-IN',
        'ta': 'ta-IN',
        'gu': 'gu-IN',
        'kn': 'kn-IN',
        'ml': 'ml-IN',
        'pa': 'pa-IN',
        'or': 'or-IN',
        'as': 'as-IN',
        'ur': 'ur-PK'
    };
    
    const speechLanguage = langToSpeechCode[currentLanguage] || 'hi-IN';
    
    // Voice recorder hook
    const {
        isListening,
        transcript,
        interimTranscript,
        isSupported,
        error: voiceError,
        startListening,
        stopListening,
        resetTranscript
    } = useVoiceRecorder({
        language: speechLanguage,
        continuous: false, // Changed to false - stops after speech ends
        interimResults: true,
        onResult: (text, type) => {
            // Update text box with transcript as user speaks
            if (type === 'interim') {
                setInputText(text);
            } else if (type === 'final') {
                setInputText(text);
            }
        },
        onEnd: (text) => {
            // When recording ends, keep text in box (don't auto-send)
            if (text && text.trim()) {
                setInputText(text);
            }
        },
        onError: (err) => {
            setError(err);
        }
    });
    
    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    
    // Update input when transcript changes (real-time display)
    useEffect(() => {
        if (isListening) {
            // Show interim transcript while listening
            const displayText = transcript || interimTranscript;
            if (displayText) {
                setInputText(displayText);
            }
        }
    }, [transcript, interimTranscript, isListening]);
    
    // Sample queries based on language
    const sampleQueries = {
        hi: [
            { text: 'गेहूं के लिए कौन सा उर्वरक सबसे अच्छा है?', category: 'खेती सलाह' },
            { text: 'आम में कीट से कैसे बचें?', category: 'कीट नियंत्रण' },
            { text: 'टमाटर की फसल के लिए सबसे अच्छा मौसम कौन सा है?', category: 'खेती सलाह' },
            { text: 'मिट्टी की गुणवत्ता कैसे सुधारें?', category: 'मिट्टी प्रबंधन' }
        ],
        en: [
            { text: 'Which fertilizer is best for wheat?', category: 'Farming Advice' },
            { text: 'How to protect mango from pests?', category: 'Pest Control' },
            { text: 'What is the best season for tomato farming?', category: 'Farming Advice' },
            { text: 'How to improve soil quality?', category: 'Soil Management' }
        ]
    };
    
    const currentSamples = sampleQueries[currentLanguage] || sampleQueries['en'];
    
    // Handle voice recording toggle
    const handleVoiceToggle = () => {
        if (isListening) {
            stopListening();
        } else {
            // Stop speaking before recording
            if (isSpeaking) {
                ttsService.stop();
                setIsSpeaking(false);
            }
            resetTranscript();
            setInputText('');
            startListening();
        }
    };
    
    // Send message to backend
    const sendMessage = async (text) => {
        if (!text || !text.trim()) return;
        
        const userMessage = {
            id: Date.now(),
            type: 'user',
            text: text.trim(),
            timestamp: new Date()
        };
        
        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setError(null);
        setIsProcessing(true);
        
        // Stop listening if active
        if (isListening) {
            stopListening();
        }
        
        try {
            // Call backend API with language preference
            const response = await axiosInstance.post('/api/assistant', {
                text: text.trim(),
                language: currentLanguage === 'hi' ? 'hi' : 'en' // Send 'hi' or 'en', use 'en' for other languages
            });
            
            if (response.data.success) {
                const aiResponse = response.data.response;
                
                const aiMessage = {
                    id: Date.now() + 1,
                    type: 'assistant',
                    text: aiResponse,
                    timestamp: new Date()
                };
                
                setMessages(prev => [...prev, aiMessage]);
                
                // Speak the response with message ID
                speakResponse(aiResponse, aiMessage.id);
            } else {
                throw new Error(response.data.error || 'Failed to get response');
            }
            
        } catch (err) {
            console.error('Error sending message:', err);
            const errorMsg = err.response?.data?.error || err.message || 'Failed to send message';
            setError(errorMsg);
            
            const errorMessage = {
                id: Date.now() + 1,
                type: 'error',
                text: errorMsg,
                timestamp: new Date()
            };
            
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsProcessing(false);
        }
    };
    
    // Speak AI response with improved quality
    const speakResponse = async (text, messageId = null) => {
        try {
            setIsSpeaking(true);
            setSpeakingMessageId(messageId);
            // Use language-specific speaking with enhanced quality settings
            const isHindi = currentLanguage === 'hi';
            await ttsService.speakInLanguage(text, currentLanguage, {
                rate: isHindi ? 0.85 : 0.88,  // Slightly slower for better clarity
                pitch: isHindi ? 1.0 : 0.95,   // Lower pitch for English to sound less robotic
                volume: 1.0
            });
            setIsSpeaking(false);
            setSpeakingMessageId(null);
        } catch (err) {
            console.error('TTS error:', err);
            setIsSpeaking(false);
            setSpeakingMessageId(null);
        }
    };
    
    // Handle form submit
    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputText.trim() && !isProcessing) {
            sendMessage(inputText);
        }
    };
    
    // Stop speaking
    const handleStopSpeaking = () => {
        ttsService.stop();
        setIsSpeaking(false);
        setSpeakingMessageId(null);
    };
    
    // Replay AI message audio
    const handleReplayMessage = (msg) => {
        // Stop any current speech
        if (isSpeaking) {
            handleStopSpeaking();
        }
        // Speak the message
        speakResponse(msg.text, msg.id);
    };
    
    // Get welcome message based on language
    const getWelcomeMessage = () => {
        const messages = {
            hi: {
                title: 'नमस्ते किसान जी!',
                subtitle: 'मैं आपकी खेती में मदद करूंगा। आप मुझसे फसल, कीट नियंत्रण, मिट्टी प्रबंधन और अन्य खेती से संबंधित सवाल पूछ सकते हैं।'
            },
            en: {
                title: 'Hello Farmer!',
                subtitle: 'I can help you with farming questions about crops, pest control, soil management, and more.'
            },
            bn: {
                title: 'হ্যালো কৃষক!',
                subtitle: 'আমি ফসল, কীটপতঙ্গ নিয়ন্ত্রণ, মাটি ব্যবস্থাপনা এবং আরও অনেক কিছু নিয়ে আপনাকে সাহায্য করতে পারি।'
            }
        };
        return messages[currentLanguage] || messages['en'];
    };
    
    const welcome = getWelcomeMessage();
    const L = (en, hi, bn) => (currentLanguage === 'hi' ? hi : currentLanguage === 'bn' ? bn : en);

    const quickActions = [
        { icon: FaLeaf, label: L('Soil health', 'मिट्टी सुधार', 'মাটি উন্নতি'), text: L('How to improve soil quality?', 'मिट्टी की गुणवत्ता कैसे सुधारें?', 'মাটির গুণমান কিভাবে উন্নত করবেন?') },
        { icon: FaLightbulb, label: L('Pest control', 'कीट नियंत्रण', 'কীটপতঙ্গ নিয়ন্ত্রণ'), text: L('How to control pests in crops?', 'फसल में कीट नियंत्रण कैसे करें?', 'ফসলে কীটপতঙ্গ নিয়ন্ত্রণ কিভাবে করবেন?') },
        { icon: FaBox, label: L('Show stock', 'स्टॉक देखें', 'স্টক দেখুন'), text: L('Show stock', 'स्टॉक दिखाओ', 'স্টক দেখান') },
    ];

    return (
        <div className="flex h-[calc(100dvh-4rem-64px-env(safe-area-inset-bottom))] flex-col bg-gradient-to-b from-green-50/60 to-transparent dark:from-gray-900/40 md:h-[calc(100dvh-4rem)]">
            {/* Header */}
            <div className="border-b border-gray-200 bg-white/80 backdrop-blur dark:border-gray-800 dark:bg-gray-900/80">
                <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-green-400 to-green-600 text-white shadow-md">
                            <FaRobot />
                            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-400 dark:border-gray-900" />
                        </span>
                        <div className="min-w-0">
                            <h1 className="truncate font-semibold text-gray-900 dark:text-white">
                                {L('AI Farming Assistant', 'कृषि सहायक', 'কৃষি সহায়ক')}
                            </h1>
                            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                {isSupported ? L('Type or tap the mic to speak', 'टाइप करें या माइक दबाएं', 'টাইপ করুন বা মাইক চাপুন') : L('Voice not supported in this browser', 'इस ब्राउज़र में आवाज़ उपलब्ध नहीं', 'এই ব্রাউজারে ভয়েস নেই')}
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <span className="badge badge-green uppercase">{currentLanguage}</span>
                        {messages.length > 0 && (
                            <button
                                onClick={() => setMessages([])}
                                className="btn-icon text-gray-500 hover:bg-gray-100 hover:text-red-600 dark:hover:bg-gray-800"
                                aria-label={L('Clear chat', 'साफ करें', 'পরিষ্কার করুন')}
                                title={L('Clear chat', 'साफ करें', 'পরিষ্কার করুন')}
                            >
                                <FaTrash />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
                <div className="mx-auto max-w-4xl space-y-4">
                    {messages.length === 0 && (
                        <div className="py-6 text-center sm:py-10">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-green-400 to-green-600 text-3xl text-white shadow-lift animate-float">
                                <FaRobot />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 animate-fade-up dark:text-white sm:text-2xl">{welcome.title}</h2>
                            <p className="mx-auto mt-2 max-w-xl text-sm text-gray-600 animate-fade-up dark:text-gray-400 sm:text-base" style={{ animationDelay: '60ms' }}>
                                {welcome.subtitle}
                            </p>
                            <div className="mx-auto mt-6 grid max-w-3xl gap-2 text-left sm:grid-cols-2 sm:gap-3">
                                {currentSamples.map((query, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => sendMessage(query.text)}
                                        className="card card-hover group flex items-start gap-3 p-3 text-left animate-fade-up sm:p-4"
                                        style={{ animationDelay: `${100 + idx * 50}ms` }}
                                    >
                                        <FaLightbulb className="mt-1 shrink-0 text-harvest-400 transition-transform group-hover:scale-110" />
                                        <span>
                                            <span className="block text-xs font-medium text-green-600 dark:text-green-400">{query.category}</span>
                                            <span className="block text-sm text-gray-700 dark:text-gray-300">{query.text}</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((msg) => {
                        const mine = msg.type === 'user';
                        const isErr = msg.type === 'error';
                        const playing = isSpeaking && speakingMessageId === msg.id;
                        return (
                            <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'} animate-fade-up`}>
                                <div className={`flex max-w-[92%] items-end gap-2 sm:max-w-[80%] ${mine ? 'flex-row-reverse' : ''}`}>
                                    {!mine && (
                                        <span className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs text-white xs:flex ${isErr ? 'bg-red-500' : 'bg-green-600'}`}>
                                            {isErr ? '!' : <FaRobot />}
                                        </span>
                                    )}
                                    <div
                                        className={`rounded-2xl px-4 py-3 shadow-sm ${
                                            mine
                                                ? 'rounded-br-md bg-green-600 text-white'
                                                : isErr
                                                ? 'rounded-bl-md border border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                                                : 'rounded-bl-md border border-gray-100 bg-white text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100'
                                        }`}
                                    >
                                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed sm:text-[15px]">{msg.text}</p>
                                        <div className="mt-1.5 flex items-center justify-between gap-3">
                                            <span className={`text-[11px] ${mine ? 'text-green-100' : 'text-gray-400'}`}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {msg.type === 'assistant' && (
                                                <button
                                                    onClick={() => handleReplayMessage(msg)}
                                                    disabled={playing}
                                                    className={`flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-xs font-medium transition-colors ${
                                                        playing
                                                            ? 'bg-green-600 text-white'
                                                            : 'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-950/50 dark:text-green-300'
                                                    }`}
                                                >
                                                    <FaVolumeUp className={playing ? 'animate-pulse' : ''} />
                                                    {playing ? L('Playing', 'सुन रहे हैं', 'শুনছেন') : L('Listen', 'सुनें', 'শুনুন')}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {isProcessing && (
                        <div className="flex justify-start animate-fade-in">
                            <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-gray-100 bg-white px-4 py-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                                {[0, 150, 300].map((d) => (
                                    <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-green-500" style={{ animationDelay: `${d}ms` }} />
                                ))}
                                <span className="ml-1 text-sm text-gray-500 dark:text-gray-400">{L('Thinking…', 'सोच रहा हूं…', 'চিন্তা করছি…')}</span>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {(error || voiceError) && (
                <div className="flex items-center justify-between gap-3 border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 animate-slide-up dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                    <span>⚠️ {error || voiceError}</span>
                    <button onClick={() => setError(null)} className="btn-icon h-9 w-9" aria-label="Dismiss">
                        ✕
                    </button>
                </div>
            )}

            {isSpeaking && (
                <div className="border-t border-green-200 bg-green-50 px-4 py-2 animate-slide-up dark:border-green-900/60 dark:bg-green-950/50">
                    <div className="mx-auto flex max-w-4xl items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-medium text-green-800 dark:text-green-300">
                            <FaVolumeUp className="animate-pulse" /> {L('Speaking…', 'बोल रहा हूं…', 'বলছি…')}
                        </span>
                        <button onClick={handleStopSpeaking} className="btn btn-danger btn-sm">
                            <FaStop /> {L('Stop', 'रोकें', 'থামান')}
                        </button>
                    </div>
                </div>
            )}

            {/* Composer */}
            <div className="border-t border-gray-200 bg-white px-3 pb-3 pt-2 dark:border-gray-800 dark:bg-gray-900 sm:px-4">
                <div className="mx-auto max-w-4xl">
                    <div className="no-scrollbar -mx-3 mb-2 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:px-0">
                        {quickActions.map(({ icon: Icon, label, text }) => (
                            <button key={label} onClick={() => sendMessage(text)} disabled={isProcessing} className="chip min-h-[36px] text-xs">
                                <Icon className="text-green-600 dark:text-green-400" /> {label}
                            </button>
                        ))}
                    </div>
                    <form onSubmit={handleSubmit} className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleVoiceToggle}
                            disabled={!isSupported || isProcessing}
                            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-md transition-all active:scale-95 disabled:opacity-50 ${
                                isListening ? 'bg-red-500' : 'bg-green-600 hover:bg-green-700'
                            }`}
                            aria-label={isListening ? 'Stop listening' : 'Speak'}
                            aria-pressed={isListening}
                        >
                            {isListening && <span className="absolute inset-0 animate-ping rounded-full bg-red-400/60" />}
                            {isListening ? <FaMicrophoneSlash className="relative" /> : <FaMicrophone />}
                        </button>
                        <div className="relative min-w-0 flex-1">
                            <input
                                type="text"
                                value={isListening ? (inputText || interimTranscript) : inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder={isListening ? L('Listening…', 'सुन रहा हूं…', 'শুনছি…') : L('Ask a question or give a command…', 'अपना सवाल पूछें या कमांड दें…', 'আপনার প্রশ্ন জিজ্ঞাসা করুন…')}
                                disabled={isProcessing}
                                className="input rounded-full pr-4"
                                aria-label="Message"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={!inputText.trim() || isProcessing}
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md transition-all hover:shadow-lift active:scale-95 disabled:opacity-40"
                            aria-label="Send"
                        >
                            {isProcessing ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AiAssistantPage;
