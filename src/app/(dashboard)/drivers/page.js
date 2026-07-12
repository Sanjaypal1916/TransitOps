"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { driverSchema } from "@/validators/schemas";
import { AppHeader } from "@/components/layout/app-header";
import { SearchInput } from "@/components/shared/search-input";
import { Pagination } from "@/components/shared/pagination";
import { DriverStatusBadge } from "@/components/shared/status-badges";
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
import { DRIVER_STATUS, DRIVER_STATUS_LABELS } from "@/lib/constants";
import { Pencil, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function DriversPage() {
  const [data, setData] = useState({ data: [], totalPages: 1 });
  const [expiring, setExpiring] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const form = useForm({
    resolver: zodResolver(driverSchema),
    defaultValues: {
      name: "",
      licenseNumber: "",
      licenseCategory: "CDL-A",
      licenseExpiry: new Date(),
      contactNumber: "",
      safetyScore: 100,
      status: "AVAILABLE",
    },
  });

  const fetchDrivers = useCallback(async () => {
    const params = new URLSearchParams({ page, search, status: statusFilter });
    const [res, expRes] = await Promise.all([
      fetch(`/api/drivers?${params}`),
      fetch("/api/drivers?expiring=true&days=30"),
    ]);
    setData(await res.json());
    const expData = await expRes.json();
    setExpiring(expData.data || []);
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const openCreate = () => {
    setEditing(null);
    form.reset({
      name: "",
      licenseNumber: "",
      licenseCategory: "CDL-A",
      licenseExpiry: new Date(),
      contactNumber: "",
      safetyScore: 100,
      status: "AVAILABLE",
    });
    setOpen(true);
  };

  const openEdit = (driver) => {
    setEditing(driver);
    form.reset({
      ...driver,
      licenseExpiry: new Date(driver.licenseExpiry),
    });
    setOpen(true);
  };

  const onSubmit = async (values) => {
    const url = editing ? `/api/drivers/${editing.id}` : "/api/drivers";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = await res.json();
    if (!res.ok) {
      toast.error(result.error || "Failed to save driver");
      return;
    }
    toast.success(editing ? "Driver updated" : "Driver created");
    setOpen(false);
    fetchDrivers();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this driver?")) return;
    const res = await fetch(`/api/drivers/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete driver");
      return;
    }
    toast.success("Driver deleted");
    fetchDrivers();
  };

  return (
    <>
      <AppHeader title="Drivers & Safety Profiles" showCreate onCreate={openCreate} />
      <main className="flex-1 overflow-auto p-6 space-y-4">
        {expiring.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {expiring.map((d) => (
                <span key={d.id} className="block">
                  Driver license expiring soon for {d.name} (
                  {format(new Date(d.licenseExpiry), "MMM d, yyyy")})
                </span>
              ))}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Driver Registry</CardTitle>
              <div className="flex flex-wrap gap-3">
                <SearchInput value={search} onChange={setSearch} placeholder="Search drivers..." />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Status</SelectItem>
                    {Object.entries(DRIVER_STATUS).map(([k, v]) => (
                      <SelectItem key={k} value={v}>
                        {DRIVER_STATUS_LABELS[v]}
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
                  <TableHead>Name</TableHead>
                  <TableHead>License</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Safety Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data?.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.name}</TableCell>
                    <TableCell>{d.licenseNumber}</TableCell>
                    <TableCell>{d.licenseCategory}</TableCell>
                    <TableCell>{format(new Date(d.licenseExpiry), "MMM d, yyyy")}</TableCell>
                    <TableCell>{d.contactNumber}</TableCell>
                    <TableCell>{d.safetyScore}%</TableCell>
                    <TableCell>
                      <DriverStatusBadge status={d.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(d)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(d.id)}>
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
            <DialogTitle>{editing ? "Edit Driver" : "Add Driver"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-2">
                <Label>License Number</Label>
                <Input {...form.register("licenseNumber")} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input {...form.register("licenseCategory")} />
              </div>
              <div className="space-y-2">
                <Label>License Expiry</Label>
                <Input
                  type="date"
                  {...form.register("licenseExpiry", { valueAsDate: true })}
                />
              </div>
              <div className="space-y-2">
                <Label>Contact</Label>
                <Input {...form.register("contactNumber")} />
              </div>
              <div className="space-y-2">
                <Label>Safety Score</Label>
                <Input type="number" {...form.register("safetyScore")} />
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
                    {Object.entries(DRIVER_STATUS).map(([k, v]) => (
                      <SelectItem key={k} value={v}>
                        {DRIVER_STATUS_LABELS[v]}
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
