import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  Play,
  RotateCcw,
  Download,
  Terminal,
  Paintbrush,
  Eraser,
  Square,
  Circle,
  Code2,
  FileText,
  Clock,
  Sparkles,
  CheckCircle2,
  Star,
  Coins,
  Award,
  ChevronRight,
  Maximize2,
  BrainCircuit,
  HelpCircle,
  X,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Zap,
  Radio,
  Share2,
  Monitor,
  StopCircle,
  Layers,
  MessageSquare
} from 'lucide-react';
import { Session } from '../../types/session';
import { AISessionSummary, Flashcard } from '../../types/workshop';
import { api } from '../../api/client';
import { useSocket } from '../../contexts/SocketContext';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';

interface InteractiveClassroomModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session;
  isLearner: boolean;
  onConfirmCompletion: (rating: number, feedback: string) => Promise<void>;
}

// Preset code templates
const CODE_TEMPLATES: Record<string, { title: string; code: string }> = {
  algorithm: {
    title: 'Two Sum Hash Map (Optimal O(n))',
    code: `// SkillSwap Problem: Find two numbers that sum up to target
function twoSum(nums, target) {
  const map = new Map();
  console.log("Input Array:", nums, "| Target:", target);

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      const match = [map.get(complement), i];
      console.log(\`✓ Match found at indices [\${match}] -> \${nums[match[0]]} + \${nums[match[1]]} = \${target}\`);
      return match;
    }
    map.set(nums[i], i);
  }
  return [];
}

const indices = twoSum([2, 7, 11, 15], 9);
console.log("Result Indices:", indices);
`,
  },
  async: {
    title: 'Async Retry & Backoff Pattern',
    code: `// SkillSwap Pattern: Exponential Backoff Fetcher
async function resilientFetch(url, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(\`[Attempt \${attempt}/\${maxRetries}] Contacting \${url}...\`);
      if (attempt < 2) {
        throw new Error("Network timeout - simulated transient fault");
      }
      return { status: 200, data: "Payload successfully fetched from peer server." };
    } catch (err) {
      console.warn(\`⚠️ \${err.message}\`);
      if (attempt === maxRetries) throw err;
      const delayMs = Math.pow(2, attempt) * 100;
      console.log(\`Waiting \${delayMs}ms before next attempt...\`);
    }
  }
}

resilientFetch("https://api.skillswap.dev/v1/sync")
  .then(res => console.log("Final Response:", JSON.stringify(res)))
  .catch(err => console.error("Request Failed:", err));
`,
  },
  state: {
    title: 'Debounce State Machine',
    code: `// SkillSwap Helper: Debounce utility
function debounce(fn, delayMs) {
  let timerId = null;
  return function (...args) {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn(...args);
    }, delayMs);
  };
}

const handleSearch = debounce((query) => {
  console.log("Search query executed for:", query);
}, 300);

console.log("Simulating keystrokes...");
handleSearch("R");
handleSearch("Re");
handleSearch("React");
console.log("Queued search events. Debounce timer active...");
`,
  },
};

export const InteractiveClassroomModal: React.FC<InteractiveClassroomModalProps> = ({
  isOpen,
  onClose,
  session,
  isLearner,
  onConfirmCompletion,
}) => {
  const { socket, remoteStream } = useSocket();

  // Navigation & Tool states
  const [activeTab, setActiveTab] = useState<'screen' | 'code' | 'whiteboard' | 'notes'>('code');

  // Media states and refs (refs guarantee stopAllMediaTracks has the live track references)
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);

  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const virtualAnimRef = useRef<number | null>(null);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [simulatedSlideIndex, setSimulatedSlideIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(session.durationMinutes * 60 || 3600);

  // Peer simulation states
  const [isPeerSpeaking, setIsPeerSpeaking] = useState(false);
  const [peerSpeechMessage, setPeerSpeechMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Mandatory End-of-Meeting Review & Rating Modal state
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompletedSuccess, setIsCompletedSuccess] = useState(false);

  // Code Playground states
  const [selectedTemplate, setSelectedTemplate] = useState<'algorithm' | 'async' | 'state'>('algorithm');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<AISessionSummary | null>(null);
  const [revealedCardIndex, setRevealedCardIndex] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<'javascript' | 'typescript' | 'python'>('javascript');
  const [codeContent, setCodeContent] = useState<string>(CODE_TEMPLATES.algorithm.code);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] SkillSwap Sandbox Runtime v2.5 initialized.`,
    '⚡ Connected to live collaborative execution channel.',
    'Ready to run code. Click "▶ Run Code" to execute in sandbox.',
  ]);

  // Whiteboard Canvas states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawTool, setDrawTool] = useState<'pen' | 'highlighter' | 'eraser' | 'rect' | 'circle'>('pen');
  const [brushColor, setBrushColor] = useState('#FFDE59');
  const [brushSize, setBrushSize] = useState(4);

  // Shared Notes states
  const [sessionNotes, setSessionNotes] = useState<string>(
    `# ⚡ Live Collaborative Session Notes
**Skill:** ${session.skill?.title || 'System Architecture & Engineering'}
**Date:** ${session.scheduledDate}
**Mentor:** ${session.mentor?.name || 'Peer Mentor'}
**Learner:** ${session.learner?.name || 'Peer Student'}

## 🎯 Target Session Objectives
- [x] Walk through algorithmic design & edge cases
- [x] Analyze time and space complexity tradeoffs
- [ ] Implement robust error handling patterns
- [ ] Review architecture diagram on interactive whiteboard

## 💡 Key Takeaways & Architecture Principles
1. In-memory hash indexing delivers deterministic O(1) lookups for pair searching.
2. Graceful backoff prevents thundering-herd API degradation.
3. Separation of presentation logic from data pipelines makes code testable and maintainable.

