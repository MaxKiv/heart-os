import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./card";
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

  const handleError = () => {
    setHasError(true);
    console.error('Video stream error for:', streamUrl);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        <div className="relative w-full h-full bg-black rounded-lg overflow-hidden flex items-center justify-center">
          {streamUrl && !hasError ? (
            <img
              className="max-w-full max-h-full object-contain"
              src={streamUrl}
              alt={title}
              onError={handleError}
              onLoad={() => setHasError(false)}
            />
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
