import { useState, useEffect, useRef, useCallback } from "react";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Brain,
  Armchair,
  Flame,
  Clock,
  Target,
} from "lucide-react";
import { toast } from "sonner";

type SessionType = "focus" | "short-break" | "long-break";

const SESSION_CONFIG: Record<SessionType, { minutes: number; label: string; icon: typeof Brain; color: string }> = {
  focus: { minutes: 25, label: "Focus Session", icon: Brain, color: "text-purple-400" },
  "short-break": { minutes: 5, label: "Short Break", icon: Coffee, color: "text-emerald-400" },
  "long-break": { minutes: 15, label: "Long Break", icon: Armchair, color: "text-blue-400" },
};

export default function Focus() {
  const [sessionType, setSessionType] = useState<SessionType>("focus");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const utils = trpc.useUtils();
  const { data: stats } = trpc.focus.stats.useQuery();
  const createSession = trpc.focus.create.useMutation({
    onSuccess: () => {
      utils.focus.stats.invalidate();
      toast.success("Focus session completed!");
    },
  });

  const config = SESSION_CONFIG[sessionType];
  const totalSeconds = config.minutes * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startTimer = useCallback(() => {
    if (intervalRef.current) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Timer complete
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setIsRunning(false);
          // Log session if it was a focus session
          if (sessionType === "focus") {
            createSession.mutate({
              duration: config.minutes,
              sessionType: "focus",
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [sessionType, config.minutes, createSession]);

  const pauseTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    pauseTimer();
    setTimeLeft(config.minutes * 60);
  }, [config.minutes, pauseTimer]);

  const switchSession = useCallback((type: SessionType) => {
    pauseTimer();
    setSessionType(type);
    setTimeLeft(SESSION_CONFIG[type].minutes * 60);
  }, [pauseTimer]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const SessionIcon = config.icon;

  // Calculate circle progress for the timer ring
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">Focus Timer</h2>
        <p className="text-sm text-muted-foreground">Deep work sessions for maximum creativity</p>
      </div>

      {/* Timer Card */}
      <Card className="bg-card border-border max-w-lg mx-auto">
        <CardContent className="p-8">
          {/* Session Type Selector */}
          <div className="flex justify-center gap-3 mb-8">
            {(Object.keys(SESSION_CONFIG) as SessionType[]).map((type) => {
              const { label, icon: Icon, color } = SESSION_CONFIG[type];
              return (
                <button
                  key={type}
                  onClick={() => switchSession(type)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                    sessionType === type
                      ? "bg-purple-500/15 text-purple-400 border border-purple-500/30"
                      : "bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10 border border-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Timer Circle */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <svg width="280" height="280" className="-rotate-90">
                {/* Background circle */}
                <circle
                  cx="140"
                  cy="140"
                  r={radius}
                  fill="none"
                  stroke="hsl(var(--border))"
                  strokeWidth="8"
                />
                {/* Progress circle */}
                <circle
                  cx="140"
                  cy="140"
                  r={radius}
                  fill="none"
                  stroke="hsl(258 60% 55%)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-6xl font-bold text-white tabular-nums">
                  {formatTime(timeLeft)}
                </span>
                <div className="flex items-center gap-2 mt-2">
                  <SessionIcon className={`w-4 h-4 ${config.color}`} />
                  <span className="text-sm text-muted-foreground">{config.label}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-4">
            {!isRunning ? (
              <Button
                onClick={startTimer}
                disabled={timeLeft === 0}
                className="bg-purple-600 hover:bg-purple-700 text-white px-8"
              >
                <Play className="w-5 h-5 mr-2" />
                Start
              </Button>
            ) : (
              <Button
                onClick={pauseTimer}
                variant="outline"
                className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 px-8"
              >
                <Pause className="w-5 h-5 mr-2" />
                Pause
              </Button>
            )}
            <Button
              onClick={resetTimer}
              variant="outline"
              className="border-border text-muted-foreground hover:text-white hover:bg-white/5"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
        <Card className="bg-card border-border">
          <CardContent className="p-4 text-center">
            <Flame className="w-5 h-5 text-orange-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats?.todaySessions ?? 0}</p>
            <p className="text-xs text-muted-foreground">Today&apos;s Sessions</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 text-center">
            <Clock className="w-5 h-5 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats?.todayMinutes ?? 0}</p>
            <p className="text-xs text-muted-foreground">Minutes Today</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 text-center">
            <Target className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats?.totalSessions ?? 0}</p>
            <p className="text-xs text-muted-foreground">Total Sessions</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 text-center">
            <Timer className="w-5 h-5 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats?.totalMinutes ?? 0}</p>
            <p className="text-xs text-muted-foreground">Total Minutes</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
