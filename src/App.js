import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import picture from './picture.jpg'; // Place picture.jpg in src/

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const inputRef = useRef();
  const chatEndRef = useRef();

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    setMessages(prev => [...prev, { sender: 'user', text: trimmed }]);
    setInput('');
    setMessages(prev => [...prev, { sender: 'ai', text: 'Waiting for AI response...' }]);

    try {
      const res = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed })
      });
      const data = await res.json();

      setMessages(prev => {
        const newMsgs = [...prev];
        const lastAI = newMsgs.lastIndexOf(msg => msg.sender === 'ai');
        if (lastAI >= 0) newMsgs[lastAI].text = data.reply || 'No reply from AI.';
        return newMsgs;
      });
    } catch (err) {
      setMessages(prev => {
        const newMsgs = [...prev];
        const lastAI = newMsgs.lastIndexOf(msg => msg.sender === 'ai');
        if (lastAI >= 0) newMsgs[lastAI].text = 'Error connecting to AI.';
        return newMsgs;
      });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="app-container">
      <h1>Thor AI Chat</h1>
      <div className="chat-layout">
        <img src={picture} alt="Placeholder" className="chat-picture" />
        <div className="chat-section">
          <div className="chat-history">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.sender}`}>
                {msg.sender === 'ai' ? 'Thor: ' : 'You: '}
                {msg.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div className="chat-input">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
