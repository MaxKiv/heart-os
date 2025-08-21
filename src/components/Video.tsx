import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Video, VideoOff } from "lucide-react";
import { useState } from "react";

interface VideoStreamProps {
  title: string;
  streamUrl?: string;
}

export default function VideoStream({
  title,
  streamUrl,
}: VideoStreamProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        <div className="relative w-full h-full bg-black rounded-lg overflow-hidden">
          {streamUrl && !hasError ? (
            <video
              className="w-full h-full object-cover"
              controls={false}
              autoPlay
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
        </div>
      </CardContent>
    </Card>
  );
}
