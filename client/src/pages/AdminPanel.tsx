import Navbar from "@/components/Navbar";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Package, Loader2, Upload, ImageIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { useCurrency } from "@/contexts/CurrencyContext";

function FragranceForm({ onSuccess, initial }: { onSuccess: () => void; initial?: any }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    brand: initial?.brand || "",
    description: initial?.description || "",
    imageUrl: initial?.imageUrl || "",
    topNotes: initial?.topNotes || "",
    middleNotes: initial?.middleNotes || "",
    baseNotes: initial?.baseNotes || "",
    category: initial?.category || "",
    gender: initial?.gender || "unisex",
    price5ml: initial?.price5ml || "",
    price10ml: initial?.price10ml || "",
    price30ml: initial?.price30ml || "",
    featured: initial?.featured || 0,
    inStock: initial?.inStock ?? 1,
  });

  const [uploading, setUploading] = useState(false);

  const uploadImage = trpc.admin.uploadImage.useMutation();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        const result = await uploadImage.mutateAsync({
          fileName: file.name,
          fileData: base64,
          contentType: file.type,
        });
        setForm((prev: any) => ({ ...prev, imageUrl: result.url }));
        toast.success("Image uploaded!");
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      toast.error("Failed to upload image");
      setUploading(false);
    }
  };

  const createMutation = trpc.admin.createFragrance.useMutation({
    onSuccess: () => { toast.success("Fragrance added!"); onSuccess(); },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.admin.updateFragrance.useMutation({
    onSuccess: () => { toast.success("Fragrance updated!"); onSuccess(); },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...form,
      price5ml: form.price5ml || undefined,
      price10ml: form.price10ml || undefined,
      price30ml: form.price30ml || undefined,
      category: form.category || undefined,
      imageUrl: form.imageUrl || undefined,
      description: form.description || undefined,
      topNotes: form.topNotes || undefined,
      middleNotes: form.middleNotes || undefined,
      baseNotes: form.baseNotes || undefined,
    };
    if (initial?.id) {
      updateMutation.mutate({ id: initial.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-sm text-muted-foreground">Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="bg-secondary border-border mt-1" />
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Brand *</Label>
          <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required className="bg-secondary border-border mt-1" />
        </div>
      </div>

      <div>
        <Label className="text-sm text-muted-foreground">Description</Label>
        <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-secondary border-border mt-1" rows={2} />
      </div>

      <div>
        <Label className="text-sm text-muted-foreground">Product Image</Label>
        <div className="mt-1 space-y-2">
          {form.imageUrl && (
            <div className="relative w-24 h-24 rounded overflow-hidden border border-border">
              <img src={form.imageUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 px-4 py-2 bg-secondary border border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors">
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{uploading ? "Uploading..." : "Upload Image"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
            {form.imageUrl && (
              <button type="button" onClick={() => setForm({ ...form, imageUrl: "" })} className="text-xs text-destructive hover:underline">
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label className="text-sm text-muted-foreground">Top Notes</Label>
          <Input value={form.topNotes} onChange={(e) => setForm({ ...form, topNotes: e.target.value })} className="bg-secondary border-border mt-1" />
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Middle Notes</Label>
          <Input value={form.middleNotes} onChange={(e) => setForm({ ...form, middleNotes: e.target.value })} className="bg-secondary border-border mt-1" />
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Base Notes</Label>
          <Input value={form.baseNotes} onChange={(e) => setForm({ ...form, baseNotes: e.target.value })} className="bg-secondary border-border mt-1" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label className="text-sm text-muted-foreground">Price 5ml ($)</Label>
          <Input value={form.price5ml} onChange={(e) => setForm({ ...form, price5ml: e.target.value })} className="bg-secondary border-border mt-1" placeholder="0.00" />
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Price 10ml ($)</Label>
          <Input value={form.price10ml} onChange={(e) => setForm({ ...form, price10ml: e.target.value })} className="bg-secondary border-border mt-1" placeholder="0.00" />
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Price 30ml ($)</Label>
          <Input value={form.price30ml} onChange={(e) => setForm({ ...form, price30ml: e.target.value })} className="bg-secondary border-border mt-1" placeholder="0.00" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label className="text-sm text-muted-foreground">Gender</Label>
          <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
            <SelectTrigger className="bg-secondary border-border mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unisex">Unisex</SelectItem>
              <SelectItem value="men">Men</SelectItem>
              <SelectItem value="women">Women</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Category</Label>
          <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="bg-secondary border-border mt-1" placeholder="e.g. Niche, Designer" />
        </div>
        <div className="flex items-end gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.featured === 1} onChange={(e) => setForm({ ...form, featured: e.target.checked ? 1 : 0 })} className="accent-primary" />
            <span className="text-sm text-muted-foreground">Featured</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.inStock === 1} onChange={(e) => setForm({ ...form, inStock: e.target.checked ? 1 : 0 })} className="accent-primary" />
            <span className="text-sm text-muted-foreground">In Stock</span>
          </label>
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="w-full gold-bg-gradient text-primary-foreground py-5 uppercase tracking-wider text-sm">
        {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        {initial?.id ? "Update Fragrance" : "Add Fragrance"}
      </Button>
    </form>
  );
}

function OrdersTab() {
  const { formatPrice } = useCurrency();
  const { data: orders, isLoading } = trpc.admin.getAllOrders.useQuery();
  const utils = trpc.useUtils();
  const updateStatus = trpc.admin.updateOrderStatus.useMutation({
    onSuccess: () => { toast.success("Status updated"); utils.admin.getAllOrders.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const { data: orderItems } = trpc.admin.getOrderItems.useQuery(
    { orderId: expandedOrder! },
    { enabled: expandedOrder !== null }
  );

  if (isLoading) return <div className="text-center py-8 text-muted-foreground">Loading orders...</div>;

  if (!orders || orders.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No orders yet.</div>;
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div key={order.id} className="glass-card rounded-lg overflow-hidden">
          <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex-1" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}>
              <div className="flex items-center gap-3 cursor-pointer">
                <Package className="w-4 h-4 text-primary" />
                <span className="font-medium">#{order.id}</span>
                <span className="text-sm text-muted-foreground">{order.customerName}</span>
                <span className="text-sm text-primary">{formatPrice(Number(order.totalAmount))}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(order.createdAt).toLocaleString()} | {order.shippingAddress}
              </p>
            </div>
            <Select
              value={order.status}
              onValueChange={(v) => updateStatus.mutate({ id: order.id, status: v as any })}
            >
              <SelectTrigger className="w-36 bg-secondary border-border text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {expandedOrder === order.id && orderItems && (
            <div className="border-t border-border p-4 bg-secondary/30">
              {orderItems.map((item: any) => (
                <div key={item.id} className="flex justify-between text-sm py-1">
                  <span className="text-muted-foreground">{item.fragranceName} ({item.size}) x{item.quantity}</span>
                  <span>{formatPrice(parseFloat(item.price) * item.quantity)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AdminPanel() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: fragrances, isLoading } = trpc.fragrance.list.useQuery();
  const utils = trpc.useUtils();
  const [editingFragrance, setEditingFragrance] = useState<any>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const deleteMutation = trpc.admin.deleteFragrance.useMutation({
    onSuccess: () => { toast.success("Fragrance deleted"); utils.fragrance.list.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  if (!loading && (!isAuthenticated || user?.role !== "admin")) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container text-center">
          <h1 className="font-serif text-3xl mb-4">Access Denied</h1>
          <p className="text-muted-foreground">This page is only accessible to administrators.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-5xl">
          <h1 className="font-serif text-3xl md:text-4xl gold-gradient mb-8">Admin Panel</h1>

          <Tabs defaultValue="fragrances">
            <TabsList className="bg-secondary border border-border mb-6">
              <TabsTrigger value="fragrances" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Fragrances
              </TabsTrigger>
              <TabsTrigger value="orders" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Orders
              </TabsTrigger>
            </TabsList>

            <TabsContent value="fragrances">
              <div className="flex justify-between items-center mb-6">
                <p className="text-muted-foreground">{fragrances?.length || 0} fragrances</p>
                <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                  <DialogTrigger asChild>
                    <Button className="gold-bg-gradient text-primary-foreground uppercase tracking-wider text-sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Fragrance
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="font-serif text-xl">Add New Fragrance</DialogTitle>
                    </DialogHeader>
                    <FragranceForm onSuccess={() => { setShowAddDialog(false); utils.fragrance.list.invalidate(); utils.fragrance.featured.invalidate(); }} />
                  </DialogContent>
                </Dialog>
              </div>

              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : fragrances && fragrances.length > 0 ? (
                <div className="space-y-3">
                  {fragrances.map((f) => (
                    <div key={f.id} className="glass-card rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded bg-secondary flex items-center justify-center">
                          {f.imageUrl ? (
                            <img src={f.imageUrl} alt={f.name} className="w-full h-full object-cover rounded" />
                          ) : (
                            <Package className="w-5 h-5 text-primary/40" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{f.name}</p>
                          <p className="text-sm text-muted-foreground">{f.brand} | {f.gender} {f.featured ? "| Featured" : ""}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setEditingFragrance(f)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-border max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="font-serif text-xl">Edit Fragrance</DialogTitle>
                            </DialogHeader>
                            <FragranceForm
                              initial={editingFragrance}
                              onSuccess={() => { setEditingFragrance(null); utils.fragrance.list.invalidate(); utils.fragrance.featured.invalidate(); }}
                            />
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { if (confirm("Delete this fragrance?")) deleteMutation.mutate({ id: f.id }); }}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No fragrances yet. Add your first one!
                </div>
              )}
            </TabsContent>

            <TabsContent value="orders">
              <OrdersTab />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