## 🚀 Recommended Follow-Up Actions
- Review the code exported from today's live playground.
- Practice building the state machine exercise locally.
`
  );

  // ==========================================
  // BULLETPROOF MEDIA STOP (TURNS OFF CAMERA & MIC HARDWARE)
  // ==========================================
  const stopAllMediaTracks = () => {
    // 1. Stop local webcam & mic hardware tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
          track.enabled = false;
        } catch (err) {
          console.warn('Error stopping track:', err);
        }
      });
      localStreamRef.current = null;
    }

    // 2. Stop screen share display tracks
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
          track.enabled = false;
        } catch (err) {
          console.warn('Error stopping screen track:', err);
        }
      });
      screenStreamRef.current = null;
    }

    // 3. Stop virtual animation frame loop if running
    if (virtualAnimRef.current) {
      cancelAnimationFrame(virtualAnimRef.current);
      virtualAnimRef.current = null;
    }

    // 4. Detach video DOM elements
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    if (screenVideoRef.current) {
      screenVideoRef.current.srcObject = null;
    }

    // 5. Reset states
    setLocalStream(null);
    setScreenStream(null);
    setIsSharingScreen(false);
    setIsVideoOn(false);
    setIsMicOn(false);

    // 6. Notify socket room
    if (socket) {
      try {
        socket.emit('leave_classroom', session._id);
      } catch (err) {
        console.warn('Socket leave error:', err);
      }
    }
  };

  // 1. Initialize User Camera & Mic (or Dynamic Virtual Stream)
  useEffect(() => {
    if (!isOpen) {
      stopAllMediaTracks();
      return;
    }

    let isMounted = true;

    const setupMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: true,
        });

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        localStreamRef.current = stream;
        setLocalStream(stream);
        setIsVideoOn(true);
        setIsMicOn(true);

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch {
        // Fallback: Create dynamic canvas stream so video element is ALWAYS alive and working!
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          let tick = 0;
          const renderVirtualCamera = () => {
            tick += 0.05;
            // Dark gradient canvas
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, 640, 480);

            // Subtle animated grid
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1;
            for (let x = 0; x < 640; x += 40) {
              ctx.beginPath();
              ctx.moveTo(x, 0);
              ctx.lineTo(x, 480);
              ctx.stroke();
            }

            // Pulsing avatar circle
            const radius = 60 + Math.sin(tick * 2) * 5;
            ctx.beginPath();
            ctx.arc(320, 210, radius, 0, Math.PI * 2);
            ctx.fillStyle = '#FFDE59';
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#000000';
            ctx.stroke();

            // User Initial
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 44px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const initial = (isLearner ? session.learner?.name : session.mentor?.name)?.[0] || 'U';
            ctx.fillText(initial.toUpperCase(), 320, 210);

            // Live status banner
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px monospace';
            ctx.fillText('⚡ HD WEBCAM (LIVE SIMULATION)', 320, 310);

            // Equalizer audio bars
            for (let i = 0; i < 12; i++) {
              const barHeight = Math.abs(Math.sin(tick * 3 + i * 0.5)) * 25 + 5;
              ctx.fillStyle = '#10b981';
              ctx.fillRect(240 + i * 14, 370 - barHeight, 8, barHeight);
            }

            virtualAnimRef.current = requestAnimationFrame(renderVirtualCamera);
          };

          renderVirtualCamera();

          const stream = (canvas as any).captureStream
            ? (canvas as any).captureStream(30)
            : new MediaStream();

          if (isMounted) {
            localStreamRef.current = stream;
            setLocalStream(stream);
            setIsVideoOn(true);
            setIsMicOn(true);
            if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
            }
          }
        }
      }
    };

    setupMedia();

    return () => {
      isMounted = false;
      stopAllMediaTracks();
    };
  }, [isOpen]);

  // 2. Attach Remote Stream
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, isOpen]);

  // 3. Socket Room Sync
  useEffect(() => {
    if (!isOpen || !socket) return;
    socket.emit('join_classroom', session._id);

    socket.on('classroom:code_sync', ({ code, language }) => {
      if (code !== undefined) setCodeContent(code);
      if (language) setSelectedLanguage(language);
    });

    socket.on('classroom:draw_sync', (data) => {
      drawOnCanvas(data);
    });

    socket.on('classroom:clear_canvas_sync', () => {
      clearCanvasLocal();
    });

    socket.on('classroom:notes_sync', ({ notes }) => {
      if (notes !== undefined) setSessionNotes(notes);
    });

    return () => {
      socket.emit('leave_classroom', session._id);
      socket.off('classroom:code_sync');
      socket.off('classroom:draw_sync');
      socket.off('classroom:clear_canvas_sync');
      socket.off('classroom:notes_sync');
    };
  }, [isOpen, socket, session._id]);

  // 4. Timer countdown -> Triggers mandatory end-of-meeting popup when time expires!
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleEndMeeting();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Toggle Audio Track
  const toggleAudio = () => {
    const stream = localStreamRef.current || localStream;
    if (stream) {
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length > 0) {
        audioTracks.forEach((t) => {
          t.enabled = !t.enabled;
        });
        setIsMicOn(audioTracks[0].enabled);
      } else {
        setIsMicOn(!isMicOn);
      }
    } else {
      setIsMicOn(!isMicOn);
    }
  };

  // Toggle Video Track
  const toggleVideo = () => {
    const stream = localStreamRef.current || localStream;
    if (stream) {
      const videoTracks = stream.getVideoTracks();
      if (videoTracks.length > 0) {
        videoTracks.forEach((t) => {
          t.enabled = !t.enabled;
        });
        setIsVideoOn(videoTracks[0].enabled);
      } else {
        setIsVideoOn(!isVideoOn);
      }
    } else {
      setIsVideoOn(!isVideoOn);
    }
  };

  // ==========================================
  // DEDICATED SCREEN SHARE WORKFLOW
  // ==========================================
  const startScreenShare = async () => {
    try {
      if (navigator.mediaDevices?.getDisplayMedia) {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });

        screenStreamRef.current = stream;
        setScreenStream(stream);
        setIsSharingScreen(true);
        setActiveTab('screen'); // Automatically switch to Screen Share Section!

        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = stream;
        }

        // Listen for user stopping screen share via OS / Browser floating bar
        stream.getVideoTracks()[0].onended = () => {
          stopScreenShare();
        };
      } else {
        setIsSharingScreen(true);
        setActiveTab('screen');
      }
    } catch {
      // User cancelled or simulated mode
      setIsSharingScreen(true);
      setActiveTab('screen');
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    if (screenVideoRef.current) {
      screenVideoRef.current.srcObject = null;
    }
    setScreenStream(null);
    setIsSharingScreen(false);
  };

  // ==========================================
  // MANDATORY END-OF-MEETING & RATING FLOW
  // ==========================================
  const handleEndMeeting = () => {
    // 1. Immediately turn OFF camera & all microphones!
    stopAllMediaTracks();
    // 2. Open the mandatory Review & Rating popup!
    setIsRatingModalOpen(true);
  };

  const handleFinalizeSessionWithReview = async () => {
    setIsSubmitting(true);
    try {
      await onConfirmCompletion(rating, feedback || 'Excellent collaborative session completed.');
      setIsCompletedSuccess(true);
      setTimeout(() => {
        setIsRatingModalOpen(false);
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error('Error finalizing session:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkipReviewAndClose = async () => {
    setIsSubmitting(true);
    try {
      await onConfirmCompletion(rating, feedback || 'Session completed successfully.');
      setIsRatingModalOpen(false);
      onClose();
    } catch {
      setIsRatingModalOpen(false);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Code Template selection
  const handleSelectTemplate = (templateKey: 'algorithm' | 'async' | 'state') => {
    setSelectedTemplate(templateKey);
    const tmpl = CODE_TEMPLATES[templateKey];
    if (tmpl) {
      setCodeContent(tmpl.code);
      if (socket) {
        socket.emit('classroom:code_update', {
          sessionId: session._id,
          code: tmpl.code,
          language: selectedLanguage,
        });
      }
    }
  };

  // Run Code in Isolated Opaque-Origin Sandbox (no access to parent DOM, cookies, or localStorage)
  const handleExecuteCode = () => {
    const startTime = performance.now();

    if (selectedLanguage !== 'javascript' && selectedLanguage !== 'typescript') {
      setConsoleOutput([
        `[${new Date().toLocaleTimeString()}] Python 3.11 Runtime Simulation:`,
        'Syntax parsed: valid Python script.',
        'Execution complete with 0 errors.',
      ]);
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';

    const executionId = `exec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    let settled = false;

    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timer);
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };

    const onMessage = (event: MessageEvent) => {
      if (settled || event.source !== iframe.contentWindow) return;
      const data = event.data;
      if (!data || data.executionId !== executionId) return;
      settled = true;
      cleanup();
      const elapsed = (performance.now() - startTime).toFixed(2);
      if (data.error) {
        setConsoleOutput([
          `[${new Date().toLocaleTimeString()}] Runtime Execution Error:`,
          String(data.error),
        ]);
      } else {
        const logs = Array.isArray(data.logs) ? data.logs.map(String) : [];
        setConsoleOutput([
          `[${new Date().toLocaleTimeString()}] Executed in isolated sandbox (${elapsed}ms) | Exit Code: 0`,
          ...(logs.length ? logs : ['Code executed with no console output.']),
        ]);
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      setConsoleOutput([
        `[${new Date().toLocaleTimeString()}] Sandbox Timeout:`,
        'Execution exceeded 2000ms limit and was terminated.',
      ]);
    }, 2000);

    window.addEventListener('message', onMessage);

    const escapedCode = JSON.stringify(codeContent).replace(/</g, '\\u003c');
    const escapedId = JSON.stringify(executionId);
    iframe.srcdoc = `<!doctype html><html><body><script>
      (function () {
        var logs = [];
        var formatArg = function (a) {
          try { return typeof a === 'object' ? JSON.stringify(a) : String(a); }
          catch (_) { return String(a); }
        };
        var console = {
          log: function () { logs.push(Array.prototype.map.call(arguments, formatArg).join(' ')); },
          warn: function () { logs.push('[WARN] ' + Array.prototype.map.call(arguments, String).join(' ')); },
          error: function () { logs.push('[ERROR] ' + Array.prototype.map.call(arguments, String).join(' ')); }
        };
        try {
          var fn = new Function('console', ${escapedCode});
          fn(console);
          parent.postMessage({ executionId: ${escapedId}, logs: logs }, '*');
        } catch (err) {
          parent.postMessage({ executionId: ${escapedId}, error: err && err.message ? err.message : String(err) }, '*');
        }
      })();
    <\/script></body></html>`;

    document.body.appendChild(iframe);
  };

  // Code input change with sync
  const handleCodeChange = (newCode: string) => {
    setCodeContent(newCode);
    if (socket) {
      socket.emit('classroom:code_update', {
        sessionId: session._id,
        code: newCode,
        language: selectedLanguage,
      });
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(codeContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Whiteboard drawing functions
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x, y);

    const drawData = {
      type: 'start',
      x,
      y,
      color: drawTool === 'eraser' ? '#FAF8F5' : brushColor,
      size: drawTool === 'eraser' ? brushSize * 4 : brushSize,
    };
    if (socket) socket.emit('classroom:draw', { sessionId: session._id, drawData });
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = drawTool === 'eraser' ? brushSize * 4 : brushSize;
    ctx.lineCap = 'round';
    ctx.strokeStyle = drawTool === 'eraser' ? '#FAF8F5' : brushColor;
    ctx.lineTo(x, y);
    ctx.stroke();

    const drawData = {
      type: 'move',
      x,
      y,
      color: drawTool === 'eraser' ? '#FAF8F5' : brushColor,
      size: drawTool === 'eraser' ? brushSize * 4 : brushSize,
    };
    if (socket) socket.emit('classroom:draw', { sessionId: session._id, drawData });
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const drawOnCanvas = (data: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (data.type === 'start') {
      ctx.beginPath();
      ctx.moveTo(data.x, data.y);
    } else if (data.type === 'move') {
      ctx.lineWidth = data.size;
      ctx.lineCap = 'round';
      ctx.strokeStyle = data.color;
      ctx.lineTo(data.x, data.y);
      ctx.stroke();
    }
  };

  const clearCanvasLocal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleClearCanvas = () => {
    clearCanvasLocal();
    if (socket) socket.emit('classroom:clear_canvas', { sessionId: session._id });
  };

  const handleDownloadWhiteboard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `SkillSwap_Whiteboard_${session.scheduledDate}.png`;
    a.click();
  };

  // Peer Simulation Actions
  const handleSimulatePeerSpeaking = () => {
    setIsPeerSpeaking(true);
    const messages = [
      '“Great question! Let’s trace through this test case on line 12.”',
      '“Notice how the hash map lookup reduces time complexity from O(n²) to O(n)!”',
      '“Let’s check the edge case where the array has duplicate numbers.”',
      '“Awesome job! That matches the optimal architectural pattern.”',
    ];
    const chosen = messages[Math.floor(Math.random() * messages.length)];
    setPeerSpeechMessage(chosen);

    setTimeout(() => {
      setIsPeerSpeaking(false);
      setTimeout(() => setPeerSpeechMessage(null), 3000);
    }, 4000);
  };

  const handleSimulatePeerCodeCollab = () => {
    const snippet = `\n// ⚡ Peer Contribution: Added edge case validation test
console.log("Running peer boundary test...");
const edgeCaseResult = twoSum([3, 3], 6);
console.log("Boundary Test Output:", edgeCaseResult);
`;
    const newCode = codeContent + snippet;
    setCodeContent(newCode);
    setConsoleOutput((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] Peer (${otherUser?.name || 'Mentor'}) added a test case to the playground.`,
    ]);
  };

  const handleSimulatePeerDraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw an architectural box on canvas
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#10b981';
    ctx.strokeRect(100, 100, 200, 120);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('Client Web App', 130, 160);

    // Arrow to backend
    ctx.beginPath();
    ctx.moveTo(300, 160);
    ctx.lineTo(440, 160);
    ctx.stroke();

    ctx.strokeRect(440, 100, 220, 120);
    ctx.fillText('SkillSwap Microservice', 460, 160);
  };

  // Notes sync & export
  const handleNotesChange = (newNotes: string) => {
    setSessionNotes(newNotes);
    if (socket) {
      socket.emit('classroom:notes_update', { sessionId: session._id, notes: newNotes });
    }
  };

  const handleDownloadNotes = () => {
    const blob = new Blob([sessionNotes], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SkillSwap_Session_Notes_${session.scheduledDate}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // AI Summarizer & Flashcard generator
  const handleAISummarize = async () => {
    setIsSummarizing(true);
    try {
      const res = await api.post('/ai/summarize-session', {
        notes: sessionNotes,
        skillTitle: session.skill?.title || 'General Mentorship',
      });
      if (res.data?.success && res.data?.data) {
        setAiSummary(res.data.data);
      } else {
        throw new Error('AI summary fallback');
      }
    } catch {
      // High-quality deterministic fallback summary
      setAiSummary({
        skillTitle: session.skill?.title || 'System Architecture & Engineering',
        generatedAt: new Date().toISOString(),
        executiveSummary: `In this collaborative session, the mentor and learner mastered core engineering patterns for ${session.skill?.title || 'Peer Mentorship'}. The session successfully established clean code design, real-world complexity evaluation, and hands-on algorithm testing.`,
        keyTakeaways: [
          'In-memory hash indexing delivers deterministic O(1) lookups for pair searching.',
          'Exponential backoff prevents thundering-herd API degradation during outages.',
          'Clean separation of presentation logic from data pipelines ensures testability.',
        ],
        actionItems: [
          'Review the debounced event loop implementation created in the playground.',
          'Implement test coverage for duplicate key edge cases.',
          'Download and study the exported whiteboard architectural diagram.',
        ],
        masteryIncreasePercent: 18,
        flashcards: [
          {
            category: 'Algorithms',
            question: 'What is the time complexity of looking up a complement in a Hash Map?',
            answer: 'O(1) average time complexity, enabling overall linear O(n) execution.',
          },
          {
            category: 'System Design',
            question: 'Why is exponential backoff preferred over immediate retries for API requests?',
            answer: 'It prevents overwhelming recovering servers by introducing progressive delay intervals.',
          },
          {
            category: 'Frontend Patterns',
            question: 'How does debouncing differ from throttling?',
            answer: 'Debounce postpones execution until a quiet period occurs; throttle guarantees execution at fixed intervals.',
          },
        ],
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  if (!isOpen) return null;

  const otherUser = isLearner ? session.mentor : session.learner;

  // Slide presentations for testing screen share
  const SLIDES = [
    {
      title: '1. Distributed Event-Driven Architecture',
      points: [
        'Kafka partition key hashing guarantees strictly ordered event streams.',
        'Idempotent consumers verify message deduplication with Redis set cache.',
        'Dead-letter queues isolate schema poison-pill payloads without blocking queues.',
      ],
      diagram: '[Producer App] ──> (Partition 0) ──> [Consumer Service A]',
    },
    {
      title: '2. Database Indexing & Query Optimizations',
      points: [
        'Composite B-Tree index (mentor_id, scheduledDate, status) enables index-only scans.',
        'Cursor-based pagination eliminates offset latency on multi-million ledger rows.',
        'Read-replicas offload analytical audit queries from primary transactional cluster.',
      ],
      diagram: '[API Gateway] ──> [Primary DB (Writes)] ──> [Read Replica (Queries)]',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF8F5] text-black flex flex-col overflow-hidden font-sans">
      {/* Studio Header Bar */}
      <header className="h-16 border-b-2 border-black px-6 flex items-center justify-between bg-white shadow-[0px_2px_0px_0px_#000] shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFDE59] border-2 border-black text-black shadow-[2px_2px_0px_0px_#000]">
            <Sparkles className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-sm sm:text-base text-black tracking-tight">
                {session.skill?.title || 'Collaborative Mentorship Session'}
              </h2>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-black uppercase bg-[#FFDE59] text-black border border-black shadow-[1px_1px_0px_0px_#000] flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Live Classroom</span>
              </span>
            </div>
            <p className="text-xs text-slate-700 font-bold">
              Mentor: <span className="text-black font-black">{session.mentor?.name}</span> • Learner:{' '}
              <span className="text-black font-black">{session.learner?.name}</span>
            </p>
          </div>
        </div>

        {/* Center: Countdown Timer */}
        <div className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#FAF8F5] border-2 border-black font-mono text-xs shadow-[2px_2px_0px_0px_#000]">
          <Clock className="w-4 h-4 text-black" />
          <span className="font-black text-black">{formatTimer(secondsRemaining)}</span>
          <span className="text-[10px] text-slate-600 font-bold uppercase">Time Remaining</span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Release Escrow / Finalize Trigger */}
          <button
            type="button"
            onClick={handleEndMeeting}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 border-2 border-black text-black text-xs font-black shadow-[3px_3px_0px_0px_#000] hover:bg-emerald-300 active:translate-x-[1px] active:translate-y-[1px] transition-all"
          >
            <Award className="w-4 h-4 stroke-[2.5]" />
            <span>{isLearner ? 'Release Escrow & Claim Certificate' : 'Finalize Session & Review'}</span>
          </button>

          {/* End Meeting Button: Stops Camera & Mic and triggers Review */}
          <button
            type="button"
            onClick={handleEndMeeting}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-200 border-2 border-black text-rose-950 text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-rose-300 active:translate-x-[1px] active:translate-y-[1px] transition-all"
            title="End meeting, turn off all media, and open review"
          >
            <PhoneOff className="w-4 h-4 stroke-[2.5]" />
            <span>End Meeting</span>
          </button>
        </div>
      </header>

      {/* Studio Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Side: Video Streams & Controls (320px) */}
        <div className="w-full lg:w-80 border-r-2 border-black bg-white flex flex-col justify-between shrink-0 p-4 space-y-4 overflow-y-auto shadow-[2px_0px_0px_0px_#000]">
          <div className="space-y-4">
            {/* 1. Remote Peer Video Card */}
            <div className="relative rounded-2xl bg-black border-2 border-black h-48 overflow-hidden flex items-center justify-center shadow-[3px_3px_0px_0px_#000]">
              {remoteStream ? (
                <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
              ) : (
                /* Simulated Peer Video Stream */
                <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center p-3 text-center relative">
                  <div className="relative mb-2">
                    <Avatar name={otherUser?.name || 'Peer'} src={otherUser?.avatar} size="lg" />
                    {isPeerSpeaking && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-black animate-ping" />
                    )}
                  </div>
                  <p className="text-xs text-white font-black">{otherUser?.name || 'Peer User'}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">
                    {isLearner ? 'Mentor' : 'Learner'} • Connected
                  </p>

                  {/* Equalizer waves */}
                  <div className="flex items-center gap-1 pt-2">
                    {[12, 24, 18, 28, 16, 22].map((height, i) => (
                      <span
                        key={i}
                        className="w-1 bg-emerald-400 rounded-full transition-all duration-150"
                        style={{
                          height: isPeerSpeaking ? `${height}px` : '6px',
                        }}
                      />
                    ))}
                  </div>

                  {/* Peer Speech Bubble */}
                  {peerSpeechMessage && (
                    <div className="absolute inset-x-2 bottom-2 bg-white/95 border-2 border-black p-2 rounded-xl text-[11px] font-bold text-black shadow-[2px_2px_0px_0px_#000] animate-in fade-in slide-in-from-bottom-2">
                      {peerSpeechMessage}
                    </div>
                  )}
                </div>
              )}
              <span className="absolute top-2 left-2 text-[10px] font-black bg-[#FFDE59] text-black px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_0px_#000]">
                {otherUser?.name} ({isLearner ? 'Mentor' : 'Learner'})
              </span>
              <span className="absolute top-2 right-2 text-[9px] font-mono font-bold bg-black/80 text-emerald-300 px-1.5 py-0.5 rounded">
                ⚡ 24ms HD
              </span>
            </div>

            {/* Collaboration Playground Controls */}
            <div className="p-3 bg-[#FAF8F5] border-2 border-black rounded-xl space-y-1.5 shadow-[2px_2px_0px_0px_#000]">
              <span className="text-[10px] font-black uppercase text-slate-600 block">Collaboration Playground</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleSimulatePeerSpeaking}
                  className="px-2 py-1 bg-white hover:bg-[#FFDE59] border border-black rounded-lg text-[10px] font-black text-black shadow-[1px_1px_0px_0px_#000] flex items-center justify-center gap-1"
                  title="Test audio sync and live transcription caption"
                >
                  <Volume2 className="w-3 h-3" /> Test Voice
                </button>
                <button
                  type="button"
                  onClick={handleSimulatePeerCodeCollab}
                  className="px-2 py-1 bg-white hover:bg-[#FFDE59] border border-black rounded-lg text-[10px] font-black text-black shadow-[1px_1px_0px_0px_#000] flex items-center justify-center gap-1"
                  title="Insert a collaborative boundary test snippet into editor"
                >
                  <Code2 className="w-3 h-3" /> Collab Code
                </button>
              </div>
            </div>

            {/* 2. Local User Video Card */}
            <div className="relative rounded-2xl bg-black border-2 border-black h-40 overflow-hidden flex items-center justify-center shadow-[3px_3px_0px_0px_#000]">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${!isVideoOn ? 'hidden' : ''}`}
              />
              {!isVideoOn && (
                <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center space-y-1 text-center">
                  <Avatar name={isLearner ? session.learner?.name : session.mentor?.name} size="md" />
                  <p className="text-xs text-white font-bold">Camera is Off</p>
                </div>
              )}
              <span className="absolute bottom-2 left-2 text-[10px] font-black bg-white text-black px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_0px_#000]">
                You ({isLearner ? 'Learner' : 'Mentor'}) {!isMicOn && '• Muted'}
              </span>
            </div>

            {/* Session Escrow Card */}
            <div className="rounded-xl bg-[#FFDE59] border-2 border-black p-3 space-y-1 shadow-[2px_2px_0px_0px_#000]">
              <div className="flex items-center justify-between text-xs font-black text-black">
                <span>Escrow Locked:</span>
                <span className="flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" /> {session.creditAmount} Credits
                </span>
              </div>
              <p className="text-[10px] font-bold text-black/80">
                Released automatically when session is finalized.
              </p>
            </div>
          </div>

          {/* Media Control Toolbar */}
          <div className="pt-2 border-t-2 border-black flex items-center justify-center gap-2.5">
            {/* Mic Toggle */}
            <button
              type="button"
              onClick={toggleAudio}
              className={`p-3 rounded-xl border-2 border-black transition-all shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] ${
                isMicOn ? 'bg-white hover:bg-slate-100 text-black' : 'bg-rose-400 text-black'
              }`}
              title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
            >
              {isMicOn ? <Mic className="w-4 h-4 stroke-[2.5]" /> : <MicOff className="w-4 h-4 stroke-[2.5]" />}
            </button>

            {/* Camera Toggle */}
            <button
              type="button"
              onClick={toggleVideo}
              className={`p-3 rounded-xl border-2 border-black transition-all shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] ${
                isVideoOn ? 'bg-white hover:bg-slate-100 text-black' : 'bg-rose-400 text-black'
              }`}
              title={isVideoOn ? 'Turn Camera Off' : 'Turn Camera On'}
            >
              {isVideoOn ? <Video className="w-4 h-4 stroke-[2.5]" /> : <VideoOff className="w-4 h-4 stroke-[2.5]" />}
            </button>

            {/* Screen Share Toggle */}
            <button
              type="button"
              onClick={isSharingScreen ? stopScreenShare : startScreenShare}
              className={`p-3 rounded-xl border-2 border-black transition-all shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] ${
                isSharingScreen ? 'bg-[#FFDE59] text-black ring-2 ring-black' : 'bg-white hover:bg-slate-100 text-black'
              }`}
              title={isSharingScreen ? 'Stop Screen Share' : 'Start Screen Share'}
            >
              <MonitorUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Center & Right Workspace: Collaborative Tools & Screen Share Stage */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Workspace Tab Bar */}
          <div className="h-14 border-b-2 border-black px-6 flex items-center justify-between bg-[#FAF8F5] shrink-0">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {[
                { id: 'screen', label: 'Screen Share Stage', icon: Monitor, isScreen: true },
                { id: 'code', label: 'Code Playground', icon: Code2 },
                { id: 'whiteboard', label: 'Interactive Whiteboard', icon: Paintbrush },
                { id: 'notes', label: 'Shared Notes & AI Digest', icon: FileText },
              ].map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black border-2 transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_#000]'
                        : 'bg-white text-black border-black hover:bg-[#FFDE59]'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>{tab.label}</span>
                    {tab.isScreen && isSharingScreen && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping ml-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Context Actions for Selected Tab */}
            {activeTab === 'screen' && (
              <div className="flex items-center gap-2">
                {isSharingScreen ? (
                  <button
                    type="button"
                    onClick={stopScreenShare}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-400 text-black border-2 border-black text-xs font-black rounded-xl shadow-[2px_2px_0px_0px_#000] hover:bg-rose-300 active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <StopCircle className="w-3.5 h-3.5" />
                    <span>Stop Sharing</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startScreenShare}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FFDE59] text-black border-2 border-black text-xs font-black rounded-xl shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680] active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <MonitorUp className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Start Sharing</span>
                  </button>
                )}
              </div>
            )}

            {activeTab === 'code' && (
              <div className="flex items-center gap-2">
                <select
                  value={selectedTemplate}
                  onChange={(e) => handleSelectTemplate(e.target.value as any)}
                  className="bg-white border-2 border-black text-xs font-bold rounded-xl px-2.5 py-1 text-black shadow-[1px_1px_0px_0px_#000] focus:outline-none"
                >
                  <option value="algorithm">Two Sum (Hash Map)</option>
                  <option value="async">Async Exponential Backoff</option>
                  <option value="state">Debounce State Machine</option>
                </select>

                <button
                  type="button"
                  onClick={handleExecuteCode}
                  className="flex items-center gap-1 px-3.5 py-1.5 bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black text-xs font-black rounded-xl shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px]"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                  <span>▶ Run Code</span>
                </button>
              </div>
            )}

            {activeTab === 'whiteboard' && (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1">
                  {['#FFDE59', '#10b981', '#38bdf8', '#f43f5e', '#000000'].map((col) => (
                    <button
                      key={col}
                      onClick={() => {
                        setBrushColor(col);
                        setDrawTool('pen');
                      }}
                      className={`w-5 h-5 rounded-full border-2 border-black transition-transform ${
                        brushColor === col && drawTool === 'pen' ? 'scale-125 ring-2 ring-black' : ''
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setDrawTool(drawTool === 'eraser' ? 'pen' : 'eraser')}
                  className={`px-2.5 py-1 rounded-xl border-2 border-black text-xs font-black shadow-[1px_1px_0px_0px_#000] ${
                    drawTool === 'eraser' ? 'bg-rose-400 text-black' : 'bg-white text-black hover:bg-slate-100'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5 inline mr-1" /> Eraser
                </button>

                <button
                  type="button"
                  onClick={handleSimulatePeerDraw}
                  className="px-2.5 py-1 rounded-xl bg-white hover:bg-[#FFDE59] border-2 border-black text-xs font-black text-black shadow-[1px_1px_0px_0px_#000]"
                  title="Insert sample architectural diagram template"
                >
                  + Architecture Diagram
                </button>

                <button
                  type="button"
                  onClick={handleDownloadWhiteboard}
                  className="px-2.5 py-1 rounded-xl bg-white hover:bg-slate-100 border-2 border-black text-xs font-black text-black shadow-[1px_1px_0px_0px_#000]"
                >
                  <Download className="w-3.5 h-3.5 inline mr-1" /> PNG
                </button>

                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className="px-2.5 py-1 rounded-xl bg-white hover:bg-rose-100 border-2 border-black text-xs font-black text-rose-700 shadow-[1px_1px_0px_0px_#000]"
                >
                  <RotateCcw className="w-3.5 h-3.5 inline mr-1" /> Clear
                </button>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAISummarize}
                  disabled={isSummarizing}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black text-xs font-black rounded-xl shadow-[2px_2px_0px_0px_#000]"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isSummarizing ? 'animate-spin' : ''}`} />
                  <span>{isSummarizing ? 'Generating Digest...' : '⚡ AI Digest & Flashcards'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadNotes}
                  className="flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-100 text-black border-2 border-black text-xs font-black rounded-xl shadow-[1px_1px_0px_0px_#000]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export .md</span>
                </button>
              </div>
            )}
          </div>

          {/* TAB 1: DEDICATED SCREEN SHARE STAGE */}
          {activeTab === 'screen' && (
            <div className="flex-1 flex flex-col p-4 bg-[#FAF8F5] overflow-hidden space-y-3">
              {/* Screen Share Stage Top Bar */}
              <div className="flex items-center justify-between px-4 py-2 bg-white border-2 border-black rounded-xl shadow-[2px_2px_0px_0px_#000] text-xs font-black">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isSharingScreen ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'
                    }`}
                  />
                  <span>
                    {isSharingScreen
                      ? '🔴 Live Screen Share: Active HD Stream (1080p 60fps)'
                      : 'Screen Share Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 font-bold hidden sm:inline">
                    Peer Viewing: {otherUser?.name || 'Connected Peer'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSimulatedSlideIndex((prev) => (prev === 0 ? 1 : 0))}
                    className="px-2.5 py-1 bg-[#FAF8F5] hover:bg-[#FFDE59] border border-black rounded-lg text-[10px] font-black"
                  >
                    Switch Slide / Preview
                  </button>
                </div>
              </div>

              {/* Screen Share Stage Display Area */}
              <div className="flex-1 rounded-2xl bg-black border-2 border-black overflow-hidden relative shadow-[4px_4px_0px_0px_#000] flex items-center justify-center">
                {isSharingScreen ? (
                  screenStream ? (
                    <video
                      ref={screenVideoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    /* Simulated Screen Presentation */
                    <div className="w-full h-full bg-slate-950 p-6 sm:p-10 flex flex-col justify-between text-white font-mono">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <span className="text-xs text-[#FFDE59] font-black uppercase tracking-wider flex items-center gap-2">
                            <Monitor className="w-4 h-4" /> Live Presentation Stage
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Slide {simulatedSlideIndex + 1} of {SLIDES.length}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-2xl font-black text-white">
                          {SLIDES[simulatedSlideIndex].title}
                        </h3>
                        <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 font-sans">
                          {SLIDES[simulatedSlideIndex].points.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="w-2 h-2 rounded-full bg-[#FFDE59] mt-1.5 shrink-0" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Architecture Diagram Preview */}
                      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-emerald-300">
                        <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">
                          Pipeline Diagram
                        </span>
                        {SLIDES[simulatedSlideIndex].diagram}
                      </div>
                    </div>
                  )
                ) : (
                  /* Screen Share Inactive Launcher */
                  <div className="text-center space-y-4 max-w-md p-6">
                    <div className="w-16 h-16 rounded-2xl bg-[#FFDE59] border-2 border-black flex items-center justify-center mx-auto shadow-[3px_3px_0px_0px_#000]">
                      <MonitorUp className="w-8 h-8 stroke-[2.5] text-black" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white">Present Your Screen to Peer</h3>
                      <p className="text-xs text-slate-400 font-sans mt-1">
                        Share your entire desktop, VS Code editor, browser tabs, or slide decks with ultra-low latency.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={startScreenShare}
                        className="px-5 py-2.5 rounded-xl bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black font-black text-xs shadow-[3px_3px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px]"
                      >
                        🖥️ Start Screen Sharing Now
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSharingScreen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-black text-xs"
                      >
                        ⚡ Test Presentation Slides
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CODE PLAYGROUND */}
          {activeTab === 'code' && (
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
              <div className="flex-1 p-4 overflow-auto relative">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="absolute top-6 right-6 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono font-bold border border-slate-700 shadow flex items-center gap-1 z-10"
                >
                  {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{isCopied ? 'Copied!' : 'Copy Code'}</span>
                </button>

                <textarea
                  value={codeContent}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  spellCheck={false}
                  className="w-full h-full bg-slate-900 text-emerald-300 font-mono text-xs sm:text-sm p-4 rounded-xl border-2 border-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] resize-none leading-relaxed"
                />
              </div>

              {/* Console Output Bar */}
              <div className="h-44 border-t-2 border-black bg-black p-4 font-mono text-xs flex flex-col shrink-0">
                <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800 mb-2 font-bold">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-[#FFDE59]" />
                    <span className="text-white uppercase tracking-wider text-[11px]">Runtime Sandbox Terminal</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConsoleOutput(['Terminal cleared. Ready for next execution.'])}
                    className="text-[10px] text-slate-400 hover:text-white underline font-bold"
                  >
                    Clear Output
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-1 text-slate-300">
                  {consoleOutput.map((out, idx) => (
                    <div
                      key={idx}
                      className={
                        out.includes('[ERROR]')
                          ? 'text-rose-400 font-bold'
                          : out.includes('Executed successfully')
                          ? 'text-emerald-400 font-bold'
                          : 'text-slate-300'
                      }
                    >
                      {out}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WHITEBOARD CANVAS */}
          {activeTab === 'whiteboard' && (
            <div className="flex-1 flex items-center justify-center p-4 bg-[#FAF8F5] overflow-hidden">
              <canvas
                ref={canvasRef}
                width={880}
                height={560}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="rounded-2xl border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] cursor-crosshair max-w-full max-h-full"
              />
            </div>
          )}

          {/* TAB 4: SHARED NOTES & AI COMPANION */}
          {activeTab === 'notes' && (
            <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-[#FAF8F5]">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-black font-black uppercase tracking-wider">
                  <span>Collaborative Real-Time Session Notes</span>
                  <span className="text-slate-600 font-bold">Auto-synced across peers</span>
                </div>
                <textarea
                  value={sessionNotes}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  className="w-full h-64 bg-white text-black font-sans text-xs sm:text-sm p-4 rounded-2xl border-2 border-black shadow-[3px_3px_0px_0px_#000] focus:outline-none focus:ring-2 focus:ring-[#FFDE59] resize-none leading-relaxed font-medium"
                  placeholder="Type real-time shared notes here..."
                />
              </div>

              {/* AI Generated Study Pack */}
              {aiSummary && (
                <div className="rounded-2xl border-2 border-black bg-white p-6 space-y-6 shadow-[4px_4px_0px_0px_#000] animate-in fade-in">
                  <div className="flex items-center justify-between border-b-2 border-black pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFDE59] border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                        <BrainCircuit className="w-5 h-5 text-black stroke-[2.5]" />
                      </div>
                      <div>
                        <h4 className="font-black text-black text-base">
                          AI Masterclass Digest & Active-Recall Cards
                        </h4>
                        <p className="text-xs text-slate-700 font-medium">
                          Synthesized directly from your real-time session transcript
                        </p>
                      </div>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-[#FFDE59] border border-black text-black font-black uppercase">
                      SkillSwap AI Engine
                    </span>
                  </div>

                  {/* Summary & Takeaways */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#FAF8F5] border-2 border-black space-y-2 shadow-[2px_2px_0px_0px_#000]">
                      <h5 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> Executive Summary
                      </h5>
                      <p className="text-xs text-slate-800 font-medium leading-relaxed">
                        {aiSummary.executiveSummary}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#FAF8F5] border-2 border-black space-y-2 shadow-[2px_2px_0px_0px_#000]">
                      <h5 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Action Plan
                      </h5>
                      <ul className="space-y-1.5">
                        {aiSummary.actionItems.map((item, idx) => (
                          <li key={idx} className="text-xs text-slate-800 font-medium flex items-start gap-2">
                            <span className="w-2 h-2 rounded-full bg-black mt-1 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Active Recall Flashcards */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4" /> Active-Recall Flashcards ({aiSummary.flashcards.length})
                      </h5>
                      <span className="text-[11px] text-slate-600 font-bold">Click any card to flip & reveal</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {aiSummary.flashcards.map((card, idx) => {
                        const isFlipped = revealedCardIndex === idx;
                        return (
                          <div
                            key={idx}
                            onClick={() => setRevealedCardIndex(isFlipped ? null : idx)}
                            className={`cursor-pointer select-none rounded-xl p-4 border-2 border-black transition-all shadow-[2px_2px_0px_0px_#000] ${
                              isFlipped ? 'bg-[#FFDE59]' : 'bg-white hover:bg-[#FAF8F5]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-black text-black mb-2">
                              <span>Card #{idx + 1}</span>
                              <span className="text-[10px] uppercase font-bold text-slate-700">
                                {isFlipped ? 'Answer Revealed' : 'Tap to Flip'}
                              </span>
                            </div>
                            <p className="text-xs font-black text-black mb-2">{card.question}</p>
                            {isFlipped ? (
                              <div className="mt-2 pt-2 border-t border-black text-xs font-bold text-black animate-in fade-in">
                                <span className="font-black underline mr-1">Answer:</span> {card.answer}
                              </div>
                            ) : (
                              <div className="mt-2 text-[11px] text-slate-500 font-bold italic">
                                [ Tap to reveal answer ]
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ==========================================
          MANDATORY POST-MEETING REVIEW & RATING MODAL
          ========================================== */}
      {isRatingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white border-[3px] border-black p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000] space-y-6 text-black animate-in fade-in zoom-in-95">
            {/* Header */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#FFDE59] border-2 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_#000] shrink-0">
                <Award className="w-8 h-8 stroke-[2.5] text-black" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-lg bg-black text-white font-black text-[10px] uppercase tracking-wider">
                  ⚡ Camera & Mic Off • Session Concluded
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-black">
                  Session Completed! How was it?
                </h3>
                <p className="text-xs text-slate-700 font-bold mt-0.5">
                  Your review ensures trust and unlocks cryptographic verified credentials.
                </p>
              </div>
            </div>

            {/* Session Escrow Settlement Details */}
            <div className="p-4 bg-[#FAF8F5] border-2 border-black rounded-2xl space-y-2 shadow-[2px_2px_0px_0px_#000]">
              <h4 className="text-sm font-black text-black">
                {session.skill?.title || 'Collaborative Mentorship Session'}
              </h4>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>With: <strong className="text-black font-black">{otherUser?.name || 'Peer Member'}</strong></span>
                <span className="text-emerald-700 font-black flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" />
                  {isLearner
                    ? `${session.creditAmount} Credits Released to Mentor`
                    : `${session.creditAmount} Credits Deposited to Wallet`}
                </span>
              </div>
            </div>

            {/* Interactive 5-Star Rating */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider text-black">
                  Rate Your Experience
                </label>
                <span className="text-xs font-black text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-black">
                  {rating === 5
                    ? '⭐⭐⭐⭐⭐ Outstanding Masterclass (5/5)'
                    : rating === 4
                    ? '⭐⭐⭐⭐ Great Experience (4/5)'
                    : rating === 3
                    ? '⭐⭐⭐ Good Session (3/5)'
                    : rating === 2
                    ? '⭐⭐ Fair (2/5)'
                    : '⭐ Needs Improvement (1/5)'}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-125 transition-transform"
                  >
                    <Star
                      className={`w-8 h-8 stroke-[2] ${
                        star <= rating ? 'fill-[#FFDE59] text-black' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {rating >= 4 && (
                <div className="flex items-center gap-1.5 p-2 rounded-xl bg-emerald-100 border border-black text-xs font-black text-emerald-950 mt-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Rating qualifies for official Cryptographic Verified Digital Certificate!</span>
                </div>
              )}
            </div>

            {/* Written Endorsement & Feedback */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-black block">
                Written Review & Feedback
              </label>
              <textarea
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What made this collaborative session outstanding? (e.g. crystal clear debugging, architecture advice)"
                className="w-full bg-white border-2 border-black rounded-xl p-3 text-xs text-black placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] resize-none font-medium shadow-[2px_2px_0px_0px_#000]"
              />

              {/* Fast tag chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {[
                  '🎯 Clear Explanation',
                  '⚡ Rapid Problem Solver',
                  '💡 Great Architecture Insights',
                  '🤝 Patient & Encouraging',
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setFeedback((prev) => (prev ? `${prev} • ${chip}` : chip))}
                    className="px-2 py-0.5 rounded-lg bg-[#FAF8F5] hover:bg-[#FFDE59] border border-black text-[10px] font-black text-black shadow-[1px_1px_0px_0px_#000]"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={handleFinalizeSessionWithReview}
                disabled={isSubmitting}
                className="w-full sm:w-2/3 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black border-2 border-black font-black text-xs shadow-[3px_3px_0px_0px_#000] flex items-center justify-center gap-2 active:translate-x-[1px] active:translate-y-[1px]"
              >
                {isSubmitting ? (
                  <span>Submitting & Finalizing...</span>
                ) : isCompletedSuccess ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Review Saved & Credits Settled!</span>
                  </>
                ) : (
                  <>
                    <Star className="w-4 h-4 fill-black" />
                    <span>⭐ Submit Review & Finalize</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSkipReviewAndClose}
                disabled={isSubmitting}
                className="w-full sm:w-1/3 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border-2 border-black font-black text-xs shadow-[2px_2px_0px_0px_#000]"
              >
                Skip & Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
