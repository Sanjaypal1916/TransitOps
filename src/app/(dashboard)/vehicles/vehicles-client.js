"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { vehicleSchema } from "@/validators/schemas";
import { AppHeader } from "@/components/layout/app-header";
import { SearchInput } from "@/components/shared/search-input";
import { Pagination } from "@/components/shared/pagination";
import { VehicleStatusBadge } from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { VEHICLE_STATUS, VEHICLE_STATUS_LABELS } from "@/lib/constants";
import { formatCurrency, formatNumber } from "@/lib/format";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function VehiclesClient({ initialData }) {
  const [data, setData] = useState(initialData);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const skipFetch = useRef(true);

  const form = useForm({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      registrationNo: "",
      name: "",
      type: "",
      maxLoadCapacity: 0,
      odometer: 0,
      acquisitionCost: 0,
      status: "AVAILABLE",
    },
  });

  const fetchVehicles = useCallback(async () => {
    const params = new URLSearchParams({ page, search, status: statusFilter });
    const res = await fetch(`/api/vehicles?${params}`);
    setData(await res.json());
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (skipFetch.current && page === 1 && !search && !statusFilter) {
      skipFetch.current = false;
      return;
    }
    fetchVehicles();
  }, [fetchVehicles, page, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    form.reset({
      registrationNo: "",
      name: "",
      type: "Heavy Truck",
      maxLoadCapacity: 20,
      odometer: 0,
      acquisitionCost: 0,
      status: "AVAILABLE",
    });
    setOpen(true);
  };

  const openEdit = (vehicle) => {
    setEditing(vehicle);
    form.reset(vehicle);
    setOpen(true);
  };

  const onSubmit = async (values) => {
    const url = editing ? `/api/vehicles/${editing.id}` : "/api/vehicles";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = await res.json();
    if (!res.ok) {
      toast.error(result.error || "Failed to save vehicle");
      return;
    }
    toast.success(editing ? "Vehicle updated" : "Vehicle created");
    setOpen(false);
    fetchVehicles();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this vehicle?")) return;
    const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete vehicle");
      return;
    }
    toast.success("Vehicle deleted");
    fetchVehicles();
  };

  return (
    <>
      <AppHeader title="Vehicle Registry" showCreate onCreate={openCreate} />
      <main className="flex-1 overflow-auto p-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Fleet Vehicles</CardTitle>
              <div className="flex flex-wrap gap-3">
                <SearchInput value={search} onChange={setSearch} placeholder="Search vehicles..." />
                <Select value={statusFilter || "ALL"} onValueChange={(v) => setStatusFilter(v === "ALL" ? "" : v)}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    {Object.entries(VEHICLE_STATUS).map(([k, v]) => (
                      <SelectItem key={k} value={v}>
                        {VEHICLE_STATUS_LABELS[v]}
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
                  <TableHead>Reg Number</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Max Load</TableHead>
                  <TableHead>Odometer</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data?.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">{v.registrationNo}</TableCell>
                    <TableCell>{v.name}</TableCell>
                    <TableCell>{v.type}</TableCell>
                    <TableCell>{v.maxLoadCapacity}t</TableCell>
                    <TableCell>{formatNumber(v.odometer)} km</TableCell>
                    <TableCell>{formatCurrency(v.acquisitionCost)}</TableCell>
                    <TableCell>
                      <VehicleStatusBadge status={v.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(v)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(v.id)}>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Vehicle" : "Add Vehicle"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Registration No</Label>
                <Input {...form.register("registrationNo")} />
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Input {...form.register("type")} />
              </div>
              <div className="space-y-2">
                <Label>Max Load (t)</Label>
                <Input type="number" step="0.1" {...form.register("maxLoadCapacity")} />
              </div>
              <div className="space-y-2">
                <Label>Odometer (km)</Label>
                <Input type="number" {...form.register("odometer")} />
              </div>
              <div className="space-y-2">
                <Label>Acquisition Cost</Label>
                <Input type="number" {...form.register("acquisitionCost")} />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Status</Label>
                <Select
                  value={form.watch("status")}
                  onValueChange={(v) => form.setValue("status", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(VEHICLE_STATUS).map(([k, v]) => (
                      <SelectItem key={k} value={v}>
                        {VEHICLE_STATUS_LABELS[v]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Update" : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
