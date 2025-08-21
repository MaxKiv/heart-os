import { useConvexAuth } from "convex/react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import HeartLoopControls from "../components/HeartLoopControls";
import ExperimentControls from "../components/ExperimentControls";
import ConnectionStatus from "../components/ConnectionStatus";
import ExperimentStatus from "../components/ExperimentStatus";
import RealtimeChart from "../components/RealtimeChart";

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
      <div className="flex-1 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <RealtimeChart
            title="Preload Pressures"
            leftLabel="Left Preload"
            rightLabel="Right Preload"
            yAxisLabel="Pressure (mmHg)"
            dataType="preload"
            leftColor="#ef4444"
            rightColor="#3b82f6"
          />
          <RealtimeChart
            title="Afterload Pressures"
            leftLabel="Left Afterload"
            rightLabel="Right Afterload"
            yAxisLabel="Pressure (mmHg)"
            dataType="afterload"
            leftColor="#f97316"
            rightColor="#06b6d4"
          />
          <RealtimeChart
            title="Cardiac Output Flows"
            leftLabel="Left Output"
            rightLabel="Right Output"
            yAxisLabel="Flow Rate (L/s)"
            dataType="flow"
            leftColor="#10b981"
            rightColor="#8b5cf6"
          />
        </div>
      </div>
      
      {/* Floating Status Components */}
      <ConnectionStatus />
      <ExperimentStatus />
    </div>
  );
}
