import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { useAddItem } from "@/hooks/useItems";
import { Plus } from "lucide-react";
import { toast } from "sonner";

const ROOMS = ["Kitchen", "Bedroom", "Living Room", "Bathroom", "Garage", "Office", "Storage", "Other"];

export function AddItemDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [subLocation, setSubLocation] = useState("");
  const addItem = useAddItem();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !room) return;
    addItem.mutate(
      { name: name.trim(), room, sub_location: subLocation.trim() },
      {
        onSuccess: () => {
          toast.success("Item added");
          setName("");
          setRoom("");
          setSubLocation("");
          setOpen(false);
        },
        onError: () => toast.error("Failed to add item"),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Item</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Power Drill" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room">Room</Label>
            <Select value={room} onValueChange={setRoom} required>
              <SelectTrigger><SelectValue placeholder="Select room" /></SelectTrigger>
              <SelectContent>
                {ROOMS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="subLocation">Sub-location</Label>
            <Input id="subLocation" value={subLocation} onChange={(e) => setSubLocation(e.target.value)} placeholder="e.g. Top Shelf, Drawer 2" />
          </div>
          <Button type="submit" className="w-full" disabled={addItem.isPending}>
            {addItem.isPending ? "Adding..." : "Add Item"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
