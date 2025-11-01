import React, { useState } from "react";

export default function Chat({ backendUrl }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  async function uploadFile() {
    if (!file) return alert("Select a file");
    setIsUploading(true);
    try {
      console.log('Starting upload to:', `${backendUrl}/upload`);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${backendUrl}/upload`, {
        method: "POST",
        body: fd,
      });
      console.log('Response status:', res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Error response:', errorText);
        throw new Error(`Upload failed: ${res.status} ${res.statusText}. ${errorText || ''}`);
      }
      
      const j = await res.json();
      setMessages((m) => [
        ...m,
        { 
          type: "success", 
          text: `✅ Successfully uploaded "${file.name}" (${j.chunks} chunks)`
        },
      ]);
      setFile(null); // Reset file input
    } catch (error) {
      setMessages((m) => [
        ...m,
        { 
          type: "error", 
          text: `❌ Upload failed: ${error.message}`
        },
      ]);
    } finally {
      setIsUploading(false);
    }
  }

  async function ask() {
    if (!query) return;
    setMessages((m) => [...m, { type: "user", text: query }]);
    const res = await fetch(`${backendUrl}/ask?q=${encodeURIComponent(query)}`);
    const j = await res.json();
    setMessages((m) => [...m, { type: "assistant", text: j.answer }]);
    setQuery("");
  }

  return (
    <div className="chat-root">
      <div className="uploader">
        <input 
          type="file" 
          onChange={(e) => setFile(e.target.files[0])} 
          accept=".pdf"
          disabled={isUploading}
        />
        <button 
          onClick={uploadFile} 
          disabled={!file || isUploading}
        >
          {isUploading ? 'Uploading...' : 'Upload'}
        </button>
        {file && !isUploading && (
          <span className="selected-file">Selected: {file.name}</span>
        )}
      </div>
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.type}`}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="composer">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a question..."
        />
        <button onClick={ask}>Ask</button>
      </div>
    </div>
  );
}
