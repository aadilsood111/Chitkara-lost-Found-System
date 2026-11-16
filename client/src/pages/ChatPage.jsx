import React, { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { 
  Send, 
  ShieldCheck, 
  CheckCircle, 
  ArrowLeft, 
  MessageSquare, 
  MapPin, 
  Sparkles, 
  AlertTriangle,
  Info,
  Clock,
  UserCheck
} from 'lucide-react';

const ChatPage = ({ 
  chatRoom, 
  setActiveChatRoom, 
  setActivePage 
}) => {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();

  const [chatsList, setChatsList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isProof, setIsProof] = useState(false);
  const [isResolved, setIsResolved] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState('');
  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const currentUserId = user?.id || user?._id;
  const currentUserName = user?.name || 'Student';
  const roomId = chatRoom?.roomId;

  // Load all user's chats
  useEffect(() => {
    const fetchUserChats = async () => {
      try {
        const res = await api.get('/chats/my-chats');
        if (res.data.success) {
          setChatsList(res.data.chats || []);
        }
      } catch (err) {
        console.error('Error fetching chats list:', err);
      }
    };
    fetchUserChats();
  }, [roomId]);

  // Load active chat room data & attach socket listener
  useEffect(() => {
    if (!roomId) return;

    const loadChatData = async () => {
      try {
        const res = await api.get(`/chats/${roomId}`);
        if (res.data.success) {
          setMessages(res.data.chat.messages || []);
          setIsResolved(!!res.data.chat.isReturned);
        }
      } catch (err) {
        console.error('Error loading chat messages:', err);
      }
    };

    loadChatData();

    if (socket) {
      socket.emit('join_room', roomId);

      const handleReceive = (newMsg) => {
        setMessages((prev) => [...prev, newMsg]);
        scrollToBottom();
      };

      const handleTyping = ({ userName }) => {
        setPartnerTyping(`${userName} is typing...`);
      };

      const handleStopTyping = () => {
        setPartnerTyping('');
      };

      const handleItemResolved = () => {
        setIsResolved(true);
      };

      socket.on('receive_message', handleReceive);
      socket.on('user_typing', handleTyping);
      socket.on('user_stop_typing', handleStopTyping);
      socket.on('item_resolved_event', handleItemResolved);

      return () => {
        socket.off('receive_message', handleReceive);
        socket.off('user_typing', handleTyping);
        socket.off('user_stop_typing', handleStopTyping);
        socket.off('item_resolved_event', handleItemResolved);
      };
    }
  }, [roomId, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !roomId) return;

    const textToSend = inputMessage.trim();
    const isProofMsg = isProof;
    setInputMessage('');
    setIsProof(false);

    if (socket && isConnected) {
      socket.emit('stop_typing', { roomId });
      socket.emit('send_message', {
        roomId,
        senderId: currentUserId,
        senderName: currentUserName,
        text: textToSend,
        isVerificationProof: isProofMsg
      });
    } else {
      // Fallback to REST API endpoint
      try {
        const res = await api.post(`/chats/${roomId}/message`, {
          text: textToSend,
          isVerificationProof: isProofMsg
        });
        if (res.data.success) {
          setMessages(res.data.chat.messages || []);
        }
      } catch (err) {
        console.error('Failed to send message via API:', err);
      }
    }
  };

  const handleInputChange = (e) => {
    setInputMessage(e.target.value);
    if (socket && roomId) {
      socket.emit('typing', { roomId, userName: currentUserName });
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', { roomId });
      }, 1500);
    }
  };

  const handleMarkResolved = async () => {
    if (!window.confirm('Confirm that the item has been verified and safely handed over to the rightful owner?')) {
      return;
    }

    setResolving(true);
    try {
      const res = await api.post(`/chats/${roomId}/resolve`);
      if (res.data.success) {
        setIsResolved(true);
        if (socket) {
          socket.emit('item_resolved_event', { roomId });
        }
      }
    } catch (err) {
      console.error('Error resolving item:', err);
      alert('Error marking item as returned.');
    } finally {
      setResolving(false);
    }
  };

  // If no room is selected, display conversation selector
  if (!chatRoom) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center">
          <MessageSquare className="w-12 h-12 text-[#C4161C] mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Your Campus Lost & Found Chats</h2>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            Select an active conversation to chat with a finder or an item owner.
          </p>

          {chatsList.length === 0 ? (
            <div className="text-xs text-slate-500 py-6 bg-slate-50 rounded-xl">
              No active chat conversations found yet. Browse matched items or report an item to start chatting!
            </div>
          ) : (
            <div className="max-w-md mx-auto space-y-3">
              {chatsList.map((c) => (
                <div
                  key={c.roomId || c.id}
                  onClick={() => setActiveChatRoom(c)}
                  className="p-4 rounded-xl border border-slate-200 hover:border-[#C4161C] hover:bg-red-50/20 cursor-pointer transition-all text-left flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{c.itemTitle || 'Lost & Found Item'}</h4>
                    <p className="text-xs text-slate-500">Between {c.ownerName} & {c.finderName}</p>
                  </div>
                  <span className="text-xs font-bold text-[#C4161C]">Open Chat →</span>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setActivePage('dashboard')}
            className="mt-6 text-xs font-bold text-slate-600 hover:underline"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isFinder = currentUserId === chatRoom.finderId;
  const otherPartyName = isFinder ? chatRoom.ownerName : chatRoom.finderName;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Top Bar with Item Details */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActivePage('dashboard')}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              title="Return"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase bg-red-100 text-[#C4161C] px-2 py-0.5 rounded">
                  {chatRoom.itemCategory || 'Item Chat'}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Chatting with: <strong className="text-slate-800">{otherPartyName}</strong> ({isFinder ? 'Item Owner' : 'Finder'})</span>
                </span>
              </div>

              <h1 className="text-lg font-black text-slate-900 mt-0.5">
                {chatRoom.itemTitle}
              </h1>
            </div>
          </div>

          {/* Right Action: Mark as Resolved */}
          <div className="flex items-center gap-2">
            {isResolved ? (
              <div className="flex items-center gap-1.5 bg-emerald-100 text-emerald-800 border border-emerald-300 px-3.5 py-1.5 rounded-xl text-xs font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Item Handed Over & Returned</span>
              </div>
            ) : (
              <button
                onClick={handleMarkResolved}
                disabled={resolving}
                className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{resolving ? 'Marking...' : 'Mark as Successfully Returned'}</span>
              </button>
            )}
          </div>

        </div>

        {/* Security / Verification Reminder Banner */}
        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Campus Verification Policy:</strong> Please verify details such as wallpaper, unique stickers, serial numbers, or scratches before arranging campus handover (e.g. at Edison reception or Square One).
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[560px]">
        
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
          {messages.map((msg, index) => {
            const isMe = msg.senderId === currentUserId;
            const isSystem = msg.senderId === 'system';

            if (isSystem) {
              return (
                <div key={index} className="flex justify-center my-2">
                  <div className="bg-slate-200 text-slate-700 text-[11px] font-medium py-1.5 px-4 rounded-full max-w-lg text-center flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#C4161C] flex-shrink-0" />
                    <span>{msg.text}</span>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={index}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="text-[10px] text-slate-400 font-semibold mb-1 px-1">
                  {isMe ? 'You' : msg.senderName}
                </div>

                <div
                  className={`max-w-md sm:max-w-lg rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                    isMe
                      ? 'bg-[#C4161C] text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  {msg.isVerificationProof && (
                    <div className={`mb-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1 ${
                      isMe ? 'bg-red-900/60 text-red-200' : 'bg-amber-100 text-amber-800'
                    }`}>
                      <ShieldCheck className="w-3 h-3" />
                      <span>Ownership Verification Proof</span>
                    </div>
                  )}

                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                  <div className={`text-[9px] mt-1 text-right ${isMe ? 'text-red-200' : 'text-slate-400'}`}>
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </div>
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        {partnerTyping && (
          <div className="px-6 py-1 text-[11px] text-slate-400 italic bg-white border-t border-slate-100">
            {partnerTyping}
          </div>
        )}

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 sm:p-4 bg-white border-t border-slate-200 space-y-2">
          
          {/* Tag as verification proof toggle */}
          <div className="flex items-center justify-between text-xs px-1">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900 font-medium">
              <input
                type="checkbox"
                checked={isProof}
                onChange={(e) => setIsProof(e.target.checked)}
                className="w-3.5 h-3.5 text-[#C4161C] rounded border-slate-300 focus:ring-[#C4161C]"
              />
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Tag this message as Identification / Verification Proof</span>
              </span>
            </label>

            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Press Enter to send
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Type your message to coordinate item return..."
              value={inputMessage}
              onChange={handleInputChange}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:bg-white transition-all"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="bg-[#C4161C] hover:bg-[#961015] active:scale-95 text-white font-bold p-2.5 rounded-xl transition-all shadow-md disabled:opacity-40 flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>

      </div>

    </div>
  );
};

export default ChatPage;
