import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Image,
  Plus,
  Loader2,
  Pencil,
  Trash2,
  Search,
  ExternalLink,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

export default function Inspiration() {
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [form, setForm] = useState({
    title: "",
    url: "",
    imageUrl: "",
    description: "",
    tags: "",
  });

  const utils = trpc.useUtils();
  const { data: inspirations, isLoading } = trpc.inspirations.list.useQuery(
    search ? { search } : undefined
  );

  const createMutation = trpc.inspirations.create.useMutation({
    onSuccess: () => {
      utils.inspirations.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsCreateOpen(false);
      resetForm();
      toast.success("Inspiration saved successfully");
    },
  });

  const updateMutation = trpc.inspirations.update.useMutation({
    onSuccess: () => {
      utils.inspirations.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsEditOpen(false);
      setEditingItem(null);
      toast.success("Inspiration updated successfully");
    },
  });

  const deleteMutation = trpc.inspirations.delete.useMutation({
    onSuccess: () => {
      utils.inspirations.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Inspiration removed successfully");
    },
  });

  const resetForm = () => {
    setForm({ title: "", url: "", imageUrl: "", description: "", tags: "" });
  };

  const handleCreate = () => {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    createMutation.mutate(form);
  };

  const handleUpdate = () => {
    if (!editingItem?.title.trim()) {
      toast.error("Title is required");
      return;
    }
    const { id, title, url, imageUrl, description, tags } = editingItem;
    updateMutation.mutate({ id, title, url, imageUrl, description, tags });
  };

  const openEdit = (item: any) => {
    setEditingItem({
      ...item,
      tags: item.tags || "",
    });
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Inspiration Board</h2>
          <p className="text-sm text-muted-foreground">Save references, moodboards, and creative finds</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Save Link
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">Save Inspiration</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label className="text-muted-foreground">Title *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="What inspired you?"
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">URL</Label>
                <Input
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://..."
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Image URL</Label>
                <Input
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://... (optional)"
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Why did this inspire you?"
                  rows={4}
                  className="bg-background border-border text-white mt-1 resize-none"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Tags</Label>
                <Input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="branding, typography, color"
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
                Save Inspiration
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
          placeholder="Search inspiration..."
          className="pl-10 bg-card border-border text-white"
        />
      </div>

      {/* Inspiration Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : inspirations && inspirations.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {inspirations.map((item) => (
            <Card key={item.id} className="bg-card border-border group hover:border-purple-500/30 transition-all overflow-hidden">
              {item.imageUrl ? (
                <div className="relative aspect-video bg-background overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 bg-black/60 text-white hover:bg-black/80"
                      onClick={() => openEdit(item)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 bg-black/60 text-white hover:bg-red-500/80"
                      onClick={() => {
                        if (confirm("Remove this inspiration?")) {
                          deleteMutation.mutate({ id: item.id });
                        }
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-white/5 flex items-center justify-center relative">
                  <Image className="w-10 h-10 text-muted-foreground/30" />
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 bg-black/60 text-white hover:bg-black/80"
                      onClick={() => openEdit(item)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 bg-black/60 text-white hover:bg-red-500/80"
                      onClick={() => {
                        if (confirm("Remove this inspiration?")) {
                          deleteMutation.mutate({ id: item.id });
                        }
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white truncate flex-1">{item.title}</h3>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-purple-400 transition-colors flex-shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                {item.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                )}
                {item.tags && (
                  <div className="flex items-center gap-1 flex-wrap mt-2">
                    {item.tags.split(",").map((tag: string, i: number) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <Image className="w-12 h-12 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">
              {search ? "No inspiration match your search." : "Your inspiration board is empty."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-border text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Inspiration</DialogTitle>
          </DialogHeader>
          {editingItem && (
            <div className="space-y-4 pt-2">
              <div>
                <Label className="text-muted-foreground">Title *</Label>
                <Input
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">URL</Label>
                <Input
                  value={editingItem.url || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, url: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Image URL</Label>
                <Input
                  value={editingItem.imageUrl || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, imageUrl: e.target.value })}
                  className="bg-background border-border text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <Textarea
                  value={editingItem.description || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  rows={4}
                  className="bg-background border-border text-white mt-1 resize-none"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Tags</Label>
                <Input
                  value={editingItem.tags || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, tags: e.target.value })}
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
                Update Inspiration
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
