import { useConvexAuth } from "convex/react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import HeartLoopControls from "../components/HeartLoopControls";
import ExperimentControls from "../components/ExperimentControls";
import ConnectionStatus from "../components/ConnectionStatus";
import ExperimentStatus from "../components/ExperimentStatus";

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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Controls */}
      <HeartLoopControls />
      <ExperimentControls />
      
      {/* Main Content Area */}
      <div className="flex-1 p-8">
        <div className="max-w-full">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Heart Loop Dashboard</h1>
            <p className="text-gray-600 mb-6">
              Real-time monitoring and control of the soft robotic heart simulation.
            </p>
            
            {/* Charts and visualization area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Pressure Monitoring</h3>
                <p className="text-gray-500">Real-time pressure data visualization</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Flow Rates</h3>
                <p className="text-gray-500">Cardiac output metrics</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300 lg:col-span-2">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Video Stream</h3>
                <p className="text-gray-500">Live heart simulation video feed</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Floating Status Components */}
      <ConnectionStatus />
      <ExperimentStatus />
    </div>
  );
}
