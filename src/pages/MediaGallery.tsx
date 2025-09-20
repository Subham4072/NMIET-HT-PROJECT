import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Filter, 
  Download, 
  Play,
  Pause,
  Camera,
  Calendar,
  MapPin,
  X,
  Volume2,
  VolumeX,
  Maximize,
  SkipBack,
  SkipForward
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MediaItem {
  id: string;
  type: "image" | "video";
  thumbnail: string;
  videoUrl?: string;
  title: string;
  timestamp: string;
  location: string;
  tags: string[];
  droneId: string;
  size: string;
  duration?: string;
  description?: string;
}

// Educational soldier training videos captured by drones for study purposes only
const battleMissionVideos: MediaItem[] = [
  {
    id: "V001",
    type: "video",
    thumbnail: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    title: "Training: Soldier Formation Drill",
    timestamp: "2024-01-20 14:30",
    location: "Grid Sector A-7 (Training Base)",
    tags: ["soldiers", "formation", "training", "drill"],
    droneId: "Training-Recon-1",
    size: "8.5 MB",
    duration: "0:14",
    description: "Educational footage of soldiers practicing formation drills. Captured by training drone for tactical movement analysis and instruction purposes."
  },
  {
    id: "V002",
    type: "video",
    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/SubaruOutbackOnStreetAndDirt.jpg",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    title: "Study: Patrol Unit Movement",
    timestamp: "2024-01-19 16:15",
    location: "Grid Sector B-3 (Training Ground)",
    tags: ["patrol", "soldiers", "movement", "study"],
    droneId: "Educational-Eye-2",
    size: "12.3 MB",
    duration: "0:15",
    description: "Educational material showing soldier patrol techniques. Drone-captured footage used for studying tactical movement patterns and coordination."
  },
  {
    id: "V003",
    type: "video",
    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    title: "Tutorial: Night Training Exercise",
    timestamp: "2024-01-18 23:45",
    location: "Grid Sector C-8 (Night Training Area)",
    tags: ["night-training", "soldiers", "exercise", "thermal"],
    droneId: "Training-Night-3",
    size: "15.7 MB",
    duration: "0:12",
    description: "Night training exercise captured by thermal drone. Educational content showing soldiers during low-light operations for training analysis."
  },
  {
    id: "V004",
    type: "video",
    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/VolkswagenGTIReview.jpg",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
    title: "Case Study: Urban Training Maneuvers",
    timestamp: "2024-01-17 11:20",
    location: "Grid Sector D-2 (Urban Training Zone)",
    tags: ["urban", "soldiers", "maneuvers", "training"],
    droneId: "Study-Urban-4",
    size: "18.2 MB",
    duration: "0:13",
    description: "Drone footage of soldiers conducting urban warfare training. Educational material for studying building clearing techniques and team coordination."
  },
  {
    id: "V005",
    type: "video",
    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/WhatCarCanYouGetForAGrand.jpg",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4",
    title: "Educational: Soldier Communication Protocol",
    timestamp: "2024-01-16 08:30",
    location: "Grid Sector E-5 (Communication Training)",
    tags: ["communication", "soldiers", "protocol", "training"],
    droneId: "Educational-Comm-5",
    size: "11.8 MB",
    duration: "0:15",
    description: "Training footage showing soldiers practicing field communication protocols. Drone-captured educational material for communication studies."
  },
  {
    id: "V006",
    type: "video",
    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/WeAreGoingOnBullrun.jpg",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    title: "Training Module: Squad Coordination",
    timestamp: "2024-01-15 13:45",
    location: "Grid Sector F-9 (Squad Training Field)",
    tags: ["squad", "soldiers", "coordination", "teamwork"],
    droneId: "Training-Squad-6",
    size: "14.1 MB",
    duration: "0:14",
    description: "Squad coordination training captured by overhead drone. Educational footage demonstrating soldier teamwork and tactical communication in field exercises."
  }
];

