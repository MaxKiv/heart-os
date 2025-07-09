import { DashboardWidgets } from "../components/dashboard/DashboardWidgets";
import { useState } from "react";

export default function DashboardDemo() {
  const [isRealTime, setIsRealTime] = useState(true);

  const handleRefresh = async () => {
    console.log("Refreshing dashboard data...");
  };

  const handleRealTimeToggle = () => {
    setIsRealTime(!isRealTime);
  };

  return (
    <DashboardWidgets
      onRefresh={handleRefresh}
      isRealTime={isRealTime}
      onRealTimeToggle={handleRealTimeToggle}
    />
  );
}
