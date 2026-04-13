import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

export default function useSocket(userId, onNotification) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!userId) return;

    const socket = io("http://localhost:5000", {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    // Registrar usuario
    socket.emit("registerUser", userId);

    // Escuchar notificaciones
    socket.on("nuevaNotificacion", (notif) => {
      if (onNotification) onNotification(notif);
    });

    return () => {
      socket.disconnect();
    };
  }, [userId, onNotification]);

  return socketRef.current;
}
