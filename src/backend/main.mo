import Map "mo:core/Map";
import Text "mo:core/Text";
import Set "mo:core/Set";
import Time "mo:core/Time";
import List "mo:core/List";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  module Rank {
    public type Rank = {
      name : Text;
      price : Nat;
      homes : Nat;
      commands : Nat;
      kit : Text;
      validityMonths : Nat;
    };
    public func compare(rank1 : Rank, rank2 : Rank) : Order.Order {
      Text.compare(rank1.name, rank2.name);
    };
  };

  type Cart = {
    rank : Rank.Rank;
    timestamp : Time.Time;
  };

  module PurchaseTicket {
    public type Status = {
      #pending;
      #confirmed;
      #active;
      #expired;
    };

    public type PurchaseTicket = {
      id : Nat;
      user : Principal;
      rank : Rank.Rank;
      status : Status;
      createdAt : Time.Time;
      updatedAt : Time.Time;
    };
  };

  module Service {
    public type Status = {
      #active;
      #expired;
    };

    public type Service = {
      id : Nat;
      user : Principal;
      rank : Rank.Rank;
      status : Status;
      startDate : Time.Time;
      expiryDate : Time.Time;
    };
  };

  module SupportTicket {
    public type Type = {
      #purchaseIssue;
      #renewal;
      #generalHelp;
    };

    public type Status = {
      #open;
      #inProgress;
      #closed;
    };

    public type SupportTicket = {
      id : Nat;
      user : Principal;
      ticketType : Type;
      message : Text;
      status : Status;
      createdAt : Time.Time;
      replies : [Text];
    };
  };

  module Notification {
    public type Type = {
      #purchaseCreated;
      #orderConfirmed;
      #serviceStarted;
      #serviceExpiryNear;
      #supportReply;
    };

    public type Notification = {
      id : Nat;
      user : Principal;
      notificationType : Type;
      message : Text;
      isRead : Bool;
      createdAt : Time.Time;
    };
  };

  public type UserProfile = {
    name : Text;
  };

  // State storage
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let ranks = Map.empty<Text, Rank.Rank>();
  let carts = Map.empty<Principal, Cart>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextPurchaseTicketId = 1;
  let purchaseTickets = Map.empty<Nat, PurchaseTicket.PurchaseTicket>();

  var nextServiceId = 1;
  let services = Map.empty<Nat, Service.Service>();
  var nextSupportTicketId = 1;
  let supportTickets = Map.empty<Nat, SupportTicket.SupportTicket>();
  var nextNotificationId = 1;
  let notifications = Map.empty<Nat, Notification.Notification>();

  // Initialize ranks
  func initRanks() {
    ranks.add("VIP", { name = "VIP"; price = 59; homes = 1; commands = 5; kit = "VIP Kit"; validityMonths = 2 });
    ranks.add("Legend", { name = "Legend"; price = 99; homes = 2; commands = 10; kit = "Legend Kit"; validityMonths = 2 });
    ranks.add("Pirate", { name = "Pirate"; price = 199; homes = 3; commands = 15; kit = "Pirate Kit"; validityMonths = 2 });
    ranks.add("Deadliest", { name = "Deadliest"; price = 299; homes = 4; commands = 20; kit = "Deadliest Kit"; validityMonths = 2 });
    ranks.add("Spider", { name = "Spider"; price = 399; homes = 5; commands = 25; kit = "Spider Kit"; validityMonths = 2 });
    ranks.add("Custom", { name = "Custom"; price = 499; homes = 10; commands = 50; kit = "Custom Kit"; validityMonths = 2 });
  };
  initRanks();

  // Helper functions
  func getRank(rankName : Text) : Rank.Rank {
    switch (ranks.get(rankName)) {
      case (null) { Runtime.trap("Rank not found") };
      case (?rank) { rank };
    };
  };

  func createNotification(user : Principal, notificationType : Notification.Type, message : Text) {
    let notification : Notification.Notification = {
      id = nextNotificationId;
      user = user;
      notificationType = notificationType;
      message = message;
      isRead = false;
      createdAt = Time.now();
    };
    notifications.add(nextNotificationId, notification);
    nextNotificationId += 1;
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Cart Functions
  public shared ({ caller }) func addCart(rankName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };
    carts.add(
      caller,
      {
        rank = getRank(rankName);
        timestamp = Time.now();
      },
    );
  };

  public shared ({ caller }) func removeCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };
    carts.remove(caller);
  };

  public query ({ caller }) func getCart() : async ?Cart {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    carts.get(caller);
  };

  // Rank Functions
  public query ({ caller }) func getRanks() : async [Rank.Rank] {
    ranks.values().toArray().sort();
  };

  // Purchase Ticket Functions
  public shared ({ caller }) func createPurchaseTicket() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create purchase tickets");
    };
    
    let cart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?c) { c };
    };

    let ticket : PurchaseTicket.PurchaseTicket = {
      id = nextPurchaseTicketId;
      user = caller;
      rank = cart.rank;
      status = #pending;
      createdAt = Time.now();
      updatedAt = Time.now();
    };
    
    purchaseTickets.add(nextPurchaseTicketId, ticket);
    let ticketId = nextPurchaseTicketId;
    nextPurchaseTicketId += 1;
    
    // Clear cart
    carts.remove(caller);
    
    // Create notification
    createNotification(caller, #purchaseCreated, "Your purchase ticket has been created");
    
    ticketId;
  };

  public shared ({ caller }) func confirmPurchaseTicket(ticketId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can confirm purchase tickets");
    };
    
    let ticket = switch (purchaseTickets.get(ticketId)) {
      case (null) { Runtime.trap("Purchase ticket not found") };
      case (?t) { t };
    };
    
    let updatedTicket = {
      ticket with
      status = #confirmed;
      updatedAt = Time.now();
    };
    
    purchaseTickets.add(ticketId, updatedTicket);
    createNotification(ticket.user, #orderConfirmed, "Your order has been confirmed");
  };

  public shared ({ caller }) func startPurchaseTicket(ticketId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can start purchase tickets");
    };
    
    let ticket = switch (purchaseTickets.get(ticketId)) {
      case (null) { Runtime.trap("Purchase ticket not found") };
      case (?t) { t };
    };
    
    let updatedTicket = {
      ticket with
      status = #active;
      updatedAt = Time.now();
    };
    
    purchaseTickets.add(ticketId, updatedTicket);
    
    // Create service
    let startDate = Time.now();
    let expiryDate = startDate + (ticket.rank.validityMonths * 30 * 24 * 60 * 60 * 1_000_000_000);
    
    let service : Service.Service = {
      id = nextServiceId;
      user = ticket.user;
      rank = ticket.rank;
      status = #active;
      startDate = startDate;
      expiryDate = expiryDate;
    };
    
    services.add(nextServiceId, service);
    nextServiceId += 1;
    
    createNotification(ticket.user, #serviceStarted, "Your service has been started");
  };

  public shared ({ caller }) func deletePurchaseTicket(ticketId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete purchase tickets");
    };
    
    purchaseTickets.remove(ticketId);
  };

  public query ({ caller }) func getPurchaseTicket(id : Nat) : async PurchaseTicket.PurchaseTicket {
    let ticket = switch (purchaseTickets.get(id)) {
      case (?ticket) { ticket };
      case (null) { Runtime.trap("Purchase ticket not found") };
    };
    
    // Users can only view their own tickets, admins can view all
    if (ticket.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own purchase tickets");
    };
    
    ticket;
  };

  public query ({ caller }) func getUserPurchaseTickets(user : Principal) : async [PurchaseTicket.PurchaseTicket] {
    // Users can only view their own tickets, admins can view all
    if (user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own purchase tickets");
    };
    
    purchaseTickets.values().toArray().filter(
      func(ticket) { ticket.user == user }
    );
  };

  public query ({ caller }) func getAllPurchaseTickets() : async [PurchaseTicket.PurchaseTicket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all purchase tickets");
    };
    
    purchaseTickets.values().toArray();
  };

  // Service Functions
  public query ({ caller }) func getService(id : Nat) : async Service.Service {
    let service = switch (services.get(id)) {
      case (?service) { service };
      case (null) { Runtime.trap("Service not found") };
    };
    
    // Users can only view their own services, admins can view all
    if (service.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own services");
    };
    
    service;
  };

  public query ({ caller }) func getUserServices(user : Principal) : async [Service.Service] {
    // Users can only view their own services, admins can view all
    if (user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own services");
    };
    
    services.values().toArray().filter(
      func(service) { service.user == user }
    );
  };

  public query ({ caller }) func getAllServices() : async [Service.Service] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all services");
    };
    
    services.values().toArray();
  };

  // Support Ticket Functions
  public shared ({ caller }) func createSupportTicket(ticketType : SupportTicket.Type, message : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create support tickets");
    };
    
    let ticket : SupportTicket.SupportTicket = {
      id = nextSupportTicketId;
      user = caller;
      ticketType = ticketType;
      message = message;
      status = #open;
      createdAt = Time.now();
      replies = [];
    };
    
    supportTickets.add(nextSupportTicketId, ticket);
    let ticketId = nextSupportTicketId;
    nextSupportTicketId += 1;
    
    ticketId;
  };

  public shared ({ caller }) func replySupportTicket(ticketId : Nat, reply : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can reply to support tickets");
    };
    
    let ticket = switch (supportTickets.get(ticketId)) {
      case (null) { Runtime.trap("Support ticket not found") };
      case (?t) { t };
    };

    let updatedReplies = ticket.replies.concat([reply]);
    let updatedTicket = {
      ticket with
      replies = updatedReplies;
    };
    
    supportTickets.add(ticketId, updatedTicket);
    createNotification(ticket.user, #supportReply, "You have received a reply to your support ticket");
  };

  public shared ({ caller }) func updateSupportTicketStatus(ticketId : Nat, status : SupportTicket.Status) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update support ticket status");
    };
    
    let ticket = switch (supportTickets.get(ticketId)) {
      case (null) { Runtime.trap("Support ticket not found") };
      case (?t) { t };
    };
    
    let updatedTicket = {
      ticket with
      status = status;
    };
    
    supportTickets.add(ticketId, updatedTicket);
  };

  public query ({ caller }) func getSupportTicket(id : Nat) : async SupportTicket.SupportTicket {
    let ticket = switch (supportTickets.get(id)) {
      case (?ticket) { ticket };
      case (null) { Runtime.trap("Support ticket not found") };
    };
    
    // Users can only view their own tickets, admins can view all
    if (ticket.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own support tickets");
    };
    
    ticket;
  };

  public query ({ caller }) func getUserSupportTickets(user : Principal) : async [SupportTicket.SupportTicket] {
    // Users can only view their own tickets, admins can view all
    if (user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own support tickets");
    };
    
    supportTickets.values().toArray().filter(
      func(ticket) { ticket.user == user }
    );
  };

  public query ({ caller }) func getAllSupportTickets() : async [SupportTicket.SupportTicket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all support tickets");
    };
    
    supportTickets.values().toArray();
  };

  // Notification Functions
  public query ({ caller }) func getUserNotifications(user : Principal) : async [Notification.Notification] {
    // Users can only view their own notifications, admins can view all
    if (user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own notifications");
    };
    
    notifications.values().toArray().filter(
      func(notification) { notification.user == user }
    );
  };

  public shared ({ caller }) func markNotificationAsRead(notificationId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark notifications as read");
    };
    
    let notification = switch (notifications.get(notificationId)) {
      case (null) { Runtime.trap("Notification not found") };
      case (?n) { n };
    };
    
    // Users can only mark their own notifications as read
    if (notification.user != caller) {
      Runtime.trap("Unauthorized: Can only mark your own notifications as read");
    };
    
    let updatedNotification = {
      notification with
      isRead = true;
    };
    
    notifications.add(notificationId, updatedNotification);
  };
};
