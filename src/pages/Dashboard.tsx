import { useConvexAuth } from "convex/react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import { DashboardWidgets } from "../components/dashboard/DashboardWidgets";
import { useState } from "react";

export default function Dashboard() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const navigate = useNavigate();
  const [isRealTime, setIsRealTime] = useState(true);

  const handleRefresh = async () => {
    // Implement refresh logic here
    console.log("Refreshing dashboard data...");
  };

  const handleRealTimeToggle = () => {
    setIsRealTime(!isRealTime);
  };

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
    <DashboardWidgets
      onRefresh={handleRefresh}
      isRealTime={isRealTime}
      onRealTimeToggle={handleRealTimeToggle}
    />
  );
}
