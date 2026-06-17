/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, Clock, Volume2, Video, FastForward, Check, ExternalLink } from "lucide-react";

// --- AUDIO DEMO PLAYER ---
interface AudioPlayerProps {
  title: string;
  url: string;
  duration: string;
}

export const SimulatedAudioPlayer: React.FC<AudioPlayerProps> = ({ title, url, duration }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [durationSecs, setDurationSecs] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    
    const handleLoadedMetadata = () => {
      setDurationSecs(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        // Simple error handling in case the URL is unplayable or blocked by CORS
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newProgress = Math.min(Math.max((clickX / width) * 100, 0), 100);
    
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (newProgress / 100) * audioRef.current.duration;
    }
    setProgress(newProgress);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3 shadow-xs hover:shadow-sm transition-all">
      <audio ref={audioRef} src={url} preload="metadata" />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              isPlaying
                ? "bg-slate-900 text-white animate-pulse"
                : "bg-white text-slate-800 border border-slate-200 hover:bg-slate-50"
            }`}
            id={`btn-audio-${title.toLowerCase().replace(/\s+/g, "-")}`}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
          <div>
            <h4 className="font-medium text-slate-900 text-sm leading-tight text-left">{title}</h4>
            <span className="text-xs text-slate-400 font-mono">Demo Clip</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Volume2 className="w-4 h-4" />
          <span className="text-xs font-mono font-medium">{duration}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Animated Synthesized EQ Waveform */}
        <div className="flex items-end gap-[3px] h-6 w-16 px-1">
          {Array.from({ length: 8 }).map((_, i) => {
            const height = isPlaying
              ? [12, 24, 16, 8, 20, 14, 22, 10][(i + Math.floor(progress / 5)) % 8]
              : 6;
            return (
              <span
                key={i}
                className="w-1 bg-slate-400 rounded-t transition-all duration-300"
                style={{ height: `${height}px` }}
              />
            );
          })}
        </div>

        {/* Custom Scrubber */}
        <div
          onClick={handleProgressBarClick}
          className="flex-1 h-2 bg-slate-200 rounded-full cursor-pointer relative overflow-hidden"
        >
          <div
            className="absolute left-0 top-0 h-full bg-slate-800 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

// --- INTERACTIVE VIDEO REEL PLAYER ---
interface ShowreelPlayerProps {
  title: string;
  url: string;
  timestamps: { time: string; note: string }[];
}

export const InteractiveReelPlayer: React.FC<ShowreelPlayerProps> = ({ title, url, timestamps }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); 
  const [duration, setDuration] = useState(0); 
  const [selectedScene, setSelectedScene] = useState<string>("");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration || 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  const jumpToTimestamp = (timeStr: string, note: string) => {
    const parts = timeStr.split(":");
    const seconds = parts.length === 2 ? parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10) : 0;
    
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      videoRef.current.play().catch(e => console.error("Playback failed", e));
      setIsPlaying(true);
      setSelectedScene(note);
    }
  };

  const formatSecondsStr = (totalSecs: number): string => {
    if (!totalSecs || isNaN(totalSecs)) return "0:00";
    const m = Math.floor(totalSecs / 60);
    const s = Math.floor(totalSecs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(e => console.error("Playback failed", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleScrubberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseInt(e.target.value, 10);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
    setCurrentTime(time);
  };

  return (
    <div className="bg-slate-900 text-white rounded-xl shadow-lg border border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-rose-500" />
          <h3 className="font-semibold text-slate-100 text-sm">{title}</h3>
        </div>
        <span className="text-xs font-mono font-medium text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
          {formatSecondsStr(currentTime)} / {formatSecondsStr(duration)}
        </span>
      </div>

      {/* Screen Frame */}
      <div className="relative aspect-video bg-black flex flex-col items-center justify-center overflow-hidden group">
        <video 
          ref={videoRef}
          src={url}
          className="w-full h-full object-contain absolute inset-0 z-0"
          controls={false}
          onClick={togglePlay}
        />
        
        {/* Dynamic Fallback if URL is empty or broken but handled mostly natively. We can overlay logic. */}
        {isPlaying ? (
          <div className="absolute top-4 left-4 z-10 pointer-events-none">
            {selectedScene && (
              <p className="text-sm font-mono tracking-wider font-semibold text-rose-400 drop-shadow-md">
                SCENE: "{selectedScene}"
              </p>
            )}
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/40 group-hover:bg-black/50 transition-all">
            <button
              onClick={togglePlay}
              className="w-16 h-16 bg-rose-600 hover:bg-rose-500 text-white rounded-full flex items-center justify-center font-medium shadow-md shadow-rose-900/40 transform hover:scale-105 transition-all outline-none"
            >
              <Play className="w-6 h-6 fill-current ml-1" />
            </button>
            <p className="text-sm mt-3 font-semibold tracking-wide text-white drop-shadow-md">Click to Play Reel</p>
          </div>
        )}
      </div>

      {/* Control Scrubber */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
        <button
          onClick={togglePlay}
          className="text-white hover:text-rose-500 transition-colors focus:outline-hidden z-10 relative"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
        </button>
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={handleScrubberChange}
          className="flex-1 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 focus:outline-hidden"
        />
      </div>

      {/* Timestamp Bookmark Scene Navigator */}
      {timestamps.length > 0 && (
        <div className="bg-slate-900 p-3 border-t border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1 text-left">
            Timestamp Scene Index
          </p>
          <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
            {timestamps.map((ts, idx) => (
              <button
                key={idx}
                onClick={() => jumpToTimestamp(ts.time, ts.note)}
                className={`flex items-start text-xs rounded-lg p-2 text-left transition-all ${
                  selectedScene === ts.note
                    ? "bg-rose-950/40 text-rose-300 border border-rose-800/50"
                    : "bg-slate-950/50 text-slate-300 border border-transparent hover:bg-slate-950 hover:border-slate-800"
                }`}
                id={`btn-timestamp-${idx}`}
              >
                <span className="font-mono bg-slate-800 text-rose-400 font-bold px-1.5 py-0.5 rounded-sm mr-2 text-xs h-5 flex items-center shrink-0">
                  {ts.time}
                </span>
                <span className="line-clamp-2 leading-tight">{ts.note}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// --- BASE MODAL DIALOG CONTAINER ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const SimpleModal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 py-6 selection:bg-rose-200">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      {/* Content box */}
      <div className="relative bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl p-6 overflow-hidden z-10 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors font-semibold"
            id={`btn-modal-close`}
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto flex-1 pr-1">{children}</div>
      </div>
    </div>
  );
};
