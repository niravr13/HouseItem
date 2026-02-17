import { useState } from "react";
import { useItems } from "@/hooks/useItems";
import { AddItemDialog } from "@/components/AddItemDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { CheckOutDialog } from "@/components/CheckOutDialog";
import { CheckInDialog } from "@/components/CheckInDialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Package, Search, ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

const Index = () => {
  const { data: items, isLoading } = useItems();
  const [search, setSearch] = useState("");
  const [checkOutItem, setCheckOutItem] = useState<{ id: number; name: string } | null>(null);
  const [checkInItem, setCheckInItem] = useState<{ id: number; name: string; room: string; sub_location: string } | null>(null);

  const filtered = items?.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.room.toLowerCase().includes(search.toLowerCase()) ||
      (item.current_holder?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Package className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">HomeItem Tracker</h1>
              <p className="text-sm text-muted-foreground">Track your stuff, find it fast</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {/* Toolbar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search items, rooms, people..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <AddItemDialog />
        </div>

        {/* Stats */}
        {items && (
          <div className="mb-6 grid grid-cols-3 gap-3">
            <div className="rounded-lg border bg-card p-3">
              <p className="text-2xl font-semibold">{items.length}</p>
              <p className="text-xs text-muted-foreground">Total Items</p>
            </div>
            <div className="rounded-lg border bg-card p-3">
              <p className="text-2xl font-semibold text-status-available">
                {items.filter((i) => i.status === "available").length}
              </p>
              <p className="text-xs text-muted-foreground">Available</p>
            </div>
            <div className="rounded-lg border bg-card p-3">
              <p className="text-2xl font-semibold text-status-checked-out">
                {items.filter((i) => i.status === "checked_out").length}
              </p>
              <p className="text-xs text-muted-foreground">Checked Out</p>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="rounded-lg border bg-card">
          {isLoading ? (
            <div className="flex items-center justify-center p-12 text-muted-foreground">Loading items...</div>
          ) : !filtered?.length ? (
            <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
              <Package className="mb-3 h-10 w-10 opacity-40" />
              <p className="font-medium">No items yet</p>
              <p className="text-sm">Add your first item to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Holder</TableHead>
                  <TableHead className="hidden md:table-cell">Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Link to={`/items/${item.id}`} className="font-medium hover:underline">
                        {item.name}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground sm:hidden">
                        <MapPin className="h-3 w-3" />
                        {item.room}{item.sub_location ? ` · ${item.sub_location}` : ""}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="text-sm">{item.room}</span>
                      {item.sub_location && (
                        <span className="text-xs text-muted-foreground"> · {item.sub_location}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {item.current_holder || "—"}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(item.updated_at), { addSuffix: true })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {item.status === "available" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCheckOutItem({ id: item.id, name: item.name })}
                          >
                            Check Out
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setCheckInItem({
                                id: item.id,
                                name: item.name,
                                room: item.room,
                                sub_location: item.sub_location,
                              })
                            }
                          >
                            Check In
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/items/${item.id}`}>
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </main>

      {/* Dialogs */}
      {checkOutItem && (
        <CheckOutDialog
          itemId={checkOutItem.id}
          itemName={checkOutItem.name}
          open={!!checkOutItem}
          onOpenChange={(open) => !open && setCheckOutItem(null)}
        />
      )}
      {checkInItem && (
        <CheckInDialog
          itemId={checkInItem.id}
          itemName={checkInItem.name}
          currentRoom={checkInItem.room}
          currentSubLoc={checkInItem.sub_location}
          open={!!checkInItem}
          onOpenChange={(open) => !open && setCheckInItem(null)}
        />
      )}
    </div>
  );
};

export default Index;
