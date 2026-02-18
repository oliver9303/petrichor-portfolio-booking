import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Calendar, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

const bookingFormSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  eventDate: z.string().min(1, "Event date is required"),
  eventType: z.string().min(1, "Please select an event type"),
  packageName: z.string().min(1, "Please select a package"),
  notes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

interface PackageInfo {
  name: string;
  price: number;
  description: string;
  features: string[];
  popular?: boolean;
}

const packages: PackageInfo[] = [
  {
    name: "Essential",
    price: 299,
    description: "Perfect for smaller events and race day coverage.",
    features: [
      "2 hours of coverage",
      "50 edited photos",
      "Online gallery",
      "Digital delivery",
      "1 photographer",
    ],
  },
  {
    name: "Professional",
    price: 599,
    description: "Complete coverage with photo and video for most events.",
    features: [
      "4 hours of coverage",
      "100 edited photos",
      "Highlight video (3-5 min)",
      "Online gallery",
      "Digital delivery",
      "2 photographers",
    ],
    popular: true,
  },
  {
    name: "Premium",
    price: 999,
    description: "The full experience for major events and productions.",
    features: [
      "8 hours of coverage",
      "200+ edited photos",
      "Full video edit (8-12 min)",
      "Behind-the-scenes footage",
      "Online gallery",
      "Prints included",
      "Full production crew",
    ],
  },
];

const eventTypes = [
  "Hyrox Race",
  "Trail Race",
  "Corporate Event",
  "Wedding",
  "Portrait Session",
  "Brand Shoot",
  "Other",
];

export default function BookingSection() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      eventDate: "",
      eventType: "",
      packageName: "",
      notes: "",
    },
  });

  const openBookingDialog = (packageName: string) => {
    form.setValue("packageName", packageName);
    setDialogOpen(true);
  };

  const onSubmit = async (data: BookingFormValues) => {
    setSubmitting(true);
    try {
      const response = await apiRequest("POST", "/api/bookings", data);
      const result = await response.json();

      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      } else {
        toast({
          title: "Booking submitted",
          description: "We'll be in touch shortly to confirm your booking.",
        });
        setDialogOpen(false);
        form.reset();
      }
    } catch (error: any) {
      toast({
        title: "Something went wrong",
        description: error.message || "Please try again or contact us directly.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="py-24 md:py-32 px-6" data-testid="section-booking">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-serif text-4xl md:text-5xl mb-4" data-testid="text-booking-title">
            Booking
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-sm leading-relaxed">
            Secure your coverage for upcoming Hyrox races, events, and productions. Choose a
            package and book with a prepayment to reserve your date.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
          {packages.map((pkg, index) => (
            <motion.div
              key={pkg.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                className={`relative overflow-visible h-full flex flex-col ${
                  pkg.popular ? "border-primary" : ""
                }`}
                data-testid={`card-package-${pkg.name.toLowerCase()}`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs tracking-[0.1em] uppercase font-medium px-4 py-1 rounded-md">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardContent className="p-6 flex flex-col flex-1">
                  <h3 className="font-serif text-2xl mb-1">{pkg.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{pkg.description}</p>
                  <div className="mb-6">
                    <span className="font-serif text-4xl">${pkg.price}</span>
                    <span className="text-muted-foreground text-sm ml-1">/event</span>
                  </div>
                  <ul className="space-y-3 mb-8 flex-1">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm">
                        <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={pkg.popular ? "default" : "outline"}
                    className="w-full"
                    onClick={() => openBookingDialog(pkg.name)}
                    data-testid={`button-book-${pkg.name.toLowerCase()}`}
                  >
                    Book Now
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <p className="text-muted-foreground text-sm">
            Need a custom package? Get in touch at{" "}
            <a
              href="mailto:hello@petrichorstudios.com"
              className="text-primary underline underline-offset-4"
              data-testid="link-email-contact"
            >
              hello@petrichorstudios.com
            </a>
          </p>
        </motion.div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" data-testid="dialog-booking-form">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Book Your Session</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your name" {...field} data-testid="input-name" />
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
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="your@email.com"
                        {...field}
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
                    <FormLabel>Phone (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="+46 70 123 45 67" {...field} data-testid="input-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="eventDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Date</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type="date" {...field} data-testid="input-event-date" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="eventType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-event-type">
                          <SelectValue placeholder="Select event type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {eventTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="packageName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Package</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-package">
                          <SelectValue placeholder="Select a package" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {packages.map((pkg) => (
                          <SelectItem key={pkg.name} value={pkg.name}>
                            {pkg.name} &mdash; ${pkg.price}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tell us about your event, special requirements, etc."
                        className="resize-none"
                        rows={3}
                        {...field}
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full"
                disabled={submitting}
                data-testid="button-submit-booking"
              >
                {submitting ? "Processing..." : "Book & Pay"}
                {!submitting && <ArrowRight className="w-4 h-4 ml-1" />}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
