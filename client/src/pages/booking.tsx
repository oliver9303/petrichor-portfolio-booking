import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Calendar, Clock, MapPin, ArrowRight, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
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
import type { Event, EventTimeSlot } from "@shared/schema";

const bookingFormSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  notes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export default function BookingPage() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<EventTimeSlot | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { toast } = useToast();

  const searchParams = new URLSearchParams(window.location.search);
  const bookingStatus = searchParams.get("status");

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const { data: slots = [], isLoading: slotsLoading } = useQuery<EventTimeSlot[]>({
    queryKey: ["/api/events", selectedEvent?.id, "slots"],
    queryFn: async () => {
      if (!selectedEvent) return [];
      const res = await fetch(`/api/events/${selectedEvent.id}/slots`);
      return res.json();
    },
    enabled: !!selectedEvent,
  });

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      notes: "",
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (values: BookingFormValues) => {
      const res = await apiRequest("POST", "/api/bookings", {
        ...values,
        eventId: selectedEvent!.id,
        slotId: selectedSlot!.id,
        packageName: selectedEvent!.packageName,
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast({
          title: "Booking Confirmed",
          description: "Your session has been booked successfully.",
        });
        setShowForm(false);
        setSelectedSlot(null);
        setSelectedEvent(null);
        form.reset();
      }
    },
    onError: () => {
      toast({
        title: "Booking Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: BookingFormValues) => {
    bookingMutation.mutate(values);
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
  };

  const groupSlotsByDate = (slots: EventTimeSlot[]) => {
    const groups: Record<string, EventTimeSlot[]> = {};
    for (const slot of slots) {
      if (!groups[slot.date]) groups[slot.date] = [];
      groups[slot.date].push(slot);
    }
    return groups;
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20" data-testid="page-booking">
      <div className="px-6 md:px-10 max-w-5xl mx-auto">
        {bookingStatus === "success" && (
          <div className="mb-10 p-6 bg-emerald-950/50 border border-emerald-800/50 rounded-md" data-testid="booking-success">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <Check className="w-4 h-4 text-emerald-400" />
              </div>
              <h3 className="font-serif text-xl text-emerald-300">Booking Confirmed</h3>
            </div>
            <p className="text-emerald-400/60 text-sm ml-11">
              Your payment was successful. We'll send you a confirmation email shortly.
            </p>
          </div>
        )}

        <div className="mb-16">
          <h1 className="font-serif text-4xl md:text-6xl tracking-wider mb-4" data-testid="text-booking-title">
            Book a Session
          </h1>
          <p className="text-white/40 text-sm max-w-lg leading-relaxed">
            Choose from our upcoming events and available time slots to book your coverage.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 bg-neutral-900 rounded-md" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <h3 className="font-serif text-2xl text-white/60 mb-2">No Events Available</h3>
            <p className="text-white/30 text-sm">
              Check back soon for upcoming events and booking opportunities.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event.id}
                className={`group relative rounded-md overflow-hidden border transition-all duration-300 cursor-pointer ${
                  selectedEvent?.id === event.id
                    ? "border-white/30 bg-white/5"
                    : "border-white/10 hover:border-white/20"
                }`}
                onClick={() => {
                  setSelectedEvent(selectedEvent?.id === event.id ? null : event);
                  setSelectedSlot(null);
                }}
                data-testid={`card-event-${event.id}`}
              >
                <div className="flex flex-col md:flex-row">
                  {event.coverImage && (
                    <div className="md:w-64 h-48 md:h-auto flex-shrink-0">
                      <img src={event.coverImage} alt={event.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1">
                        <p className="text-white/30 text-[10px] tracking-[0.3em] uppercase mb-2">
                          {event.packageName}
                        </p>
                        <h3 className="font-serif text-xl md:text-2xl text-white mb-3">{event.title}</h3>
                        <p className="text-white/40 text-sm leading-relaxed mb-4 line-clamp-2">
                          {event.description}
                        </p>
                        <div className="flex items-center gap-4 text-white/30 text-xs flex-wrap">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {event.location}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-serif text-2xl text-white">{formatPrice(event.priceInCents)}</p>
                        <p className="text-white/30 text-xs mt-1">per booking</p>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedEvent?.id === event.id && (
                  <div className="border-t border-white/10 p-6" onClick={(e) => e.stopPropagation()}>
                    <h4 className="text-white/60 text-xs tracking-[0.2em] uppercase mb-4">Available Time Slots</h4>

                    {slotsLoading ? (
                      <div className="flex gap-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <Skeleton key={i} className="h-16 w-32 bg-neutral-900 rounded-md" />
                        ))}
                      </div>
                    ) : slots.length === 0 ? (
                      <p className="text-white/30 text-sm">No available time slots for this event.</p>
                    ) : (
                      <div className="space-y-6">
                        {Object.entries(groupSlotsByDate(slots)).map(([date, dateSlots]) => (
                          <div key={date}>
                            <p className="text-white/50 text-xs mb-3 flex items-center gap-2">
                              <Calendar className="w-3 h-3" />
                              {new Date(date + "T00:00:00").toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </p>
                            <div className="flex gap-2 flex-wrap">
                              {dateSlots.map((slot) => {
                                const remaining = slot.capacity - slot.bookedCount;
                                return (
                                  <button
                                    key={slot.id}
                                    onClick={() => {
                                      setSelectedSlot(selectedSlot?.id === slot.id ? null : slot);
                                    }}
                                    className={`px-4 py-3 rounded-md border text-sm transition-all duration-200 ${
                                      selectedSlot?.id === slot.id
                                        ? "border-white bg-white text-black"
                                        : "border-white/10 hover:border-white/30 text-white/70"
                                    }`}
                                    data-testid={`button-slot-${slot.id}`}
                                  >
                                    <span className="flex items-center gap-2">
                                      <Clock className="w-3 h-3" />
                                      {slot.startTime} - {slot.endTime}
                                    </span>
                                    <span className={`text-[10px] mt-1 block ${
                                      remaining <= 2 ? "text-amber-400" : selectedSlot?.id === slot.id ? "text-black/50" : "text-white/30"
                                    }`}>
                                      {remaining} spot{remaining !== 1 ? "s" : ""} left
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}

                        {selectedSlot && (
                          <Button
                            onClick={() => setShowForm(true)}
                            className="mt-4 bg-white text-black hover:bg-white/90 rounded-md"
                            data-testid="button-continue-booking"
                          >
                            Continue Booking
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="bg-neutral-950 border-neutral-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-white" data-testid="text-form-title">
              Complete Your Booking
            </DialogTitle>
          </DialogHeader>

          {selectedEvent && selectedSlot && (
            <div className="border border-white/10 rounded-md p-4 mb-4">
              <p className="font-serif text-lg text-white">{selectedEvent.title}</p>
              <p className="text-white/40 text-xs mt-1">
                {new Date(selectedSlot.date + "T00:00:00").toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })} &middot; {selectedSlot.startTime} - {selectedSlot.endTime}
              </p>
              <p className="text-white/60 text-sm mt-2 font-medium">
                {formatPrice(selectedEvent.priceInCents)}
              </p>
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/60 text-xs tracking-wider uppercase">Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className="bg-white/5 border-white/10 text-white focus:border-white/30"
                        data-testid="input-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/60 text-xs tracking-wider uppercase">Email</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        className="bg-white/5 border-white/10 text-white focus:border-white/30"
                        data-testid="input-email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/60 text-xs tracking-wider uppercase">Phone (optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className="bg-white/5 border-white/10 text-white focus:border-white/30"
                        data-testid="input-phone"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/60 text-xs tracking-wider uppercase">Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        className="bg-white/5 border-white/10 text-white focus:border-white/30 resize-none"
                        rows={3}
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={bookingMutation.isPending}
                className="w-full bg-white text-black hover:bg-white/90 rounded-md"
                data-testid="button-submit-booking"
              >
                {bookingMutation.isPending ? "Processing..." : "Proceed to Payment"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
