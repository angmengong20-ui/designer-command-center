import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FolderOpen,
  Plus,
  Loader2,
  Pencil,
  Trash2,
  Clock,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

export default function Projects() {
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "on-hold" | "completed">("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "active" as "active" | "on-hold" | "completed",
    client: "",
    dueDate: "",
  });

  const utils = trpc.useUtils();
  const { data: projects, isLoading } = trpc.projects.list.useQuery({ status: statusFilter });

  const createMutation = trpc.projects.create.useMutation({
    onSuccess: () => {
      utils.projects.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsCreateOpen(false);
      resetForm();
      toast.success("Project created successfully");
    },
  });

  const updateMutation = trpc.projects.update.useMutation({
    onSuccess: () => {
      utils.projects.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsEditOpen(false);
      setEditingProject(null);
      toast.success("Project updated successfully");
    },
  });

  const deleteMutation = trpc.projects.delete.useMutation({
    onSuccess: () => {
      utils.projects.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Project deleted successfully");
    },
  });

  const resetForm = () => {
    setForm({ name: "", description: "", status: "active", client: "", dueDate: "" });
  };

  const handleCreate = () => {
    if (!form.name.trim()) {
      toast.error("Project name is required");
      return;
    }
    createMutation.mutate(form);
  };

  const handleUpdate = () => {
    if (!editingProject?.name.trim()) {
      toast.error("Project name is required");
      return;
    }
    updateMutation.mutate({
      id: editingProject.id,
      name: editingProject.name,
      description: editingProject.description,
      status: editingProject.status,
      client: editingProject.client,
      dueDate: editingProject.dueDate,
    });
  };

  const openEdit = (project: any) => {
    setEditingProject({
      ...project,
      dueDate: project.dueDate ? new Date(project.dueDate).toISOString().split("T")[0] : "",
    });
    setIsEditOpen(true);
  };

  const filters: { label: string; value: "all" | "active" | "on-hold" | "completed" }[] = [
    { label: "All", value: "all" },
    { label: "Active", value: "active" },
    { label: "On-Hold", value: "on-hold" },
    { label: "Completed", value: "completed" },
  ];

  const statusColors: Record<string, string> = {
    active: "bg-emerald-500/10 text-emerald-400",
    "on-hold": "bg-amber-500/10 text-amber-400",
    completed: "bg-blue-500/10 text-blue-400",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Projects</h2>
          <p className="text-sm text-muted-foreground">Manage your design work</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-white max-w-md">
            <DialogHeader>
              <DialogTitle className="text-white">Create New Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label className="text-muted-foreground">Project Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter project name"
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Project description"
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={(v: any) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="bg-background border-border text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on-hold">On-Hold</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-muted-foreground">Client</Label>
                <Input
                  value={form.client}
                  onChange={(e) => setForm({ ...form, client: e.target.value })}
                  placeholder="Client name"
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Due Date</Label>
                <Input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                {createMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Create Project
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-4 py-1.5 rounded-lg text-sm transition-all ${
              statusFilter === f.value
                ? "bg-purple-600 text-white"
                : "bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : projects && projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Card key={project.id} className="bg-card border-border group hover:border-purple-500/30 transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <FolderOpen className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{project.name}</h3>
                      {project.client && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {project.client}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-white"
                      onClick={() => openEdit(project)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-red-400"
                      onClick={() => {
                        if (confirm("Delete this project?")) {
                          deleteMutation.mutate({ id: project.id });
                        }
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                {project.description && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{project.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2.5 py-1 rounded-full ${statusColors[project.status]}`}>
                    {project.status}
                  </span>
                  {project.dueDate && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(project.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <FolderOpen className="w-12 h-12 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No projects found. Create your first one!</p>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-border text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Project</DialogTitle>
          </DialogHeader>
          {editingProject && (
            <div className="space-y-4 pt-2">
              <div>
                <Label className="text-muted-foreground">Project Name *</Label>
                <Input
                  value={editingProject.name}
                  onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <Textarea
                  value={editingProject.description || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <Select
                  value={editingProject.status}
                  onValueChange={(v) => setEditingProject({ ...editingProject, status: v })}
                >
                  <SelectTrigger className="bg-background border-border text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on-hold">On-Hold</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-muted-foreground">Client</Label>
                <Input
                  value={editingProject.client || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, client: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Due Date</Label>
                <Input
                  type="date"
                  value={editingProject.dueDate || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, dueDate: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <Button
                onClick={handleUpdate}
                disabled={updateMutation.isPending}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Pencil className="w-4 h-4 mr-2" />
                )}
                Update Project
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
