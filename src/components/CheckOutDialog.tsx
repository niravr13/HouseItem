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
import { useCheckOut } from "@/hooks/useItems";
import { toast } from "sonner";

interface CheckOutDialogProps {
  itemId: number;
  itemName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CheckOutDialog({ itemId, itemName, open, onOpenChange }: CheckOutDialogProps) {
  const [person, setPerson] = useState("");
  const checkOut = useCheckOut();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person.trim()) return;
    checkOut.mutate(
      { id: itemId, person: person.trim() },
      {
        onSuccess: () => {
          toast.success(`${itemName} checked out`);
          setPerson("");
          onOpenChange(false);
        },
        onError: () => toast.error("Failed to check out"),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Check Out: {itemName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="person">Who is taking it?</Label>
            <Input id="person" value={person} onChange={(e) => setPerson(e.target.value)} placeholder="e.g. John" required />
          </div>
          <Button type="submit" className="w-full" disabled={checkOut.isPending}>
            {checkOut.isPending ? "Checking out..." : "Check Out"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
