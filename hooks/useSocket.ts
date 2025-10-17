import { useEffect, useState, useCallback } from 'react';
import { useSocket } from '../contexts/SocketContext';
import {
  NoticeEvent,
  MessageEvent,
  GeofenceUpdatedEvent,
  TaskEvent,
  DeviceCameraCreateEvent,
  MediaConvertedEvent,
  MediaConvertFailEvent,
} from '../types/socket.types';

/**
 * Hook para manejar notificaciones del sistema
 */
export function useSocketNotifications() {
  const { lastNotice, updateListeners } = useSocket();
  const [notifications, setNotifications] = useState<NoticeEvent[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const addNotification = useCallback((notice: NoticeEvent) => {
    setNotifications((prev) => [notice, ...prev].slice(0, 100)); // Mantener solo las últimas 100
    setUnreadCount((prev) => prev + 1);
  }, []);

  const markAsRead = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  useEffect(() => {
    updateListeners({
      onNotice: addNotification,
    });
  }, [addNotification, updateListeners]);

  return {
    notifications,
    unreadCount,
    lastNotice,
    markAsRead,
    clearNotifications,
  };
}

/**
 * Hook para manejar mensajes de chat
 */
export function useSocketMessages() {
  const { lastMessage, sendMessage, joinChatChannel, updateListeners } = useSocket();
  const [messages, setMessages] = useState<MessageEvent[]>([]);
  const [messagesByChatId, setMessagesByChatId] = useState<Record<number, MessageEvent[]>>({});

  const addMessage = useCallback((message: MessageEvent) => {
    setMessages((prev) => [message, ...prev].slice(0, 500)); // Mantener solo los últimos 500

    setMessagesByChatId((prev) => ({
      ...prev,
      [message.chat_id]: [message, ...(prev[message.chat_id] || [])].slice(0, 100),
    }));
  }, []);

  const sendChatMessage = useCallback(
    (chatId: number, message: string, recipientId?: number) => {
      sendMessage(chatId, message, recipientId);
    },
    [sendMessage]
  );

  const joinChat = useCallback(
    (channelHash: string) => {
      joinChatChannel(channelHash);
    },
    [joinChatChannel]
  );

  useEffect(() => {
    updateListeners({
      onMessage: addMessage,
    });
  }, [addMessage, updateListeners]);

  return {
    messages,
    messagesByChatId,
    lastMessage,
    sendMessage: sendChatMessage,
    joinChat,
  };
}

/**
 * Hook para manejar eventos de dispositivos
 */
export function useDeviceEvents(deviceIds?: (string | number)[]) {
  const { joinDeviceChannel, leaveDeviceChannel, joinDeviceChannels, updateListeners } =
    useSocket();

  const [deviceCameraEvents, setDeviceCameraEvents] = useState<DeviceCameraCreateEvent[]>([]);
  const [mediaEvents, setMediaEvents] = useState<MediaConvertedEvent[]>([]);
  const [mediaErrors, setMediaErrors] = useState<MediaConvertFailEvent[]>([]);

  const addDeviceCameraEvent = useCallback((event: DeviceCameraCreateEvent) => {
    setDeviceCameraEvents((prev) => [event, ...prev].slice(0, 50));
  }, []);

  const addMediaEvent = useCallback((event: MediaConvertedEvent) => {
    setMediaEvents((prev) => [event, ...prev].slice(0, 50));
  }, []);

  const addMediaError = useCallback((event: MediaConvertFailEvent) => {
    setMediaErrors((prev) => [event, ...prev].slice(0, 50));
  }, []);

  const joinDevice = useCallback(
    (deviceId: string | number) => {
      joinDeviceChannel(deviceId);
    },
    [joinDeviceChannel]
  );

  const leaveDevice = useCallback(
    (deviceId: string | number) => {
      leaveDeviceChannel(deviceId);
    },
    [leaveDeviceChannel]
  );

  const joinMultipleDevices = useCallback(
    (ids: (string | number)[]) => {
      joinDeviceChannels(ids);
    },
    [joinDeviceChannels]
  );

  useEffect(() => {
    updateListeners({
      onDeviceCameraCreate: addDeviceCameraEvent,
      onMediaConverted: addMediaEvent,
      onMediaConvertFail: addMediaError,
    });
  }, [addDeviceCameraEvent, addMediaEvent, addMediaError, updateListeners]);

  // Auto-unirse a canales de dispositivos si se proporcionan
  useEffect(() => {
    if (deviceIds && deviceIds.length > 0) {
      joinMultipleDevices(deviceIds);
    }
  }, [deviceIds, joinMultipleDevices]);

  return {
    deviceCameraEvents,
    mediaEvents,
    mediaErrors,
    joinDevice,
    leaveDevice,
    joinMultipleDevices,
  };
}

/**
 * Hook para manejar tareas del sistema
 */
export function useSocketTasks() {
  const { lastTask, updateListeners } = useSocket();
  const [tasks, setTasks] = useState<TaskEvent[]>([]);
  const [pendingTasks, setPendingTasks] = useState<TaskEvent[]>([]);

  const addTask = useCallback((task: TaskEvent) => {
    setTasks((prev) => [task, ...prev].slice(0, 100));

    if (task.task.status === 'pending' || task.task.status === 'in_progress') {
      setPendingTasks((prev) => [task, ...prev]);
    }
  }, []);

  const markTaskCompleted = useCallback((taskId: number) => {
    setPendingTasks((prev) => prev.filter((task) => task.task.id !== taskId));
  }, []);

  useEffect(() => {
    updateListeners({
      onTask: addTask,
    });
  }, [addTask, updateListeners]);

  return {
    tasks,
    pendingTasks,
    lastTask,
    markTaskCompleted,
  };
}

/**
 * Hook para manejar geocercas
 */
export function useSocketGeofences() {
  const { lastGeofenceUpdate, updateListeners } = useSocket();
  const [geofenceUpdates, setGeofenceUpdates] = useState<GeofenceUpdatedEvent[]>([]);

  const addGeofenceUpdate = useCallback((update: GeofenceUpdatedEvent) => {
    setGeofenceUpdates((prev) => [update, ...prev].slice(0, 50));
  }, []);

  useEffect(() => {
    updateListeners({
      onGeofenceUpdated: addGeofenceUpdate,
    });
  }, [addGeofenceUpdate, updateListeners]);

  return {
    geofenceUpdates,
    lastGeofenceUpdate,
  };
}

/**
 * Hook para obtener información de conexión y debugging
 */
export function useSocketDebug() {
  const { socketState, isConnected, getActiveChannels, getLogs, connect, disconnect } = useSocket();

  const [logs, setLogs] = useState<any[]>([]);

  const refreshLogs = useCallback(() => {
    setLogs(getLogs(100)); // Obtener los últimos 100 logs
  }, [getLogs]);

  const forceReconnect = useCallback(async () => {
    disconnect();
    setTimeout(() => {
      connect().catch(console.error);
    }, 1000);
  }, [connect, disconnect]);

  useEffect(() => {
    const interval = setInterval(refreshLogs, 5000); // Actualizar logs cada 5 segundos
    return () => clearInterval(interval);
  }, [refreshLogs]);

  return {
    socketState,
    isConnected,
    activeChannels: getActiveChannels(),
    logs,
    refreshLogs,
    forceReconnect,
  };
}
