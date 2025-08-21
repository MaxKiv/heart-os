import { useState, useEffect } from "react";
import { Badge } from "./ui/badge";

interface ConnectionStatusProps {
  serverUrl?: string;
  pollInterval?: number;
}

type ConnectionState = 'connected' | 'disconnected';

export default function ConnectionStatus({ 
  pollInterval = 5000 
}: ConnectionStatusProps) {
  const [status, setStatus] = useState<ConnectionState>('disconnected');

  // API base URL
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/heartbeat`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          setStatus('connected');
        } else {
          setStatus('disconnected');
        }
      } catch (error) {
        setStatus('disconnected');
        console.warn('Heartbeat check failed:', error);
      }
    };

    // Check immediately on mount
    checkConnection();

    // Set up polling interval
    const interval = setInterval(checkConnection, pollInterval);

    return () => clearInterval(interval);
  }, [pollInterval]);

  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          text: 'Connected',
          className: 'bg-green-500 text-white border-green-500',
        };
      case 'disconnected':
      default:
        return {
          text: 'Disconnected',
          className: 'bg-red-500 text-white border-red-500',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-[200px]">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Connection</span>
          <Badge className={`${config.className} shadow-sm text-xs`}>
            {config.text}
          </Badge>
        </div>
      </div>
    </div>
  );
}
