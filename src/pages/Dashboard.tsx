import { useConvexAuth } from "convex/react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import HeartLoopControls from "../components/HeartLoopControls";
import ExperimentControls from "../components/ExperimentControls";
import ConnectionStatus from "../components/ConnectionStatus";
import ExperimentStatus from "../components/ExperimentStatus";
import TimeSeriesPlots from "../components/Timeseries";
import VideoStream from "../components/ui/Video";

export default function Dashboard() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return !isAuthenticated ? (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
        <div className="mb-6">
          <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-pink-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Access Required
          </h2>
          <p className="text-gray-600">
            Please sign in to access your dashboard and explore all features.
          </p>
        </div>
        <Button onClick={() => navigate("/auth")}>Sign In</Button>
      </div>
    </div>
  ) : (
    <div className="h-screen bg-gray-50 flex pt-16">
      {/* Sidebar Controls */}
      <HeartLoopControls />
      <ExperimentControls />
      
      {/* Main Content Area */}
      <div className="flex-1 p-4 overflow-y-auto">
        <Tabs defaultValue="timeseries" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="timeseries">Time Series</TabsTrigger>
            <TabsTrigger value="streams">Video Streams</TabsTrigger>
            <TabsTrigger value="experiments">Experiments</TabsTrigger>
          </TabsList>
          
          <TabsContent value="timeseries" className="space-y-6">
            <TimeSeriesPlots />
          </TabsContent>
          
          <TabsContent value="streams" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <VideoStream
                title="Heart Stream"
                streamUrl="http://localhost:8080/video/heart_camera"
              />
              <VideoStream
                title="Loop Stream"
                streamUrl="http://localhost:8080/video/setup_camera"
              />
            </div>
          </TabsContent>
          
          <TabsContent value="experiments" className="space-y-6">
            <div className="text-center p-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Experiment Management</h3>
              <p className="text-gray-500">Experiment controls and monitoring will be displayed here.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Floating Status Components */}
      <ConnectionStatus />
      <ExperimentStatus />
    </div>
  );
}
