import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { useCheckIn } from "@/hooks/useItems";
import { toast } from "sonner";

const ROOMS = ["Kitchen", "Bedroom", "Living Room", "Bathroom", "Garage", "Office", "Storage", "Other"];

interface CheckInDialogProps {
  itemId: number;
  itemName: string;
  currentRoom: string;
  currentSubLoc: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CheckInDialog({ itemId, itemName, currentRoom, currentSubLoc, open, onOpenChange }: CheckInDialogProps) {
  const [room, setRoom] = useState(currentRoom);
  const [subLocation, setSubLocation] = useState(currentSubLoc);
  const checkIn = useCheckIn();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room) return;
    checkIn.mutate(
      { id: itemId, room, sub_location: subLocation.trim() },
      {
        onSuccess: () => {
          toast.success(`${itemName} checked in`);
          onOpenChange(false);
        },
        onError: () => toast.error("Failed to check in"),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Check In: {itemName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Return to Room</Label>
            <Select value={room} onValueChange={setRoom}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {ROOMS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Sub-location</Label>
            <Input value={subLocation} onChange={(e) => setSubLocation(e.target.value)} placeholder="e.g. Shelf, Drawer" />
          </div>
          <Button type="submit" className="w-full" disabled={checkIn.isPending}>
            {checkIn.isPending ? "Checking in..." : "Check In"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
