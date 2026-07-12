"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { maintenanceSchema } from "@/validators/schemas";
import { AppHeader } from "@/components/layout/app-header";
import { Pagination } from "@/components/shared/pagination";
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
import { Textarea } from "@/components/ui/textarea";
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
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency, formatDate } from "@/lib/format";

export default function MaintenancePage() {
  const [data, setData] = useState({ data: [], totalPages: 1 });
  const [vehicles, setVehicles] = useState([]);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      vehicleId: "",
      maintenanceType: "",
      description: "",
      estimatedCost: 0,
    },
  });

  const fetchData = useCallback(async () => {
    const [res, vRes] = await Promise.all([
      fetch(`/api/maintenance?page=${page}`),
      fetch("/api/vehicles?limit=100"),
    ]);
    setData(await res.json());
    const vData = await vRes.json();
    setVehicles(vData.data?.filter((v) => v.status !== "RETIRED") || []);
  }, [page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onSubmit = async (values) => {
    const res = await fetch("/api/maintenance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = await res.json();
    if (!res.ok) {
      toast.error(result.error || "Failed to log maintenance");
      return;
    }
    toast.success("Maintenance logged — vehicle set to In Shop");
    setOpen(false);
    form.reset();
    fetchData();
  };

  const closeMaintenance = async (id) => {
    const actualCost = prompt("Enter actual cost (optional):");
    const res = await fetch(`/api/maintenance/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actualCost: actualCost ? parseFloat(actualCost) : undefined }),
    });
    if (!res.ok) {
      toast.error("Failed to close maintenance");
      return;
    }
    toast.success("Maintenance completed — vehicle restored to Available");
    fetchData();
  };

  return (
    <>
      <AppHeader title="Maintenance" showCreate onCreate={() => setOpen(true)} />
      <main className="flex-1 overflow-auto p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Log Maintenance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Creating a maintenance record automatically sets the vehicle status to In Shop.
              </p>
              <Button className="mt-4 w-full" onClick={() => setOpen(true)}>
                New Maintenance Log
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Maintenance History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Est. Cost</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data?.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">
                        {log.vehicle?.registrationNo}
                      </TableCell>
                      <TableCell>{log.maintenanceType}</TableCell>
                      <TableCell>{formatDate(log.startDate)}</TableCell>
                      <TableCell>{formatCurrency(log.estimatedCost)}</TableCell>
                      <TableCell>
                        <Badge variant={log.status === "IN_PROGRESS" ? "secondary" : "default"}>
                          {log.status === "IN_PROGRESS" ? "In Progress" : "Completed"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {log.status === "IN_PROGRESS" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => closeMaintenance(log.id)}
                          >
                            <CheckCircle className="mr-1 h-4 w-4" />
                            Close
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination page={page} totalPages={data.totalPages || 1} onPageChange={setPage} />
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Maintenance</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle</Label>
              <Select
                value={form.watch("vehicleId")}
                onValueChange={(v) => form.setValue("vehicleId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.registrationNo} - {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Maintenance Type</Label>
              <Input {...form.register("maintenanceType")} placeholder="e.g. Engine Repair" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register("description")} />
            </div>
            <div className="space-y-2">
              <Label>Estimated Cost</Label>
              <Input type="number" {...form.register("estimatedCost")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Log Maintenance</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
