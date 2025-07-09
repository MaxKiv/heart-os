import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Play, Pause, Video, VideoOff } from "lucide-react";
import { Button } from "../ui/button";
import { useState } from "react";

interface VideoStreamProps {
  title: string;
  description: string;
  streamUrl?: string;
  isLive?: boolean;
}

export function VideoStream({
  title,
  description,
  streamUrl,
  isLive = false,
}: VideoStreamProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasError, setHasError] = useState(false);

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {title}
            {isLive && (
              <Badge variant="destructive" className="bg-red-500">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse mr-1" />
                LIVE
              </Badge>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={togglePlayback}
            className="flex items-center gap-1"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Play
              </>
            )}
          </Button>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="h-80">
        <div className="relative w-full h-full bg-black rounded-lg overflow-hidden">
          {streamUrl && !hasError ? (
            <video
              className="w-full h-full object-cover"
              controls={false}
              autoPlay={isPlaying}
              muted
              loop
              onError={() => setHasError(true)}
            >
              <source src={streamUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white">
                {hasError ? (
                  <div className="space-y-2">
                    <VideoOff className="w-12 h-12 mx-auto text-red-400" />
                    <p className="text-sm">Stream unavailable</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Video className="w-12 h-12 mx-auto text-gray-400" />
                    <p className="text-sm">No stream configured</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Overlay for live stream indicator */}
          {isLive && !hasError && (
            <div className="absolute top-4 right-4 bg-red-600 text-white px-2 py-1 rounded text-xs font-medium">
              LIVE
            </div>
          )}

          {/* Overlay for paused state */}
          {!isPlaying && !hasError && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="bg-white bg-opacity-90 rounded-full p-4">
                <Play className="w-8 h-8 text-black" />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
