"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { fuelLogSchema, expenseSchema } from "@/validators/schemas";
import { AppHeader } from "@/components/layout/app-header";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { toast } from "sonner";

export default function FuelExpensesPage() {
  const [fuelData, setFuelData] = useState({ data: [], totalPages: 1 });
  const [expenseData, setExpenseData] = useState({
    data: [],
    totalPages: 1,
    totalOperationalCost: 0,
  });
  const [vehicles, setVehicles] = useState([]);
  const [fuelPage, setFuelPage] = useState(1);
  const [expensePage, setExpensePage] = useState(1);
  const [fuelOpen, setFuelOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);

  const fuelForm = useForm({
    resolver: zodResolver(fuelLogSchema),
    defaultValues: { vehicleId: "", liters: 0, cost: 0, date: new Date() },
  });

  const expenseForm = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: { category: "FUEL", description: "", amount: 0, date: new Date() },
  });

  const fetchData = useCallback(async () => {
    const [fuelRes, expenseRes, vehicleRes] = await Promise.all([
      fetch(`/api/fuel?page=${fuelPage}`),
      fetch(`/api/expenses?page=${expensePage}`),
      fetch("/api/vehicles?limit=100"),
    ]);
    setFuelData(await fuelRes.json());
    setExpenseData(await expenseRes.json());
    const vData = await vehicleRes.json();
    setVehicles(vData.data || []);
  }, [fuelPage, expensePage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const submitFuel = async (values) => {
    const res = await fetch("/api/fuel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      toast.error("Failed to log fuel");
      return;
    }
    toast.success("Fuel log created");
    setFuelOpen(false);
    fuelForm.reset();
    fetchData();
  };

  const submitExpense = async (values) => {
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      toast.error("Failed to add expense");
      return;
    }
    toast.success("Expense added");
    setExpenseOpen(false);
    expenseForm.reset();
    fetchData();
  };

  return (
    <>
      <AppHeader title="Fuel & Expense Management" />
      <main className="flex-1 overflow-auto p-6">
        <Card className="mb-6">
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Operational Cost</p>
              <p className="text-3xl font-bold">
                {formatCurrency(expenseData.totalOperationalCost || 0)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="fuel">
          <TabsList>
            <TabsTrigger value="fuel">Fuel Logs</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
          </TabsList>

          <TabsContent value="fuel" className="mt-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Fuel Logs</CardTitle>
                <Button size="sm" onClick={() => setFuelOpen(true)}>
                  Log Fuel
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Liters</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fuelData.data?.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{log.vehicle?.registrationNo}</TableCell>
                        <TableCell>{log.liters} L</TableCell>
                        <TableCell>{formatCurrency(log.cost)}</TableCell>
                        <TableCell>{formatDate(log.date)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Pagination
                  page={fuelPage}
                  totalPages={fuelData.totalPages || 1}
                  onPageChange={setFuelPage}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses" className="mt-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Expenses</CardTitle>
                <Button size="sm" onClick={() => setExpenseOpen(true)}>
                  Add Expense
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenseData.data?.map((exp) => (
                      <TableRow key={exp.id}>
                        <TableCell>{EXPENSE_CATEGORY_LABELS[exp.category]}</TableCell>
                        <TableCell>{exp.description || "—"}</TableCell>
                        <TableCell>{formatCurrency(exp.amount)}</TableCell>
                        <TableCell>{formatDate(exp.date)}</TableCell>
                        <TableCell>{exp.status}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Pagination
                  page={expensePage}
                  totalPages={expenseData.totalPages || 1}
                  onPageChange={setExpensePage}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={fuelOpen} onOpenChange={setFuelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Fuel</DialogTitle>
          </DialogHeader>
          <form onSubmit={fuelForm.handleSubmit(submitFuel)} className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle</Label>
              <Select
                value={fuelForm.watch("vehicleId")}
                onValueChange={(v) => fuelForm.setValue("vehicleId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.registrationNo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Liters</Label>
              <Input type="number" step="0.1" {...fuelForm.register("liters")} />
            </div>
            <div className="space-y-2">
              <Label>Cost ($)</Label>
              <Input type="number" step="0.01" {...fuelForm.register("cost")} />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" {...fuelForm.register("date", { valueAsDate: true })} />
            </div>
            <DialogFooter>
              <Button type="submit">Log Fuel</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
          </DialogHeader>
          <form onSubmit={expenseForm.handleSubmit(submitExpense)} className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={expenseForm.watch("category")}
                onValueChange={(v) => expenseForm.setValue("category", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(EXPENSE_CATEGORIES).map(([k, v]) => (
                    <SelectItem key={k} value={v}>
                      {EXPENSE_CATEGORY_LABELS[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input {...expenseForm.register("description")} />
            </div>
            <div className="space-y-2">
              <Label>Amount ($)</Label>
              <Input type="number" {...expenseForm.register("amount")} />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" {...expenseForm.register("date", { valueAsDate: true })} />
            </div>
            <DialogFooter>
              <Button type="submit">Add Expense</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
