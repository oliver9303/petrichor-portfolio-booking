import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Plus,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp,
  Image,
  Upload,
  Star,
  Pencil,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useUpload } from "@/hooks/use-upload";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Event, EventTimeSlot, PortfolioItem } from "@shared/schema";

const eventFormSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(5, "Description is required"),
  location: z.string().min(2, "Location is required"),
  coverImage: z.string().optional(),
  packageName: z.string().min(2, "Package name is required"),
  priceInCents: z.coerce.number().min(100, "Price must be at least $1.00"),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().default(0),
});

const slotFormSchema = z.object({
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1").default(1),
});

const portfolioFormSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  type: z.string().min(1, "Type is required"),
  category: z.string().min(1, "Category is required"),
  featured: z.boolean().default(false),
  sortOrder: z.coerce.number().default(0),
});

type EventFormValues = z.infer<typeof eventFormSchema>;
type SlotFormValues = z.infer<typeof slotFormSchema>;
type PortfolioFormValues = z.infer<typeof portfolioFormSchema>;

function SlotManager({ event }: { event: Event }) {
  const [showAddSlot, setShowAddSlot] = useState(false);
  const { toast } = useToast();

  const { data: slots = [], isLoading } = useQuery<EventTimeSlot[]>({
    queryKey: ["/api/admin/events", event.id, "slots"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/events/${event.id}/slots`);
      return res.json();
    },
  });

  const slotForm = useForm<SlotFormValues>({
    resolver: zodResolver(slotFormSchema),
    defaultValues: { date: "", startTime: "", endTime: "", capacity: 1 },
  });

  const createSlotMutation = useMutation({
    mutationFn: async (values: SlotFormValues) => {
      const res = await apiRequest("POST", "/api/admin/slots", {
        ...values,
        eventId: event.id,
        isActive: true,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events", event.id, "slots"] });
      setShowAddSlot(false);
      slotForm.reset();
      toast({ title: "Time slot created" });
    },
    onError: () => {
      toast({ title: "Failed to create slot", variant: "destructive" });
    },
  });

  const deleteSlotMutation = useMutation({
    mutationFn: async (slotId: number) => {
      await apiRequest("DELETE", `/api/admin/slots/${slotId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events", event.id, "slots"] });
      toast({ title: "Time slot deleted" });
    },
  });

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <div className="flex items-center justify-between gap-4 mb-3 flex-wrap">
        <h4 className="text-white/50 text-xs tracking-[0.2em] uppercase">Time Slots</h4>
        <Button
          size="sm"
          variant="outline"
          className="text-white/60 border-white/20"
          onClick={() => setShowAddSlot(!showAddSlot)}
          data-testid={`button-add-slot-${event.id}`}
        >
          <Plus className="w-3 h-3 mr-1" />
          Add Slot
        </Button>
      </div>

      {showAddSlot && (
        <div className="mb-4 p-4 border border-white/10 rounded-md">
          <Form {...slotForm}>
            <form onSubmit={slotForm.handleSubmit((v) => createSlotMutation.mutate(v))} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={slotForm.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Date</FormLabel>
                      <FormControl>
                        <Input {...field} type="date" className="bg-white/5 border-white/10 text-white" data-testid="input-slot-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={slotForm.control}
                  name="capacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Capacity</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" min={1} className="bg-white/5 border-white/10 text-white" data-testid="input-slot-capacity" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={slotForm.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Start Time</FormLabel>
                      <FormControl>
                        <Input {...field} type="time" className="bg-white/5 border-white/10 text-white" data-testid="input-slot-start" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={slotForm.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">End Time</FormLabel>
                      <FormControl>
                        <Input {...field} type="time" className="bg-white/5 border-white/10 text-white" data-testid="input-slot-end" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={createSlotMutation.isPending}
                className="bg-white text-black hover:bg-white/90"
                data-testid="button-save-slot"
              >
                {createSlotMutation.isPending ? "Saving..." : "Save Slot"}
              </Button>
            </form>
          </Form>
        </div>
      )}

      {isLoading ? (
        <Skeleton className="h-10 bg-neutral-900" />
      ) : slots.length === 0 ? (
        <p className="text-white/20 text-xs">No time slots yet. Add one above.</p>
      ) : (
        <div className="space-y-2">
          {slots.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center justify-between gap-4 px-3 py-2 border border-white/5 rounded-md flex-wrap"
              data-testid={`slot-row-${slot.id}`}
            >
              <div className="flex items-center gap-4 text-sm text-white/60 flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {slot.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {slot.startTime} - {slot.endTime}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {slot.bookedCount}/{slot.capacity} booked
                </Badge>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="text-white/30 hover:text-red-400"
                onClick={() => deleteSlotMutation.mutate(slot.id)}
                data-testid={`button-delete-slot-${slot.id}`}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PortfolioManager() {
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");
  const { toast } = useToast();

  const { data: items = [], isLoading } = useQuery<PortfolioItem[]>({
    queryKey: ["/api/admin/portfolio"],
  });

  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      setUploadedImageUrl(response.objectPath);
      toast({ title: "Image uploaded" });
    },
    onError: () => {
      toast({ title: "Upload failed", variant: "destructive" });
    },
  });

  const portfolioForm = useForm<PortfolioFormValues>({
    resolver: zodResolver(portfolioFormSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "photo",
      category: "Hyrox",
      featured: false,
      sortOrder: 0,
    },
  });

  const openCreateForm = () => {
    setEditingItem(null);
    setUploadedImageUrl("");
    portfolioForm.reset({
      title: "",
      description: "",
      type: "photo",
      category: "Hyrox",
      featured: false,
      sortOrder: 0,
    });
    setShowForm(true);
  };

  const openEditForm = (item: PortfolioItem) => {
    setEditingItem(item);
    setUploadedImageUrl(item.imageUrl);
    portfolioForm.reset({
      title: item.title,
      description: item.description || "",
      type: item.type,
      category: item.category,
      featured: item.featured || false,
      sortOrder: item.sortOrder || 0,
    });
    setShowForm(true);
  };

  const createMutation = useMutation({
    mutationFn: async (values: PortfolioFormValues) => {
      const res = await apiRequest("POST", "/api/admin/portfolio", {
        ...values,
        imageUrl: uploadedImageUrl,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setShowForm(false);
      portfolioForm.reset();
      setUploadedImageUrl("");
      toast({ title: "Portfolio item created" });
    },
    onError: () => {
      toast({ title: "Failed to create item", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (values: PortfolioFormValues) => {
      const res = await apiRequest("PUT", `/api/admin/portfolio/${editingItem!.id}`, {
        ...values,
        imageUrl: uploadedImageUrl,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setShowForm(false);
      setEditingItem(null);
      portfolioForm.reset();
      setUploadedImageUrl("");
      toast({ title: "Portfolio item updated" });
    },
    onError: () => {
      toast({ title: "Failed to update item", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/portfolio/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      toast({ title: "Portfolio item deleted" });
    },
  });

  const onSubmit = (values: PortfolioFormValues) => {
    if (!uploadedImageUrl) {
      toast({ title: "Please upload an image first", variant: "destructive" });
      return;
    }
    if (editingItem) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const categories = ["Hyrox", "Portrait", "Events", "Nature", "Commercial"];

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <h2 className="font-serif text-2xl text-white" data-testid="text-portfolio-admin-title">Portfolio</h2>
        <Button
          onClick={openCreateForm}
          className="bg-white text-black hover:bg-white/90"
          data-testid="button-add-portfolio"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Photo
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3] bg-neutral-900 rounded-md" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12">
          <Image className="w-10 h-10 text-white/20 mx-auto mb-3" />
          <p className="text-white/40 text-sm">No portfolio items yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative group rounded-md overflow-hidden border border-white/5"
              data-testid={`admin-portfolio-${item.id}`}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3">
                <div className="flex justify-end gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-white/70 hover:text-white"
                    onClick={() => openEditForm(item)}
                    data-testid={`button-edit-portfolio-${item.id}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-white/70 hover:text-red-400"
                    onClick={() => deleteMutation.mutate(item.id)}
                    data-testid={`button-delete-portfolio-${item.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div>
                  <p className="text-white/40 text-[10px] tracking-[0.2em] uppercase">{item.category}</p>
                  <p className="text-white text-sm font-medium">{item.title}</p>
                  {item.featured && (
                    <Star className="w-3 h-3 text-amber-400 mt-1" fill="currentColor" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="bg-neutral-950 border-neutral-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-white">
              {editingItem ? "Edit Portfolio Item" : "Add Portfolio Item"}
            </DialogTitle>
            <DialogDescription className="text-white/40 text-sm">
              {editingItem ? "Update the details and image below." : "Upload an image and fill in the details."}
            </DialogDescription>
          </DialogHeader>

          <div className="mb-4">
            <p className="text-white/50 text-xs tracking-wider uppercase mb-2">Image</p>
            {uploadedImageUrl ? (
              <div className="relative rounded-md overflow-hidden mb-2">
                <img
                  src={uploadedImageUrl}
                  alt="Preview"
                  className="w-full aspect-video object-cover"
                  data-testid="img-upload-preview"
                />
                <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                  <span className="text-white text-sm flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Replace Image
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                    data-testid="input-replace-image"
                  />
                </label>
              </div>
            ) : (
              <label
                className={`flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-md aspect-video cursor-pointer transition-colors ${
                  isUploading ? "opacity-50" : "hover:border-white/30"
                }`}
                data-testid="label-upload-area"
              >
                {isUploading ? (
                  <span className="text-white/40 text-sm">Uploading...</span>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-white/20 mb-2" />
                    <span className="text-white/40 text-sm">Click to upload image</span>
                    <span className="text-white/20 text-xs mt-1">JPG, PNG up to 10MB</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                  disabled={isUploading}
                  data-testid="input-upload-image"
                />
              </label>
            )}
          </div>

          <Form {...portfolioForm}>
            <form onSubmit={portfolioForm.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={portfolioForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/50 text-xs">Title</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-white/5 border-white/10 text-white" data-testid="input-portfolio-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={portfolioForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/50 text-xs">Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="bg-white/5 border-white/10 text-white resize-none" rows={2} data-testid="input-portfolio-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={portfolioForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-portfolio-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={portfolioForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-portfolio-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="photo">Photo</SelectItem>
                          <SelectItem value="video">Video</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={portfolioForm.control}
                  name="sortOrder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Sort Order</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" className="bg-white/5 border-white/10 text-white" data-testid="input-portfolio-sort" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={portfolioForm.control}
                  name="featured"
                  render={({ field }) => (
                    <FormItem className="flex flex-col justify-end">
                      <div className="flex items-center gap-2 h-9">
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="rounded border-white/20"
                          data-testid="checkbox-portfolio-featured"
                        />
                        <FormLabel className="text-white/50 text-xs mb-0">Featured</FormLabel>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="w-full bg-white text-black hover:bg-white/90"
                data-testid="button-save-portfolio"
              >
                {(createMutation.isPending || updateMutation.isPending)
                  ? "Saving..."
                  : editingItem
                  ? "Update Item"
                  : "Add Item"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"events" | "portfolio">("events");
  const [showEventForm, setShowEventForm] = useState(false);
  const [expandedEvent, setExpandedEvent] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/admin/events"],
  });

  const eventForm = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      coverImage: "",
      packageName: "",
      priceInCents: 29900,
      isActive: true,
      sortOrder: 0,
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (values: EventFormValues) => {
      const res = await apiRequest("POST", "/api/admin/events", values);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events"] });
      setShowEventForm(false);
      eventForm.reset();
      toast({ title: "Event created" });
    },
    onError: () => {
      toast({ title: "Failed to create event", variant: "destructive" });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: number) => {
      await apiRequest("DELETE", `/api/admin/events/${eventId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events"] });
      toast({ title: "Event deleted" });
    },
  });

  const toggleEventActive = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const res = await apiRequest("PUT", `/api/admin/events/${id}`, { isActive });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/events"] });
    },
  });

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20" data-testid="page-admin">
      <div className="px-6 md:px-10 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-4xl md:text-5xl tracking-wider mb-2" data-testid="text-admin-title">
            Admin
          </h1>
          <p className="text-white/40 text-sm">
            Manage your portfolio, events, and time slots.
          </p>
        </div>

        <div className="flex gap-1 mb-10 border-b border-white/10 pb-px">
          <button
            className={`px-5 py-3 text-sm tracking-wider transition-all duration-200 border-b-2 -mb-px ${
              activeTab === "events"
                ? "text-white border-white"
                : "text-white/40 border-transparent hover:text-white/60"
            }`}
            onClick={() => setActiveTab("events")}
            data-testid="tab-events"
          >
            Events
          </button>
          <button
            className={`px-5 py-3 text-sm tracking-wider transition-all duration-200 border-b-2 -mb-px ${
              activeTab === "portfolio"
                ? "text-white border-white"
                : "text-white/40 border-transparent hover:text-white/60"
            }`}
            onClick={() => setActiveTab("portfolio")}
            data-testid="tab-portfolio"
          >
            Portfolio
          </button>
        </div>

        {activeTab === "portfolio" ? (
          <PortfolioManager />
        ) : (
          <>
            <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
              <h2 className="font-serif text-2xl text-white">Events</h2>
              <Button
                onClick={() => setShowEventForm(true)}
                className="bg-white text-black hover:bg-white/90"
                data-testid="button-create-event"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Event
              </Button>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 bg-neutral-900 rounded-md" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-20">
                <Calendar className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <h3 className="font-serif text-2xl text-white/60 mb-2">No Events Yet</h3>
                <p className="text-white/30 text-sm mb-6">
                  Create your first event to start accepting bookings.
                </p>
                <Button
                  onClick={() => setShowEventForm(true)}
                  className="bg-white text-black hover:bg-white/90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Event
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="border border-white/10 rounded-md overflow-hidden"
                    data-testid={`admin-event-${event.id}`}
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1 flex-wrap">
                            <h3 className="font-serif text-xl text-white">{event.title}</h3>
                            <Badge
                              variant={event.isActive ? "default" : "secondary"}
                              className="text-xs cursor-pointer"
                              onClick={() => toggleEventActive.mutate({ id: event.id, isActive: !event.isActive })}
                              data-testid={`badge-active-${event.id}`}
                            >
                              {event.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          <p className="text-white/40 text-sm mb-3 line-clamp-1">{event.description}</p>
                          <div className="flex items-center gap-4 text-white/30 text-xs flex-wrap">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {event.location}
                            </span>
                            <span>{event.packageName}</span>
                            <span>${(event.priceInCents / 100).toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-white/30"
                            onClick={() => setExpandedEvent(expandedEvent === event.id ? null : event.id)}
                            data-testid={`button-expand-${event.id}`}
                          >
                            {expandedEvent === event.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-white/30 hover:text-red-400"
                            onClick={() => deleteEventMutation.mutate(event.id)}
                            data-testid={`button-delete-event-${event.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {expandedEvent === event.id && <SlotManager event={event} />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Dialog open={showEventForm} onOpenChange={setShowEventForm}>
        <DialogContent className="bg-neutral-950 border-neutral-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-white">
              Create Event
            </DialogTitle>
            <DialogDescription className="text-white/40 text-sm">
              Set up a new bookable event with pricing and location.
            </DialogDescription>
          </DialogHeader>

          <Form {...eventForm}>
            <form onSubmit={eventForm.handleSubmit((v) => createEventMutation.mutate(v))} className="space-y-4">
              <FormField
                control={eventForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/50 text-xs">Event Title</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="Hyrox Berlin 2026" data-testid="input-event-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={eventForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/50 text-xs">Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="bg-white/5 border-white/10 text-white resize-none" rows={3} data-testid="input-event-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={eventForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Location</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="Berlin, Germany" data-testid="input-event-location" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={eventForm.control}
                  name="packageName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Package Name</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="Race Day Coverage" data-testid="input-event-package" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={eventForm.control}
                  name="priceInCents"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Price (cents)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" min={100} className="bg-white/5 border-white/10 text-white" data-testid="input-event-price" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={eventForm.control}
                  name="coverImage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs">Cover Image URL</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="/images/portfolio-1.png" data-testid="input-event-cover" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                disabled={createEventMutation.isPending}
                className="w-full bg-white text-black hover:bg-white/90"
                data-testid="button-save-event"
              >
                {createEventMutation.isPending ? "Creating..." : "Create Event"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
