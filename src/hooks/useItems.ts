import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Item {
  id: number;
  name: string;
  room: string;
  sub_location: string;
  status: string;
  current_holder: string | null;
  created_at: string;
  updated_at: string;
}

export interface HistoryEntry {
  id: number;
  item_id: number;
  action: string;
  person: string | null;
  from_room: string | null;
  from_sub_loc: string | null;
  to_room: string | null;
  to_sub_loc: string | null;
  created_at: string;
}

export function useItems() {
  return useQuery({
    queryKey: ["items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data as Item[];
    },
  });
}

export function useItem(id: number) {
  return useQuery({
    queryKey: ["items", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Item;
    },
  });
}

export function useItemHistory(id: number) {
  return useQuery({
    queryKey: ["history", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("history")
        .select("*")
        .eq("item_id", id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as HistoryEntry[];
    },
  });
}

export function useAddItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: { name: string; room: string; sub_location: string }) => {
      const { data, error } = await supabase.from("items").insert(item).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items"] }),
  });
}

export function useCheckOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, person }: { id: number; person: string }) => {
      const { data: item } = await supabase.from("items").select("*").eq("id", id).single();
      if (!item) throw new Error("Item not found");

      const { error: histError } = await supabase.from("history").insert({
        item_id: id,
        action: "check_out",
        person,
        from_room: item.room,
        from_sub_loc: item.sub_location,
      });
      if (histError) throw histError;

      const { error } = await supabase
        .from("items")
        .update({ status: "checked_out", current_holder: person })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["items", id] });
      qc.invalidateQueries({ queryKey: ["history", id] });
    },
  });
}

export function useCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, room, sub_location }: { id: number; room: string; sub_location: string }) => {
      const { data: item } = await supabase.from("items").select("*").eq("id", id).single();
      if (!item) throw new Error("Item not found");

      const { error: histError } = await supabase.from("history").insert({
        item_id: id,
        action: "check_in",
        person: item.current_holder,
        from_room: item.room,
        from_sub_loc: item.sub_location,
        to_room: room,
        to_sub_loc: sub_location,
      });
      if (histError) throw histError;

      const { error } = await supabase
        .from("items")
        .update({ status: "available", current_holder: null, room, sub_location })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["items", id] });
      qc.invalidateQueries({ queryKey: ["history", id] });
    },
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items"] }),
  });
}
