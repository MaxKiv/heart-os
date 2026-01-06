import { useState, useCallback } from 'react';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Play, Square, FlaskConical, ChevronLeft, ChevronRight } from 'lucide-react';

interface ExperimentData {
  name: string;
  description: string;
}

export default function ExperimentControls() {
  // Sidebar state
  const [isOpen, setIsOpen] = useState(false);

  // Form state for new experiments
  const [experimentData, setExperimentData] = useState<ExperimentData>({
    name: '',
    description: '',
  });

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isExperimentRunning, setIsExperimentRunning] = useState(false);

  // API base URL
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;

  // Combined start/stop experiment function
  const toggleExperiment = useCallback(async () => {
    if (isExperimentRunning) {
      // Stop experiment
      setIsLoading(true);
      try {
        const response = await fetch(`${SERVER_URL}/experiment/stop`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to stop experiment');
        }

        setIsExperimentRunning(false);
      } catch (error) {
        console.error('Error stopping experiment:', error);
      } finally {
        setIsLoading(false);
      }
    } else {
      // Start experiment
      if (!experimentData.name.trim()) {
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(`${SERVER_URL}/experiment/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: experimentData.name.trim(),
            description: experimentData.description.trim() || undefined,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to start experiment');
        }

        // Clear form and update state
        setExperimentData({ name: '', description: '' });
        setIsExperimentRunning(true);
      } catch (error) {
        console.error('Error starting experiment:', error);
      } finally {
        setIsLoading(false);
      }
    }
  }, [isExperimentRunning, experimentData, SERVER_URL]);

  return (
    <div className="relative">
      {/* Sidebar */}
      <div className={`fixed right-0 top-16 h-[calc(100vh-4rem)] bg-white shadow-lg transition-transform duration-300 z-40 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`} style={{ width: '380px' }}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Experiments</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-md"
              title="Close sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Sidebar Content */}
        <div className="p-4 space-y-6 overflow-y-auto h-full pb-20">
          {/* Header */}
          <div className="flex items-center space-x-2">
            <FlaskConical className="h-5 w-5 text-green-600" />
            <h3 className="text-sm font-medium text-green-600 uppercase tracking-wide">Experiment</h3>
          </div>

          {/* Experiment Form */}
          <div className="space-y-4">
            {!isExperimentRunning && (
              <>
                <div>
                  <Label htmlFor="experiment-name" className="text-sm font-medium text-gray-700">
                    Experiment Name *
                  </Label>
                  <Input
                    id="experiment-name"
                    type="text"
                    placeholder="Enter experiment name"
                    value={experimentData.name}
                    onChange={(e) => setExperimentData(prev => ({ ...prev, name: e.target.value }))}
                    className="mt-1"
                    maxLength={100}
                  />
                </div>

                <div>
                  <Label htmlFor="experiment-description" className="text-sm font-medium text-gray-700">
                    Description
                  </Label>
                  <Input
                    id="experiment-description"
                    type="text"
                    placeholder="Optional description"
                    value={experimentData.description}
                    onChange={(e) => setExperimentData(prev => ({ ...prev, description: e.target.value }))}
                    className="mt-1"
                    maxLength={500}
                  />
                </div>
              </>
            )}

            <Button
              onClick={toggleExperiment}
              disabled={isLoading || (!isExperimentRunning && !experimentData.name.trim())}
              className={`w-full ${
                isExperimentRunning 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {isExperimentRunning ? (
                <>
                  <Square className="h-4 w-4 mr-2" />
                  {isLoading ? 'Stopping...' : 'Stop Experiment'}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  {isLoading ? 'Starting...' : 'Start Experiment'}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Edge Tab - shows when sidebar is closed */}
      {!isOpen && (
        <div
          onClick={() => setIsOpen(true)}
          className="fixed right-0 top-1/2 transform -translate-y-1/2 bg-white shadow-lg border border-gray-200 rounded-l-lg cursor-pointer hover:shadow-xl transition-all duration-200 z-50 group"
          style={{ width: '32px', height: '200px' }}
          title="Open Experiment Controls"
        >
          <div className="flex items-center justify-center h-full px-1">
            <div className="flex items-center gap-1 transform -rotate-90">
              <span className="text-[11px] font-semibold text-gray-600 group-hover:text-gray-800 text-center leading-tight whitespace-nowrap">
                Experiment Controls
              </span>
              <ChevronLeft className="h-4 w-4 text-gray-500 group-hover:text-gray-700 transform rotate-90" />
            </div>
          </div>
        </div>
      )}

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-25 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
