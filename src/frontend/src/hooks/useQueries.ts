import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Status, Type, UserProfile } from "../backend";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useCallerUserRole() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["callerUserRole"],
    queryFn: () => actor!.getCallerUserRole(),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["isCallerAdmin"],
    queryFn: () => actor!.isCallerAdmin(),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useRanks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["ranks"],
    queryFn: () => actor!.getRanks(),
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

export function useCart() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["cart"],
    queryFn: () => actor!.getCart(),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useUserServices() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["userServices"],
    queryFn: () => actor!.getUserServices(identity!.getPrincipal()),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useUserPurchaseTickets() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["userPurchaseTickets"],
    queryFn: () => actor!.getUserPurchaseTickets(identity!.getPrincipal()),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useUserSupportTickets() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["userSupportTickets"],
    queryFn: () => actor!.getUserSupportTickets(identity!.getPrincipal()),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useUserNotifications() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["userNotifications"],
    queryFn: () => actor!.getUserNotifications(identity!.getPrincipal()),
    enabled: !!actor && !isFetching && !!identity,
    refetchInterval: 30_000,
  });
}

export function useAllPurchaseTickets() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["allPurchaseTickets"],
    queryFn: () => actor!.getAllPurchaseTickets(),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAllSupportTickets() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["allSupportTickets"],
    queryFn: () => actor!.getAllSupportTickets(),
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAllServices() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["allServices"],
    queryFn: () => actor!.getAllServices(),
    enabled: !!actor && !isFetching && !!identity,
  });
}

// Mutations
export function useAddCart() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (rankName: string) => actor!.addCart(rankName),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useRemoveCart() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => actor!.removeCart(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useCreatePurchaseTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => actor!.createPurchaseTicket(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userPurchaseTickets"] });
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["userNotifications"] });
    },
  });
}

export function useCreateSupportTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketType,
      message,
    }: { ticketType: Type; message: string }) =>
      actor!.createSupportTicket(ticketType, message),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userSupportTickets"] }),
  });
}

export function useMarkNotificationRead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.markNotificationAsRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userNotifications"] }),
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (profile: UserProfile) => actor!.saveCallerUserProfile(profile),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["currentUserProfile"] }),
  });
}

export function useConfirmPurchaseTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.confirmPurchaseTicket(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPurchaseTickets"] });
      qc.invalidateQueries({ queryKey: ["userNotifications"] });
    },
  });
}

export function useStartPurchaseTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.startPurchaseTicket(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPurchaseTickets"] });
      qc.invalidateQueries({ queryKey: ["allServices"] });
      qc.invalidateQueries({ queryKey: ["userNotifications"] });
    },
  });
}

export function useDeletePurchaseTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deletePurchaseTicket(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allPurchaseTickets"] }),
  });
}

export function useReplySupportTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reply }: { id: bigint; reply: string }) =>
      actor!.replySupportTicket(id, reply),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allSupportTickets"] });
      qc.invalidateQueries({ queryKey: ["userSupportTickets"] });
    },
  });
}

export function useUpdateSupportTicketStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: bigint; status: Status }) =>
      actor!.updateSupportTicketStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allSupportTickets"] });
      qc.invalidateQueries({ queryKey: ["userSupportTickets"] });
    },
  });
}
