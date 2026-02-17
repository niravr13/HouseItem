import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useItem, useItemHistory, useDeleteItem } from "@/hooks/useItems";
import { StatusBadge } from "@/components/StatusBadge";
import { CheckOutDialog } from "@/components/CheckOutDialog";
import { CheckInDialog } from "@/components/CheckInDialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, MapPin, User, Clock, Trash2, Package } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

const ItemDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const itemId = Number(id);
  const { data: item, isLoading } = useItem(itemId);
  const { data: history } = useItemHistory(itemId);
  const deleteItem = useDeleteItem();
  const [showCheckOut, setShowCheckOut] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Item not found</p>
        <Button variant="outline" asChild>
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />Back</Link>
        </Button>
      </div>
    );
  }

  const handleDelete = () => {
    deleteItem.mutate(itemId, {
      onSuccess: () => {
        toast.success("Item deleted");
        navigate("/");
      },
      onError: () => toast.error("Failed to delete"),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Package className="h-5 w-5 text-primary-foreground" />
            </div>
            <Link to="/" className="text-xl font-semibold tracking-tight hover:underline">
              HomeItem Tracker
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />All Items</Link>
        </Button>

        {/* Item Info Card */}
        <div className="mb-6 rounded-lg border bg-card p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">{item.name}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {item.room}{item.sub_location ? ` · ${item.sub_location}` : ""}
                </span>
                {item.current_holder && (
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    {item.current_holder}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {format(new Date(item.updated_at), "MMM d, yyyy h:mm a")}
                </span>
              </div>
              <div className="mt-3">
                <StatusBadge status={item.status} />
              </div>
            </div>
            <div className="flex gap-2">
              {item.status === "available" ? (
                <Button onClick={() => setShowCheckOut(true)}>Check Out</Button>
              ) : (
                <Button onClick={() => setShowCheckIn(true)}>Check In</Button>
              )}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete "{item.name}"?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete this item and all its history.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="rounded-lg border bg-card">
          <div className="border-b px-5 py-3">
            <h3 className="font-semibold">History</h3>
          </div>
          {!history?.length ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No history yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Person</TableHead>
                  <TableHead className="hidden sm:table-cell">From</TableHead>
                  <TableHead className="hidden sm:table-cell">To</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>
                      <span
                        className={
                          h.action === "check_out"
                            ? "text-status-checked-out font-medium"
                            : "text-status-available font-medium"
                        }
                      >
                        {h.action === "check_out" ? "Checked Out" : "Checked In"}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">{h.person || "—"}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                      {h.from_room ? `${h.from_room}${h.from_sub_loc ? ` · ${h.from_sub_loc}` : ""}` : "—"}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                      {h.to_room ? `${h.to_room}${h.to_sub_loc ? ` · ${h.to_sub_loc}` : ""}` : "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {format(new Date(h.created_at), "MMM d, h:mm a")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </main>

      {/* Dialogs */}
      <CheckOutDialog
        itemId={item.id}
        itemName={item.name}
        open={showCheckOut}
        onOpenChange={setShowCheckOut}
      />
      <CheckInDialog
        itemId={item.id}
        itemName={item.name}
        currentRoom={item.room}
        currentSubLoc={item.sub_location}
        open={showCheckIn}
        onOpenChange={setShowCheckIn}
      />
    </div>
  );
};

export default ItemDetail;
