"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tripSchema } from "@/validators/schemas";
import { AppHeader } from "@/components/layout/app-header";
import { SearchInput } from "@/components/shared/search-input";
import { Pagination } from "@/components/shared/pagination";
import { TripStatusBadge } from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TRIP_STATUS, TRIP_STATUS_LABELS } from "@/lib/constants";
import { Pencil, Trash2, Send, CheckCircle, XCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { toast } from "sonner";

const steps = ["DRAFT", "DISPATCHED", "COMPLETED"];

export default function TripsPage() {
  const [data, setData] = useState({ data: [], totalPages: 1 });
  const [lookup, setLookup] = useState({ vehicles: [], drivers: [] });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");

  const form = useForm({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      source: "",
      destination: "",
      vehicleId: "",
      driverId: "",
      cargoWeight: 0,
      plannedDistance: 0,
      revenue: 0,
      status: "DRAFT",
    },
  });

  const fetchTrips = useCallback(async () => {
    const params = new URLSearchParams({ page, search, status: statusFilter });
    const res = await fetch(`/api/trips?${params}`);
    setData(await res.json());
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchTrips();
    fetch("/api/lookup").then((r) => r.json()).then(setLookup);
  }, [fetchTrips]);

  const openCreate = () => {
    setEditing(null);
    setFormError("");
    form.reset({
      source: "",
      destination: "",
      vehicleId: "",
      driverId: "",
      cargoWeight: 0,
      plannedDistance: 0,
      revenue: 0,
      status: "DRAFT",
    });
    setOpen(true);
  };

  const openEdit = (trip) => {
    setEditing(trip);
    setFormError("");
    form.reset({
      ...trip,
      vehicleId: trip.vehicleId || "",
      driverId: trip.driverId || "",
    });
    setOpen(true);
  };

  const onSubmit = async (values) => {
    setFormError("");
    const payload = {
      ...values,
      vehicleId: values.vehicleId || null,
      driverId: values.driverId || null,
    };
    const url = editing ? `/api/trips/${editing.id}` : "/api/trips";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (!res.ok) {
      setFormError(result.error || "Failed to save trip");
      toast.error(result.error || "Failed to save trip");
      return;
    }
    toast.success(editing ? "Trip updated" : "Trip created");
    setOpen(false);
    fetchTrips();
    fetch("/api/lookup").then((r) => r.json()).then(setLookup);
  };

  const updateStatus = async (trip, status) => {
    const res = await fetch(`/api/trips/${trip.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const result = await res.json();
    if (!res.ok) {
      toast.error(result.error || "Status update failed");
      return;
    }
    toast.success(`Trip ${TRIP_STATUS_LABELS[status].toLowerCase()}`);
    fetchTrips();
    fetch("/api/lookup").then((r) => r.json()).then(setLookup);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this trip?")) return;
    await fetch(`/api/trips/${id}`, { method: "DELETE" });
    toast.success("Trip deleted");
    fetchTrips();
  };

  const selectedVehicle = lookup.vehicles.find((v) => v.id === form.watch("vehicleId"));
  const cargoWeight = form.watch("cargoWeight");

  return (
    <>
      <AppHeader title="Trip Dispatcher" showCreate onCreate={openCreate} />
      <main className="flex-1 overflow-auto p-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Trip Management</CardTitle>
              <div className="flex flex-wrap gap-3">
                <SearchInput value={search} onChange={setSearch} placeholder="Search trips..." />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Status</SelectItem>
                    {Object.entries(TRIP_STATUS).map(([k, v]) => (
                      <SelectItem key={k} value={v}>
                        {TRIP_STATUS_LABELS[v]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Route</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Distance</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data?.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">
                      {t.source} → {t.destination}
                    </TableCell>
                    <TableCell>{t.vehicle?.registrationNo || "—"}</TableCell>
                    <TableCell>{t.driver?.name || "—"}</TableCell>
                    <TableCell>{t.cargoWeight}t</TableCell>
                    <TableCell>{t.plannedDistance} km</TableCell>
                    <TableCell>{formatCurrency(t.revenue)}</TableCell>
                    <TableCell>
                      <TripStatusBadge status={t.status} />
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      {t.status === "DRAFT" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Dispatch"
                          onClick={() => updateStatus(t, "DISPATCHED")}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      )}
                      {t.status === "DISPATCHED" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Complete"
                            onClick={() => updateStatus(t, "COMPLETED")}
                          >
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Cancel"
                            onClick={() => updateStatus(t, "CANCELLED")}
                          >
                            <XCircle className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination page={page} totalPages={data.totalPages || 1} onPageChange={setPage} />
          </CardContent>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Trip" : "Create Trip"}</DialogTitle>
          </DialogHeader>
          <div className="mb-4 flex gap-2">
            {steps.map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                    form.watch("status") === step ||
                    (step === "DRAFT" && !editing) ||
                    steps.indexOf(form.watch("status")) >= i
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i + 1}
                </div>
                <span className="text-sm">{TRIP_STATUS_LABELS[step]}</span>
                {i < steps.length - 1 && <div className="h-px w-8 bg-border" />}
              </div>
            ))}
          </div>
          {formError && (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Source</Label>
                  <Input {...form.register("source")} />
                </div>
                <div className="space-y-2">
                  <Label>Destination</Label>
                  <Input {...form.register("destination")} />
                </div>
                <div className="space-y-2">
                  <Label>Vehicle</Label>
                  <Select
                    value={form.watch("vehicleId") || ""}
                    onValueChange={(v) => form.setValue("vehicleId", v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      {lookup.vehicles.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.registrationNo} - {v.name} ({v.maxLoadCapacity}t)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Driver</Label>
                  <Select
                    value={form.watch("driverId") || ""}
                    onValueChange={(v) => form.setValue("driverId", v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select driver" />
                    </SelectTrigger>
                    <SelectContent>
                      {lookup.drivers.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name} ({d.licenseNumber})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Cargo Weight (t)</Label>
                  <Input type="number" step="0.1" {...form.register("cargoWeight")} />
                  {selectedVehicle && cargoWeight > selectedVehicle.maxLoadCapacity && (
                    <p className="text-sm text-destructive">
                      Cargo weight ({cargoWeight}t) exceeds vehicle capacity (
                      {selectedVehicle.maxLoadCapacity}t)
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Planned Distance (km)</Label>
                  <Input type="number" {...form.register("plannedDistance")} />
                </div>
                <div className="space-y-2">
                  <Label>Revenue ($)</Label>
                  <Input type="number" {...form.register("revenue")} />
                </div>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Trip Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p>
                    <span className="text-muted-foreground">Route:</span>{" "}
                    {form.watch("source") || "—"} → {form.watch("destination") || "—"}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Vehicle:</span>{" "}
                    {selectedVehicle?.registrationNo || "Not selected"}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Cargo:</span>{" "}
                    {form.watch("cargoWeight") || 0}t /{" "}
                    {selectedVehicle?.maxLoadCapacity || "—"}t capacity
                  </p>
                  <p>
                    <span className="text-muted-foreground">Distance:</span>{" "}
                    {form.watch("plannedDistance") || 0} km
                  </p>
                  <p>
                    <span className="text-muted-foreground">Revenue:</span> $
                    {form.watch("revenue") || 0}
                  </p>
                </CardContent>
              </Card>
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Update" : "Create Draft"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