// Additional mock media items
const mockImages: MediaItem[] = [
  {
    id: "M001",
    type: "image",
    thumbnail: "/placeholder.svg",
    title: "Perimeter Surveillance",
    timestamp: "2024-01-15 14:30",
    location: "Grid Sector A-7",
    tags: ["surveillance", "perimeter", "day"],
    droneId: "Falcon-1",
    size: "2.4 MB",
  },
  {
    id: "M002",
    type: "image",
    thumbnail: "/placeholder.svg",
    title: "Target Recognition",
    timestamp: "2024-01-15 13:45",
    location: "Grid Sector B-3",
    tags: ["target", "reconnaissance", "priority"],
    droneId: "Eagle-2",
    size: "3.2 MB",
  },
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `M${String(i + 3).padStart(3, '0')}`,
    type: "image" as const,
    thumbnail: "/placeholder.svg",
    title: `Mission Asset ${i + 3}`,
    timestamp: `2024-01-${String(15 - i).padStart(2, '0')} ${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
    location: `Grid Sector ${String.fromCharCode(65 + Math.floor(Math.random() * 5))}-${Math.floor(Math.random() * 9) + 1}`,
    tags: ["surveillance", "recon", "mission"][Math.floor(Math.random() * 3)] ? ["surveillance"] : ["recon"],
    droneId: ["Falcon-1", "Eagle-2", "Hawk-3"][Math.floor(Math.random() * 3)],
    size: `${(Math.random() * 5 + 1).toFixed(1)} MB`,
  }))
];

// Combine all media
const allMedia: MediaItem[] = [...battleMissionVideos, ...mockImages];

export default function MediaGallery() {
  const [media] = useState<MediaItem[]>(allMedia);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Video player controls
  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Reset video state when modal closes
  useEffect(() => {
    if (!selectedMedia) {
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    }
  }, [selectedMedia]);

  // Get unique tags for filtering
  const allTags = Array.from(new Set(media.flatMap(item => item.tags)));

  // Filter media based on search and filters
  const filteredMedia = media.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.droneId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = !selectedTag || item.tags.includes(selectedTag);
    const matchesType = !selectedType || item.type === selectedType;
    
    return matchesSearch && matchesTag && matchesType;
  });

  return (
    <>
      {/* Custom CSS for video controls */}
      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: 2px solid #000;
        }
        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: 2px solid #000;
        }
        .slider::-webkit-slider-track {
          height: 4px;
          cursor: pointer;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 2px;
        }
        .slider::-moz-range-track {
          height: 4px;
          cursor: pointer;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 2px;
          border: none;
        }
      `}</style>
      
      <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Media Gallery</h1>
          <p className="text-muted-foreground">Drone captured images and video feeds</p>
          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1 font-medium">
            📚 Educational Content: All videos are for training and study purposes only
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">{filteredMedia.length} items</Badge>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Selected
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search media..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Type Filter */}
            <div className="flex space-x-2">
              <Button
                variant={selectedType === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType(null)}
              >
                All
              </Button>
              <Button
                variant={selectedType === "image" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType("image")}
              >
                <Camera className="h-4 w-4 mr-1" />
                Images
              </Button>
              <Button
                variant={selectedType === "video" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType("video")}
              >
                <Play className="h-4 w-4 mr-1" />
                Videos
              </Button>
            </div>

            {/* Tag Filter */}
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <Button
                  key={tag}
                  variant={selectedTag === tag ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                >
                  {tag}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Media Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {filteredMedia.map((item) => (
          <Card 
            key={item.id} 
            className="cursor-pointer transition-military hover:shadow-lg group"
            onClick={() => setSelectedMedia(item)}
          >
            <CardContent className="p-2">
              <div className="aspect-square bg-gradient-to-br from-military-slate to-military-slate/70 rounded-lg mb-2 relative overflow-hidden">
                {/* Real thumbnail for videos or placeholder for images */}
                {item.type === "video" && item.thumbnail ? (
                  <img 
                    src={item.thumbnail} 
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to placeholder if thumbnail fails to load
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    {item.type === "video" ? (
                      <div className="relative">
                        <Camera className="h-8 w-8 text-white/60" />
                        <Play className="absolute -bottom-1 -right-1 h-4 w-4 text-white bg-military-olive rounded-full p-0.5" />
                      </div>
                    ) : (
                      <Camera className="h-8 w-8 text-white/60" />
                    )}
                  </div>
                )}
                
                {/* Fallback placeholder for failed thumbnails */}
                <div className="absolute inset-0 flex items-center justify-center" style={{ display: item.type === "video" && item.thumbnail ? 'none' : 'flex' }}>
                  {item.type === "video" ? (
                    <div className="relative">
                      <Camera className="h-8 w-8 text-white/60" />
                      <Play className="absolute -bottom-1 -right-1 h-4 w-4 text-white bg-military-olive rounded-full p-0.5" />
                    </div>
                  ) : (
                    <Camera className="h-8 w-8 text-white/60" />
                  )}
                </div>
                
                {/* Type badge */}
                <div className="absolute top-2 left-2">
                  <Badge 
                    className={`text-xs ${item.type === "video" ? "bg-military-olive" : "bg-military-soldier"} text-white`}
                  >
                    {item.type === "video" ? "VID" : "IMG"}
                  </Badge>
                </div>

                {/* Duration for videos */}
                {item.duration && (
                  <div className="absolute bottom-2 right-2">
                    <Badge variant="secondary" className="text-xs">
                      {item.duration}
                    </Badge>
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Play className="h-6 w-6 text-white" />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-medium text-foreground truncate">{item.title}</h4>
                <p className="text-xs text-muted-foreground">{item.droneId}</p>
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>{item.size}</span>
                  <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Media Detail Modal */}
      <Dialog open={!!selectedMedia} onOpenChange={() => setSelectedMedia(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedMedia?.title}</span>
              <Button variant="ghost" size="sm" onClick={() => setSelectedMedia(null)}>
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          {selectedMedia && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Media Preview */}
              <div className="lg:col-span-2">
                {selectedMedia.type === "video" && selectedMedia.videoUrl ? (
                  <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                    <video
                      ref={videoRef}
                      src={selectedMedia.videoUrl}
                      className="w-full h-full object-cover"
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      poster={selectedMedia.thumbnail}
                    />
                    
                    {/* Video Controls Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300">
                      {/* Play/Pause Button */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <Button
                          variant="ghost"
                          size="lg"
                          className="w-16 h-16 rounded-full bg-black/50 hover:bg-black/70 text-white"
                          onClick={togglePlayPause}
                        >
                          {isPlaying ? (
                            <Pause className="h-8 w-8" />
                          ) : (
                            <Play className="h-8 w-8 ml-1" />
                          )}
                        </Button>
                      </div>
                      
                      {/* Bottom Controls */}
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        {/* Progress Bar */}
                        <div className="mb-3">
                          <input
                            type="range"
                            min="0"
                            max={duration || 0}
                            value={currentTime}
                            onChange={handleSeek}
                            className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer slider"
                          />
                        </div>
                        
                        {/* Control Buttons */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white/20 p-2"
                              onClick={togglePlayPause}
                            >
                              {isPlaying ? (
                                <Pause className="h-4 w-4" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white/20 p-2"
                              onClick={toggleMute}
                            >
                              {isMuted ? (
                                <VolumeX className="h-4 w-4" />
                              ) : (
                                <Volume2 className="h-4 w-4" />
                              )}
                            </Button>
                            
                            <span className="text-white text-sm">
                              {formatTime(currentTime)} / {formatTime(duration)}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white/20 p-2"
                              onClick={() => {
                                if (videoRef.current) {
                                  if (videoRef.current.requestFullscreen) {
                                    videoRef.current.requestFullscreen();
                                  }
                                }
                              }}
                            >
                              <Maximize className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-military-slate to-military-slate/70 rounded-lg flex items-center justify-center">
                    <div className="text-center text-white">
                      <Camera className="h-16 w-16 mx-auto mb-4" />
                      <p>Image Preview</p>
                      <p className="text-sm opacity-70">High Resolution Image</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Metadata */}
              <div className="space-y-4">
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-semibold text-foreground">Media Details</h3>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Type:</span>
                        <Badge className={selectedMedia.type === "video" ? "bg-military-olive" : "bg-military-soldier"}>
                          {selectedMedia.type.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Duration:</span>
                        <span className="text-foreground">{selectedMedia.duration || 'N/A'}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Drone:</span>
                        <span className="text-foreground">{selectedMedia.droneId}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          <Calendar className="h-3 w-3 inline mr-1" />
                          Captured:
                        </span>
                        <span className="text-foreground">{selectedMedia.timestamp}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          <MapPin className="h-3 w-3 inline mr-1" />
                          Location:
                        </span>
                        <span className="text-foreground">{selectedMedia.location}</span>
                      </div>
                    </div>

                    {/* Description for videos */}
                    {selectedMedia.description && (
                      <div>
                        <span className="text-sm text-muted-foreground">Mission Description:</span>
                        <p className="text-sm text-foreground mt-1 leading-relaxed">
                          {selectedMedia.description}
                        </p>
                      </div>
                    )}

                    <div>
                      <span className="text-sm text-muted-foreground">Tags:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedMedia.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-2">
                      <Button size="sm" className="flex-1">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      <Button variant="outline" size="sm">
                        Share
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </>
  );
}