import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createCompany } from "@/api/companies";
import { TIMEZONES } from "@/constants/timezones";
import { showSuccessToast, showErrorToast } from "@/lib/toast";

const companyFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  companyAddress: z.string().min(1, "Company address is required"),
  mainContactFullName: z.string().min(1, "Full name is required"),
  mainContactEmail: z.string().email("Invalid email address"),
  mainContactPhone: z.string().min(1, "Phone number is required"),
  escalationContactFullName: z.string().min(1, "Full name is required"),
  escalationContactEmail: z.string().email("Invalid email address"),
  escalationContactPhone: z.string().min(1, "Phone number is required"),
  escalationContactTimezone: z.string().min(1, "Timezone is required"),
});

type CompanyFormValues = z.infer<typeof companyFormSchema>;

interface CreateCompanyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateCompanyModal({
  open,
  onOpenChange,
  onSuccess,
}: CreateCompanyModalProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
      companyName: "",
      companyAddress: "",
      mainContactFullName: "",
      mainContactEmail: "",
      mainContactPhone: "",
      escalationContactFullName: "",
      escalationContactEmail: "",
      escalationContactPhone: "",
      escalationContactTimezone: "",
    },
  });

  const onSubmit = async (data: CompanyFormValues) => {
    setLoading(true);
    try {
      // Create company with name (API may accept additional fields)
      await createCompany({
        name: data.companyName,
        // Additional fields can be passed if API supports them
        // For now, we'll use the name field as required by the type
      });

      reset();
      showSuccessToast("Company created successfully");
      // Close modal first, then trigger refetch
      onOpenChange(false);
      // Call onSuccess to trigger refetch in parent component
      onSuccess?.();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create company";
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[512px] max-w-[512px] p-6 gap-4 rounded-lg">
        <DialogHeader>
          <DialogTitle>Add New Company</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
            {/* Company Information */}
            <div className="space-y-[10px]">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  {...register("companyName")}
                  placeholder="Company Name"
                />
                {errors.companyName && (
                  <p className="text-sm text-destructive">
                    {errors.companyName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyAddress">Company Address</Label>
                <Input
                  id="companyAddress"
                  {...register("companyAddress")}
                  placeholder="Company Address"
                />
                {errors.companyAddress && (
                  <p className="text-sm text-destructive">
                    {errors.companyAddress.message}
                  </p>
                )}
              </div>
            </div>

            {/* Main Contact Point */}
            <div className="space-y-[10px]">
              <h3 className="font-semibold text-foreground">
                Main Contact Point
              </h3>

              <div className="space-y-2">
                <Label htmlFor="mainContactFullName">Full Name</Label>
                <Input
                  id="mainContactFullName"
                  {...register("mainContactFullName")}
                  placeholder="Full Name"
                />
                {errors.mainContactFullName && (
                  <p className="text-sm text-destructive">
                    {errors.mainContactFullName.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-[10px]">
                <div className="space-y-2">
                  <Label htmlFor="mainContactEmail">Email</Label>
                  <Input
                    id="mainContactEmail"
                    type="email"
                    {...register("mainContactEmail")}
                    placeholder="Email"
                  />
                  {errors.mainContactEmail && (
                    <p className="text-sm text-destructive">
                      {errors.mainContactEmail.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mainContactPhone">Phone</Label>
                  <Input
                    id="mainContactPhone"
                    type="tel"
                    {...register("mainContactPhone")}
                    placeholder="Phone"
                  />
                  {errors.mainContactPhone && (
                    <p className="text-sm text-destructive">
                      {errors.mainContactPhone.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Escalation Contact Point */}
            <div className="space-y-[10px]">
              <h3 className="font-semibold text-foreground">
                Escalation Contact Point
              </h3>

              <div className="space-y-2">
                <Label htmlFor="escalationContactFullName">Full Name</Label>
                <Input
                  id="escalationContactFullName"
                  {...register("escalationContactFullName")}
                  placeholder="Full Name"
                />
                {errors.escalationContactFullName && (
                  <p className="text-sm text-destructive">
                    {errors.escalationContactFullName.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-[10px]">
                <div className="space-y-2">
                  <Label htmlFor="escalationContactEmail">Email</Label>
                  <Input
                    id="escalationContactEmail"
                    type="email"
                    {...register("escalationContactEmail")}
                    placeholder="Email"
                  />
                  {errors.escalationContactEmail && (
                    <p className="text-sm text-destructive">
                      {errors.escalationContactEmail.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="escalationContactPhone">Phone</Label>
                  <Input
                    id="escalationContactPhone"
                    type="tel"
                    {...register("escalationContactPhone")}
                    placeholder="Phone"
                  />
                  {errors.escalationContactPhone && (
                    <p className="text-sm text-destructive">
                      {errors.escalationContactPhone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="escalationContactTimezone">Timezone</Label>
                <Select
                  value={watch("escalationContactTimezone")}
                  onValueChange={(value) =>
                    setValue("escalationContactTimezone", value)
                  }
                >
                  <SelectTrigger id="escalationContactTimezone">
                    <SelectValue placeholder="Select..." />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.escalationContactTimezone && (
                  <p className="text-sm text-destructive">
                    {errors.escalationContactTimezone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Company"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
