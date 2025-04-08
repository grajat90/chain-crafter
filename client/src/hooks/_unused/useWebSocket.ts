import { useState, useEffect, useRef, useCallback } from 'react';

type WebSocketStatus = 'connecting' | 'open' | 'closing' | 'closed' | 'error';
export type WebSocketMessage = {
  type: string;
  [key: string]: any;
};

// Define the hook return type
interface UseWebSocketReturn {
  status: WebSocketStatus;
  messages: WebSocketMessage[];
  sendMessage: (message: WebSocketMessage) => void;
  error: Error | null;
  clearMessages: () => void;
}

/**
 * Custom hook for WebSocket communication with contract events
 */
export default function useWebSocket(): UseWebSocketReturn {
  const [status, setStatus] = useState<WebSocketStatus>('closed');
  const [messages, setMessages] = useState<WebSocketMessage[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  // Set up connection
  useEffect(() => {
    // Determine the correct WebSocket URL based on the current URL
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    console.log('Connecting to WebSocket at:', wsUrl);
    
    // Create WebSocket instance
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;
    
    // Set up event handlers
    socket.onopen = () => {
      console.log('WebSocket connection established');
      setStatus('open');
      setError(null);
    };
    
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as WebSocketMessage;
        console.log('Received WebSocket message:', data);
        
        // Add the message to our state
        setMessages((prevMessages) => [...prevMessages, data]);
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
        setError(new Error(`Failed to parse message: ${err instanceof Error ? err.message : String(err)}`));
      }
    };
    
    socket.onclose = (event) => {
      console.log(`WebSocket connection closed: ${event.code} ${event.reason}`);
      setStatus('closed');
      
      // If the connection was closed unexpectedly and not by our cleanup
      if (event.code !== 1000) {
        setError(new Error(`WebSocket connection closed unexpectedly: ${event.reason || 'Unknown reason'}`));
      }
    };
    
    socket.onerror = (event) => {
      console.error('WebSocket error:', event);
      setStatus('error');
      setError(new Error('WebSocket connection error'));
    };
    
    // Clean up on unmount
    return () => {
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        console.log('Closing WebSocket connection');
        socket.close(1000, 'Component unmounted');
        setStatus('closing');
      }
    };
  }, []);
  
  // Function to send messages
  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
    } else {
      console.warn('Cannot send message, WebSocket is not open');
      setError(new Error('Cannot send message, WebSocket is not connected'));
    }
  }, []);
  
  // Function to clear message history
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);
  
  return {
    status,
    messages,
    sendMessage,
    error,
    clearMessages
  };
}