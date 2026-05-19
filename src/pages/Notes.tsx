import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText,
  Plus,
  Loader2,
  Pencil,
  Trash2,
  Search,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

export default function Notes() {
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    tags: "",
  });

  const utils = trpc.useUtils();
  const { data: notes, isLoading } = trpc.notes.list.useQuery(
    search ? { search } : undefined
  );

  const createMutation = trpc.notes.create.useMutation({
    onSuccess: () => {
      utils.notes.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsCreateOpen(false);
      resetForm();
      toast.success("Note created successfully");
    },
  });

  const updateMutation = trpc.notes.update.useMutation({
    onSuccess: () => {
      utils.notes.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsEditOpen(false);
      setEditingNote(null);
      toast.success("Note updated successfully");
    },
  });

  const deleteMutation = trpc.notes.delete.useMutation({
    onSuccess: () => {
      utils.notes.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Note deleted successfully");
    },
  });

  const resetForm = () => {
    setForm({ title: "", content: "", tags: "" });
  };

  const handleCreate = () => {
    if (!form.title.trim()) {
      toast.error("Note title is required");
      return;
    }
    createMutation.mutate(form);
  };

  const handleUpdate = () => {
    if (!editingNote?.title.trim()) {
      toast.error("Note title is required");
      return;
    }
    const { id, title, content, tags } = editingNote;
    updateMutation.mutate({ id, title, content, tags });
  };

  const openEdit = (note: any) => {
    setEditingNote({
      ...note,
      tags: note.tags || "",
    });
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Notes</h2>
          <p className="text-sm text-muted-foreground">Capture ideas, meeting notes, and thoughts</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Note
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">Create New Note</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label className="text-muted-foreground">Title *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Note title"
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Content</Label>
                <Textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write your note here..."
                  rows={8}
                  className="bg-background border-border text-white mt-1 resize-none"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Tags (comma separated)</Label>
                <Input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="design, meeting, ideas"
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
                Create Note
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes..."
          className="pl-10 bg-card border-border text-white"
        />
      </div>

      {/* Notes Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : notes && notes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => (
            <Card key={note.id} className="bg-card border-border group hover:border-purple-500/30 transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-blue-400" />
                    </div>
                    <h3 className="text-sm font-semibold text-white truncate">{note.title}</h3>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-white"
                      onClick={() => openEdit(note)}
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-red-400"
                      onClick={() => {
                        if (confirm("Delete this note?")) {
                          deleteMutation.mutate({ id: note.id });
                        }
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                {note.content && (
                  <p className="text-xs text-muted-foreground line-clamp-4 mb-3">{note.content}</p>
                )}
                {note.tags && (
                  <div className="flex items-center gap-1 flex-wrap">
                    <Tag className="w-3 h-3 text-muted-foreground" />
                    {note.tags.split(",").map((tag: string, i: number) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-[10px] text-muted-foreground mt-3">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <FileText className="w-12 h-12 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">
              {search ? "No notes match your search." : "No notes yet. Capture your first idea!"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-border text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Note</DialogTitle>
          </DialogHeader>
          {editingNote && (
            <div className="space-y-4 pt-2">
              <div>
                <Label className="text-muted-foreground">Title *</Label>
                <Input
                  value={editingNote.title}
                  onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Content</Label>
                <Textarea
                  value={editingNote.content || ""}
                  onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
                  rows={8}
                  className="bg-background border-border text-white mt-1 resize-none"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Tags (comma separated)</Label>
                <Input
                  value={editingNote.tags || ""}
                  onChange={(e) => setEditingNote({ ...editingNote, tags: e.target.value })}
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
                Update Note
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
