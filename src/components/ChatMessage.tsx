import { useMemo, useState, useEffect } from "react";
import { User, Bot, Volume2, VolumeX } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  text: string;
  imageKeys?: string[] | null;
  minioBaseUrl: string;
  createdAt: Date;
}

export function ChatMessage({
  role,
  text,
  imageKeys,
  minioBaseUrl,
  createdAt,
}: ChatMessageProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  
  useEffect(() => {
    // Check if speech synthesis is supported
    if ('speechSynthesis' in window) {
      setSpeechSupported(true);
    }
    
    // Cleanup: stop speaking when component unmounts
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);
  
  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      // Remove markdown-style formatting for speech
      const cleanText = text
        .replace(/\*\*/g, '')
        .replace(/[🌿🔍🤔✅⚠️🚨📋📅🗓️💧☀️🛡️⚠️📆❓]/g, '')
        .trim();
      
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'es-ES';
      utterance.rate = 0.9;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      
      utterance.onerror = () => {
        setIsSpeaking(false);
      };
      
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const images = useMemo(() => {
    if (!imageKeys) return [];
    try {
      return typeof imageKeys === "string" ? JSON.parse(imageKeys) : imageKeys;
    } catch {
      return [];
    }
  }, [imageKeys]);
  
  const formattedTime = new Date(createdAt).toLocaleString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
  });
  
  // Format Planta AI text with basic markdown-style rendering
  const formattedText = useMemo(() => {
    if (role !== "assistant") return text;
    
    // Split by lines and process
    return text.split("\n").map((line, idx) => {
      // Bold headers (lines starting with **)
      if (line.startsWith("**") && line.endsWith("**")) {
        return (
          <div key={idx} className="font-bold text-lg mt-4 mb-2 text-green-700">
            {line.replace(/\*\*/g, "")}
          </div>
        );
      }
      
      // Emoji headers (lines starting with emoji)
      if (/^[🌿🔍🤔✅⚠️🚨📋📅🗓️💧☀️🛡️⚠️📆❓]/.test(line)) {
        return (
          <div key={idx} className="font-bold text-base mt-3 mb-1 text-gray-800">
            {line}
          </div>
        );
      }
      
      // Bullet points
      if (line.trim().startsWith("•") || line.trim().startsWith("-")) {
        return (
          <div key={idx} className="ml-4 text-gray-700">
            {line}
          </div>
        );
      }
      
      // Numbered lists
      if (/^\d+\./.test(line.trim())) {
        return (
          <div key={idx} className="ml-4 text-gray-700">
            {line}
          </div>
        );
      }
      
      // Empty lines
      if (line.trim() === "") {
        return <div key={idx} className="h-2" />;
      }
      
      // Regular text
      return (
        <div key={idx} className="text-gray-700">
          {line}
        </div>
      );
    });
  }, [role, text]);
  
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%]">
          <div className="flex items-start space-x-3">
            <div className="flex-1">
              {images.length > 0 && (
                <div className="mb-2 grid gap-2 grid-cols-2">
                  {images.map((key: string, idx: number) => (
                    <img
                      key={idx}
                      src={`${minioBaseUrl}/plant-images/${key}`}
                      alt={`Uploaded ${idx + 1}`}
                      className="rounded-lg w-full h-32 object-cover"
                    />
                  ))}
                </div>
              )}
              <div className="rounded-2xl rounded-tr-sm bg-green-600 px-4 py-3 text-white">
                <p className="whitespace-pre-wrap break-words">{text}</p>
              </div>
              <p className="mt-1 text-xs text-gray-500 text-right">{formattedTime}</p>
            </div>
            <div className="flex-shrink-0 rounded-full bg-green-600 p-2">
              <User className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%]">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 p-2">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-md border border-gray-200">
              <div className="space-y-1">{formattedText}</div>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <p className="text-xs text-gray-500">Planta AI • {formattedTime}</p>
              {speechSupported && (
                <button
                  onClick={handleToggleSpeech}
                  className={`ml-2 rounded-lg p-1.5 text-xs transition-colors ${
                    isSpeaking
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title={isSpeaking ? "Detener" : "Escuchar"}
                >
                  {isSpeaking ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
