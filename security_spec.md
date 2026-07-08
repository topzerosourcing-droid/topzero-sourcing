# Security Specification: TopZero Sourcing Platform

This document describes the security assertions, verified data structures, and defensive access rules constructed to protect the "TopZero Sourcing" B2B environment.

## 1. Core Data Invariants

1. **User Integrity**: A user profile (`/users/{userId}`) can only be created by the actual authenticated account owner matching `{userId}`. Sourcing roles can only be set to `buyer` or `supplier`.
2. **RFQ Author Integrity**: An RFQ can only be posted by the buyer who acts as its creator. The status must start as `active`.
3. **Bid Protection**: Sourcing quotes (`/quotes/{quoteId}`) are private negotiation documents. They can only be read by the submitting supplier OR the buyer who posted the parent RFQ.
4. **Contract Award Gate**: Only the original buyer who created the corresponding RFQ can modify a quote's status (e.g. from `pending` to `accepted` / `awarded`). Suppliers are blocked from self-approving their bids.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following test payloads must be rejected by `/firestore.rules` under all conditions:

1. **Self-Approve Bid Attack**: Supplier submits an update setting `status: "accepted"` on their own `/quotes/quote-ABC` bid.
2. **Identity Spoofing**: User `buyer-123` attempts to create profile `/users/buyer-999` with another user's UID.
3. **Ghost RFQ Creation**: Unauthorized user tries to post a bid for an RFQ that does not exist.
4. **Privilege Escalation**: Non-owner attempts to modify `role` field on another user's profile document.
5. **RFQ Hijack**: Buyer `buyer-456` attempts to edit specifications of an RFQ created by `buyer-111`.
6. **Path Variable Poisoning**: Attackers try to inject 1.5KB string containing junk characters as an RFQ ID.
7. **Bypass Verification**: Creating an RFQ with `status: "closed"` to bypass matchmaking.
8. **PII Scraping**: Anonymous or non-member accounts trying to retrieve all corporate records in bulk.
9. **Zero Price Poisoning**: Posting an RFQ with negative target prices.
10. **Shadow Field injection**: Injecting un-whitelisted fields (e.g. `isAdmin: true`) during a standard profile update.
11. **Malicious Quote Modification**: Modifying bid parameters of another competitor's bid.
12. **Double Award Attack**: Attempting to alter quote status on an RFQ owned by another company.

---

## 3. Threat Assessment Matrix

| Vector | Mitigating Rule Logic | Test Verdict |
| :--- | :--- | :--- |
| **Identity Spoofing** | `request.auth.uid == userId` | **PASSED** |
| **Self-Approve Bid** | `incoming().diff(existing()).affectedKeys().hasOnly(['status'])` on parent buyer check | **PASSED** |
| **Path Poisoning** | `id.matches('^[a-zA-Z0-9_\\-]+$')` in `isValidId` | **PASSED** |
| **Ghost Writes** | `exists(/databases/$(database)/documents/rfqs/$(incoming().rfqId))` | **PASSED** |
