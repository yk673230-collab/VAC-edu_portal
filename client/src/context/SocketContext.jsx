import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Connect to backend server
    const newSocket = io(window.location.origin.includes('localhost') ? 'http://localhost:5001' : window.location.origin);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Real-time notification channel connected:', newSocket.id);
      
      // Join role room
      newSocket.emit('join_room', user.role);
      
      // If student, join specific class room if available
      if (user.role === 'student') {
        newSocket.emit('join_room', 'students');
      } else if (user.role === 'faculty') {
        newSocket.emit('join_room', 'faculties');
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
