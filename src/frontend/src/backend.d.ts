import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PurchaseTicket {
    id: bigint;
    status: Status__2;
    createdAt: Time;
    rank: Rank;
    user: Principal;
    updatedAt: Time;
}
export type Time = bigint;
export interface Rank {
    kit: string;
    homes: bigint;
    name: string;
    commands: bigint;
    price: bigint;
    validityMonths: bigint;
}
export interface Service {
    id: bigint;
    status: Status__1;
    expiryDate: Time;
    rank: Rank;
    user: Principal;
    startDate: Time;
}
export interface Notification {
    id: bigint;
    notificationType: Type__1;
    createdAt: Time;
    user: Principal;
    isRead: boolean;
    message: string;
}
export interface Cart {
    rank: Rank;
    timestamp: Time;
}
export interface UserProfile {
    name: string;
}
export interface SupportTicket {
    id: bigint;
    status: Status;
    createdAt: Time;
    user: Principal;
    ticketType: Type;
    message: string;
    replies: Array<string>;
}
export enum Status {
    closed = "closed",
    open = "open",
    inProgress = "inProgress"
}
export enum Status__1 {
    active = "active",
    expired = "expired"
}
export enum Status__2 {
    active = "active",
    expired = "expired",
    pending = "pending",
    confirmed = "confirmed"
}
export enum Type {
    purchaseIssue = "purchaseIssue",
    renewal = "renewal",
    generalHelp = "generalHelp"
}
export enum Type__1 {
    supportReply = "supportReply",
    orderConfirmed = "orderConfirmed",
    purchaseCreated = "purchaseCreated",
    serviceExpiryNear = "serviceExpiryNear",
    serviceStarted = "serviceStarted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCart(rankName: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    confirmPurchaseTicket(ticketId: bigint): Promise<void>;
    createPurchaseTicket(): Promise<bigint>;
    createSupportTicket(ticketType: Type, message: string): Promise<bigint>;
    deletePurchaseTicket(ticketId: bigint): Promise<void>;
    getAllPurchaseTickets(): Promise<Array<PurchaseTicket>>;
    getAllServices(): Promise<Array<Service>>;
    getAllSupportTickets(): Promise<Array<SupportTicket>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Cart | null>;
    getPurchaseTicket(id: bigint): Promise<PurchaseTicket>;
    getRanks(): Promise<Array<Rank>>;
    getService(id: bigint): Promise<Service>;
    getSupportTicket(id: bigint): Promise<SupportTicket>;
    getUserNotifications(user: Principal): Promise<Array<Notification>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserPurchaseTickets(user: Principal): Promise<Array<PurchaseTicket>>;
    getUserServices(user: Principal): Promise<Array<Service>>;
    getUserSupportTickets(user: Principal): Promise<Array<SupportTicket>>;
    isCallerAdmin(): Promise<boolean>;
    markNotificationAsRead(notificationId: bigint): Promise<void>;
    removeCart(): Promise<void>;
    replySupportTicket(ticketId: bigint, reply: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    startPurchaseTicket(ticketId: bigint): Promise<void>;
    updateSupportTicketStatus(ticketId: bigint, status: Status): Promise<void>;
}
