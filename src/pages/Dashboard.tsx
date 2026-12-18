import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import HeartLoopControls from "../components/HeartLoopControls";
import ExperimentControls from "../components/ExperimentControls";
import ConnectionStatus from "../components/ConnectionStatus";
import ExperimentStatus from "../components/ExperimentStatus";
import TimeSeriesPlots from "../components/Timeseries";
import VideoStream from "../components/ui/Video";
import ExperimentManager from "../components/ExperimentManager";
import { apiUrl } from "../lib/api";

export default function Dashboard() {
  return (
    <div className="h-screen bg-gray-50 flex pt-16">
      {/* Sidebar Controls */}
      <HeartLoopControls />
      <ExperimentControls />
      
      {/* Main Content Area */}
      <div className="flex-1 py-4 px-10 overflow-y-auto">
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
                streamUrl={apiUrl("/video/heart_camera")}
              />
              <VideoStream
                title="Loop Stream"
                streamUrl={apiUrl("/video/setup_camera")}
              />
            </div>
          </TabsContent>
          
          <TabsContent value="experiments" className="space-y-6">
            <ExperimentManager />
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Floating Status Components */}
      <ConnectionStatus />
      <ExperimentStatus />
    </div>
  );
}
