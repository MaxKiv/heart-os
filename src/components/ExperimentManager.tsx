import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Download, RefreshCw, Calendar, Clock, Database } from "lucide-react";

interface Experiment {
  table_name: string;
  experiment_id: string;
  experiment_name: string;
  description: string;
  start_time: string | null;
  duration_seconds: number;
}

interface ExperimentListResponse {
  experiments: Experiment[];
}

export default function ExperimentManager() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  // API base URL
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;

  const fetchExperiments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${SERVER_URL}/experiment/list`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch experiments: ${response.status} ${response.statusText}`);
      }
      
      const data: ExperimentListResponse = await response.json();
      setExperiments(data.experiments);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch experiments");
      console.error("Error fetching experiments:", err);
    } finally {
      setLoading(false);
    }
  };

  const downloadExperiment = async (tableName: string) => {
    try {
      setDownloading(tableName);
      const response = await fetch(`${SERVER_URL}/experiment/download/${tableName}`);
      
      if (!response.ok) {
        throw new Error(`Failed to download experiment: ${response.status} ${response.statusText}`);
      }
      
      // Get the filename from the response headers
      const contentDisposition = response.headers.get("Content-Disposition");
      const filename = contentDisposition?.match(/filename=(.+)/)?.[1] || `${tableName}.csv`;
      
      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading experiment:", err);
      alert(`Failed to download experiment: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setDownloading(null);
    }
  };

  const formatDuration = (seconds: number): string => {
    if (seconds < 60) {
      return `${Math.round(seconds)}s`;
    } else if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.round(seconds % 60);
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      return `${hours}h ${minutes}m`;
    }
  };

  const formatDateTime = (dateString: string | null): string => {
    if (!dateString) return "Unknown";
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return "Invalid date";
    }
  };

  useEffect(() => {
    fetchExperiments();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Experiment Manager
          </CardTitle>
          <CardDescription>
            Manage and download your experiment data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <span className="ml-2 text-gray-600">Loading experiments...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Experiment Manager
          </CardTitle>
          <CardDescription>
            Manage and download your experiment data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-red-600 mb-4">
              <p className="font-medium">Error loading experiments</p>
              <p className="text-sm text-red-500">{error}</p>
            </div>
            <Button onClick={fetchExperiments} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Experiment Manager
            </CardTitle>
            <CardDescription>
              Manage and download your experiment data ({experiments.length} {experiments.length === 1 ? 'experiment' : 'experiments'})
            </CardDescription>
          </div>
          <Button onClick={fetchExperiments} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {experiments.length === 0 ? (
          <div className="text-center py-8">
            <Database className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">No experiments found</h3>
            <p className="text-gray-500">
              Start an experiment to see it listed here for download and analysis.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {experiments.map((experiment) => (
              <Card key={experiment.table_name} className="border border-gray-200">
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-gray-900">
                          {experiment.experiment_name === "unknown" 
                            ? experiment.table_name.replace("experiment_", "").replace(/_/g, " ")
                            : experiment.experiment_name
                          }
                        </h4>
                        <Badge variant="secondary" className="text-xs">
                          {experiment.experiment_id === "unknown" ? "Legacy" : "ID: " + experiment.experiment_id.slice(0, 8)}
                        </Badge>
                      </div>
                      
                      {experiment.description && (
                        <p className="text-sm text-gray-600 mb-3 italic">
                          {experiment.description}
                        </p>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>Started: {formatDateTime(experiment.start_time)}</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>Duration: {formatDuration(experiment.duration_seconds)}</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Database className="w-4 h-4" />
                          <span className="font-mono text-xs">{experiment.table_name}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4">
                      <Button
                        onClick={() => downloadExperiment(experiment.table_name)}
                        disabled={downloading === experiment.table_name}
                        size="sm"
                        variant="outline"
                      >
                        {downloading === experiment.table_name ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4 mr-2" />
                            Download CSV
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
