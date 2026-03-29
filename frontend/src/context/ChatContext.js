import React, { createContext, useContext, useReducer, useCallback } from 'react';

const ChatContext = createContext();

const initialState = {
  messages: [],
  personality: 'friendly',
  isLoading: false,
  isAvatarTalking: false,
  error: null,
  sentiment: 'neutral'
};

function chatReducer(state, action) {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_AVATAR_TALKING':
      return { ...state, isAvatarTalking: action.payload };

    case 'SET_PERSONALITY':
      return { ...state, personality: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'SET_SENTIMENT':
      return { ...state, sentiment: action.payload };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] };

    default:
      return state;
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const addMessage = useCallback((role, content, meta = {}) => {
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        id: Date.now() + Math.random(),
        role,
        content,
        timestamp: new Date().toISOString(),
        ...meta
      }
    });
  }, []);

  const setLoading = useCallback((val) => dispatch({ type: 'SET_LOADING', payload: val }), []);
  const setAvatarTalking = useCallback((val) => dispatch({ type: 'SET_AVATAR_TALKING', payload: val }), []);
  const setPersonality = useCallback((val) => dispatch({ type: 'SET_PERSONALITY', payload: val }), []);
  const setError = useCallback((val) => dispatch({ type: 'SET_ERROR', payload: val }), []);
  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);
  const clearMessages = useCallback(() => dispatch({ type: 'CLEAR_MESSAGES' }), []);
  const setSentiment = useCallback((val) => dispatch({ type: 'SET_SENTIMENT', payload: val }), []);

  return (
    <ChatContext.Provider value={{
      ...state,
      addMessage,
      setLoading,
      setAvatarTalking,
      setPersonality,
      setError,
      clearError,
      clearMessages,
      setSentiment
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
