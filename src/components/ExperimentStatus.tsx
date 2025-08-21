import { useState, useEffect } from "react";
import { Badge } from "./ui/badge";

interface ExperimentStatusProps {
  pollInterval?: number;
}

interface ExperimentData {
  is_running: boolean;
  experiment_id?: string;
  experiment_name?: string;
  description?: string;
  table_name?: string;
  start_time?: string;
  duration_seconds?: number;
}

export default function ExperimentStatus({ 
  pollInterval = 1000 
}: ExperimentStatusProps) {
  const [experimentData, setExperimentData] = useState<ExperimentData>({
    is_running: false
  });
  const [isLoading, setIsLoading] = useState(true);

  // API base URL
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;

  useEffect(() => {
    const checkExperimentStatus = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/experiment/status`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setExperimentData(data);
        } else {
          setExperimentData({ is_running: false });
        }
      } catch (error) {
        setExperimentData({ is_running: false });
        console.warn('Experiment status check failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Check immediately on mount
    checkExperimentStatus();

    // Set up polling interval
    const interval = setInterval(checkExperimentStatus, pollInterval);

    return () => clearInterval(interval);
  }, [pollInterval, SERVER_URL]);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '0s';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${remainingSeconds}s`;
  };

  const getStatusConfig = () => {
    if (isLoading) {
      return {
        text: 'Loading...',
        className: 'bg-gray-400 text-white border-gray-400',
      };
    }

    if (experimentData.is_running) {
      return {
        text: 'Running',
        className: 'bg-blue-500 text-white border-blue-500',
      };
    }

    return {
      text: 'Idle',
      className: 'bg-gray-500 text-white border-gray-500',
    };
  };

  const config = getStatusConfig();

  return (
    <div className="fixed bottom-20 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-[200px]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Experiment</span>
          <Badge className={`${config.className} shadow-sm text-xs`}>
            {config.text}
          </Badge>
        </div>
        
        {experimentData.is_running && experimentData.experiment_name && (
          <div className="space-y-1">
            <div className="text-xs text-gray-600">
              <span className="font-medium">{experimentData.experiment_name}</span>
            </div>
            {experimentData.duration_seconds && (
              <div className="text-xs text-gray-500">
                Duration: {formatDuration(experimentData.duration_seconds)}
              </div>
            )}
          </div>
        )}
        
        {!experimentData.is_running && !isLoading && (
          <div className="text-xs text-gray-500">
            No active experiment
          </div>
        )}
      </div>
    </div>
  );
}