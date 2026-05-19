import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FolderOpen,
  CheckSquare,
  FileText,
  Image,
  Bell,
  ChevronRight,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router";

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, isLoading } = trpc.dashboard.stats.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = [
    {
      label: "Active Projects",
      value: data?.counts.activeProjects ?? 0,
      icon: FolderOpen,
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
      path: "/projects",
    },
    {
      label: "Pending Tasks",
      value: data?.counts.pendingTasks ?? 0,
      icon: CheckSquare,
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-400",
      path: "/tasks",
    },
    {
      label: "Notes",
      value: data?.counts.totalNotes ?? 0,
      icon: FileText,
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-400",
      path: "/notes",
    },
    {
      label: "Inspirations",
      value: data?.counts.totalInspirations ?? 0,
      icon: Image,
      iconBg: "bg-purple-500/10",
      iconColor: "text-purple-400",
      path: "/inspiration",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="bg-card border-border cursor-pointer hover:border-purple-500/30 transition-all group"
            onClick={() => navigate(stat.path)}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Projects */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-emerald-400" />
              <CardTitle className="text-base font-semibold text-white">Active Projects</CardTitle>
            </div>
            <button
              onClick={() => navigate("/projects")}
              className="text-xs text-muted-foreground hover:text-white flex items-center gap-1 transition-colors"
            >
              View All <ChevronRight className="w-3 h-3" />
            </button>
          </CardHeader>
          <CardContent>
            {data?.activeProjects && data.activeProjects.length > 0 ? (
              <div className="space-y-3">
                {data.activeProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{project.name}</p>
                      {project.client && (
                        <p className="text-xs text-muted-foreground">{project.client}</p>
                      )}
                    </div>
                    {project.dueDate && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(project.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FolderOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No active projects.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* High Priority Tasks */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <CardTitle className="text-base font-semibold text-white">High Priority Tasks</CardTitle>
            </div>
            <button
              onClick={() => navigate("/tasks")}
              className="text-xs text-muted-foreground hover:text-white flex items-center gap-1 transition-colors"
            >
              View All <ChevronRight className="w-3 h-3" />
            </button>
          </CardHeader>
          <CardContent>
            {data?.highPriorityTasks && data.highPriorityTasks.length > 0 ? (
              <div className="space-y-3">
                {data.highPriorityTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-muted-foreground truncate max-w-[250px]">{task.description}</p>
                      )}
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400">
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckSquare className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No high priority tasks. You&apos;re clear!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Notes */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              <CardTitle className="text-base font-semibold text-white">Recent Notes</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {data?.recentNotes && data.recentNotes.length > 0 ? (
              <div className="space-y-3">
                {data.recentNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                    onClick={() => navigate("/notes")}
                  >
                    <p className="text-sm font-medium text-white">{note.title}</p>
                    {note.content && (
                      <p className="text-xs text-muted-foreground truncate mt-1">{note.content}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No notes yet.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Latest Inspiration */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Image className="w-4 h-4 text-purple-400" />
              <CardTitle className="text-base font-semibold text-white">Latest Inspiration</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {data?.latestInspirations && data.latestInspirations.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {data.latestInspirations.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                    onClick={() => navigate("/inspiration")}
                  >
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-20 object-cover rounded-lg mb-2" />
                    ) : (
                      <div className="w-full h-20 bg-white/5 rounded-lg flex items-center justify-center mb-2">
                        <Image className="w-6 h-6 text-muted-foreground/30" />
                      </div>
                    )}
                    <p className="text-xs font-medium text-white truncate">{item.title}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Image className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No saved inspiration.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reminders */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-red-400" />
            <CardTitle className="text-base font-semibold text-white">Upcoming Reminders</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {data?.upcomingReminders && data.upcomingReminders.length > 0 ? (
            <div className="space-y-3">
              {data.upcomingReminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-red-400" />
                    <div>
                      <p className="text-sm font-medium text-white">{reminder.title}</p>
                      {reminder.description && (
                        <p className="text-xs text-muted-foreground">{reminder.description}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(reminder.dueDate).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Bell className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No upcoming reminders.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
