# Damoh Home Services Marketplace

## Project Details, Business Requirements & Development Roadmap

> **Project type:** Admin-controlled local service booking marketplace\
> **Initial launch location:** Damoh, Madhya Pradesh, India\
> **Architecture goal:** Start with one city, support multiple cities in
> the future\
> **Current backend stack:** Node.js, Express.js, MongoDB, Mongoose\
> **Frontend direction:** Existing static HTML/CSS/JavaScript templates;
> migrate/integrate into React when the frontend implementation phase
> begins.

------------------------------------------------------------------------

## 1. Project Overview

The platform connects customers who need local services with verified
service providers. The Admin Panel remains the central controller for
booking verification, provider approval, provider assignment,
quotations, payments, disputes, and platform configuration.

This is **not** an unrestricted automated marketplace. The system may
suggest suitable providers, but the Admin confirms the final assignment.

The first launch will focus on Damoh. The architecture must allow new
cities and service areas to be added without redesigning the system.

### Main portals

1.  **Customer Portal** -- discover services, book a service, pay
    advance, approve quotations, track work, and submit reviews.
2.  **Service Provider Portal** -- register, submit verification
    documents, receive assignments, inspect jobs, submit quotations,
    update work status, and view earnings.
3.  **Admin Panel** -- manage customers, providers, services, bookings,
    assignments, quotations, payments, earnings, complaints, cities, and
    reports.

------------------------------------------------------------------------

## 2. Business Model and Confirmed Decisions

  -----------------------------------------------------------------------
  Area                                Confirmed decision
  ----------------------------------- -----------------------------------
  Booking control                     Admin-controlled

  Website bookings                    Automatically appear in Admin Panel

  WhatsApp bookings                   Initially entered manually by Admin

  Provider approval                   Admin verifies providers

  Provider assignment                 Manual assignment +
                                      system-generated suggestions

  Final assignment authority          Admin confirms the provider

  Provider response                   Provider can accept or reject an
                                      assignment

  Platform earnings                   Commission and lead-fee models are
                                      supported

  Payment model                       Advance payment

  Advance percentage                  20% of the initial estimated
                                      service amount

  Initial launch                      Damoh, Madhya Pradesh

  Future expansion                    Multiple cities and service areas

  Pricing models                      Fixed, inspection fee, hourly,
                                      quotation-based
  -----------------------------------------------------------------------

### 2.1 Advance payment rules

-   Advance is **20% of the initial estimated service amount**.
-   The advance is calculated from the initial estimate, not from the
    final quotation.
-   If no initial estimate is available, Admin must enter an estimate or
    an applicable inspection fee before requesting advance.
-   Do not invent an estimate or request an arbitrary advance.
-   Advance paid is adjusted against the final customer-approved
    quotation.
-   Example:
    -   Initial estimate: ₹1,000
    -   Advance: ₹200
    -   Final approved quotation: ₹1,500
    -   Remaining amount: ₹1,300
-   If the final approved amount is lower than the advance already
    collected, the excess amount must be handled according to the
    refund/credit policy.
-   Advance payment does not mean the provider has accepted the
    assignment or that the customer has approved the final quotation.
-   Payment status and booking status must be tracked separately.
-   Store monetary values as integer paise (for example, ₹200 = 20000
    paise), not floating-point numbers.

### 2.2 Platform earning rules

-   Support both `COMMISSION` and `LEAD_FEE` earning models.
-   The applicable model can be configured by service/category/provider
    as required.
-   By default, one booking should use either commission or lead
    fee---not both.
-   A combined model may be allowed only when explicitly configured.
-   Save a financial snapshot against the relevant booking/earning
    record so future rule changes do not alter historical calculations.
-   Keep customer payment, gateway transaction, refund, provider
    earning, and provider payout records distinct.

------------------------------------------------------------------------

## 3. User Roles and Responsibilities

### 3.1 Customer

-   Register and log in.
-   Manage profile and multiple addresses.
-   Browse service categories and services.
-   Select service, describe the problem, upload supporting images, and
    choose a preferred visit time.
-   Create website bookings.
-   View booking status and assignment updates.
-   Pay the requested advance.
-   View provider inspection details where applicable.
-   Review quotations and approve or reject them.
-   Approve revised quotations separately.
-   Track work progress.
-   Confirm completion and submit a review.
-   Raise complaints or disputes.

### 3.2 Service Provider

-   Register and create a provider profile.
-   Add skills, experience, service categories, and service areas.
-   Upload identity/verification documents.
-   Set availability.
-   Wait for Admin verification.
-   Receive assignments only after verification.
-   Accept or reject assigned booking requests.
-   Visit the customer and perform inspection.
-   Submit quotations with itemized charges.
-   Start work only after required customer quotation approval and
    payment conditions are satisfied.
-   Update work progress and completion.
-   View job history, earnings, and payout status.

### 3.3 Admin

-   Manage customers and providers.
-   Verify, reject, suspend, or reactivate providers.
-   Manage cities and service areas.
-   Manage categories, services, pricing, and service availability.
-   View and verify incoming bookings.
-   Manually enter WhatsApp bookings.
-   Approve or reject bookings.
-   View system-generated suitable-provider suggestions.
-   Manually assign or reassign providers.
-   Confirm final provider assignments.
-   Monitor provider responses, inspections, and quotations.
-   Monitor advance payments, remaining payments, refunds, commissions,
    lead fees, and payouts.
-   Handle complaints and disputes.
-   Configure platform settings, coupons, and offers.
-   View reports, analytics, and activity logs.

------------------------------------------------------------------------

## 4. Main Business Workflows

### 4.1 Booking workflow

1.  Customer submits a booking through the website, or Admin enters a
    WhatsApp booking.
2.  Booking is created with source information and
    customer/address/service snapshots.
3.  Booking enters the Admin Panel for verification.
4.  Admin checks customer details, service requirement, location, and
    booking validity.
5.  Admin approves or rejects the booking.
6.  For an approved booking, the system can suggest suitable verified
    providers.
7.  Admin selects and confirms the provider.
8.  Provider receives the assignment and accepts or rejects it.
9.  Admin may reassign the booking if required.
10. Provider visits the customer and performs inspection when
    applicable.
11. Provider submits a quotation.
12. Customer approves or rejects the quotation.
13. Revised quotations require a fresh customer approval.
14. Work starts only after the required approval and payment conditions
    are met.
15. Provider updates work progress and marks the job complete.
16. Customer confirms completion.
17. Customer may submit a review.
18. Platform earning and provider payout records are finalized according
    to configured rules.

### 4.2 Provider assignment

System suggestions may consider:

-   Provider verification status.
-   Skills and service/category match.
-   Provider service area and distance.
-   Provider availability.
-   Existing active workload.
-   Other configurable eligibility criteria.

The system only suggests candidates. **Admin makes and confirms the
final assignment.**

### 4.3 Quotation workflow

-   A quotation belongs to a booking and is submitted by the assigned
    provider.
-   Support labour, materials, additional charges, discount, and
    applicable tax.
-   Preserve each revision; do not overwrite historical quotation
    versions.
-   Customer approval must record who approved it and when.
-   A revised quotation must be approved again.
-   Provider must not begin work based only on an unapproved quotation.

------------------------------------------------------------------------

## 5. Technology Stack

### Backend

  Technology              Purpose
  ----------------------- ---------------------------------------------------
  Node.js (LTS)           JavaScript runtime
  Express.js              REST API framework
  MongoDB                 Database
  Mongoose                Schema, validation, and database models
  JavaScript ES Modules   Backend module system
  JWT                     Authentication
  bcrypt                  Password hashing
  Zod or Joi              Request validation
  Socket.IO               Real-time communication
  Helmet                  HTTP security headers
  CORS                    Cross-origin configuration
  express-rate-limit      API rate limiting
  Cloudinary              Image/document storage integration
  Razorpay                Payment gateway integration, in a later phase
  Redis                   Optional cache/queue infrastructure when required

Use maintained, compatible package versions. Check the existing
`package.json` before adding or upgrading dependencies.

### Frontend

The current UI work is being created as static templates using:

-   HTML5
-   CSS3
-   JavaScript
-   Bootstrap 5 as the primary UI framework
-   Tailwind CSS only selectively, avoiding conflicting duplicate
    styling
-   Lucide icons
-   Inter font

The existing templates should be preserved. React integration/migration
can be planned as a separate frontend phase.

------------------------------------------------------------------------

## 6. Database Architecture -- Proposed MongoDB Collections

MongoDB uses **collections and documents**, not SQL tables. The
following is the proposed collection inventory. Use separate collections
when records need independent lifecycle, querying, auditing, or history.
Embed small, tightly related data when that is simpler and safe. Do not
create a collection merely to match a list.

### 6.1 Authentication and users

  Collection              Responsibility
  ----------------------- -----------------------------------------------------------
  `users`                 Common identity/account for Customer, Provider, and Admin
  `refreshTokens`         Refresh-token/session rotation and revocation
  `passwordResetTokens`   Password-reset token lifecycle
  `userSessions`          Device/session tracking where needed

Roles may initially be represented by a validated role field on `users`.
Add dynamic role/permission collections only if the permission model
genuinely requires them.

### 6.2 Customer

  Collection           Responsibility
  -------------------- --------------------------------------------
  `customerProfiles`   Customer-specific profile information
  `addresses`          Saved customer addresses and location data

### 6.3 Provider

  -----------------------------------------------------------------------
  Collection                          Responsibility
  ----------------------------------- -----------------------------------
  `providerProfiles`                  Provider profile, experience,
                                      verification state

  `providerDocuments`                 Verification document metadata and
                                      review status

  `providerAvailability`              Working days, time slots, and
                                      availability

  `providerServiceAreas`              Provider's service coverage
  -----------------------------------------------------------------------

Provider skills should reference relevant categories/services where
practical.

### 6.4 Location

  -----------------------------------------------------------------------
  Collection                          Responsibility
  ----------------------------------- -----------------------------------
  `cities`                            Supported cities; initially Damoh

  `serviceAreas`                      Localities, zones, and service
                                      coverage within cities
  -----------------------------------------------------------------------

Use GeoJSON and `2dsphere` indexes for genuine proximity queries. Do not
store a precise home address in public provider/customer profile
responses.

### 6.5 Services

  -----------------------------------------------------------------------
  Collection                          Responsibility
  ----------------------------------- -----------------------------------
  `categories`                        Service categories such as
                                      Electrician, Plumber, Civil
                                      Engineer/Building Consultant

  `services`                          Individual bookable services

  `serviceImages`                     Service image metadata, if not
                                      embedded in service documents
  -----------------------------------------------------------------------

Supported pricing models:

-   `FIXED`
-   `INSPECTION_FEE`
-   `HOURLY`
-   `QUOTATION_BASED`

Pricing changes must not rewrite historical booking or quotation
snapshots.

### 6.6 Booking

  -----------------------------------------------------------------------
  Collection                          Responsibility
  ----------------------------------- -----------------------------------
  `bookings`                          Main booking and booking snapshots

  `bookingStatusHistory`              Append-only status history

  `bookingAssignments`                Provider assignment attempts and
                                      decisions

  `bookingNotes`                      Internal/admin/provider notes with
                                      visibility controls

  `bookingAttachments`                Booking-related uploaded file
                                      metadata
  -----------------------------------------------------------------------

A booking should preserve relevant snapshots such as customer contact
details, address, service name, initial estimate, and applicable
pricing/earning rules.

### 6.7 Inspection and quotation

  Collection             Responsibility
  ---------------------- ----------------------------------------------
  `inspections`          Visit schedule, inspection result, and notes
  `quotations`           Current quotation record and approval state
  `quotationRevisions`   Immutable historical quotation versions

### 6.8 Payments and finance

  -----------------------------------------------------------------------
  Collection                          Responsibility
  ----------------------------------- -----------------------------------
  `payments`                          Customer payment records and
                                      payment purpose

  `paymentTransactions`               Gateway attempts, references, and
                                      webhook events

  `refunds`                           Refund requests and gateway refund
                                      status

  `commissionRules`                   Commission configuration

  `leadFeeRules`                      Lead-fee configuration

  `providerEarnings`                  Provider earning ledger/records

  `payouts`                           Provider payout requests and
                                      settlement status
  -----------------------------------------------------------------------

Financial records must be auditable and must not be hard-deleted.

### 6.9 Platform features

  Collection           Responsibility
  -------------------- ----------------------------------------------
  `reviews`            Customer ratings and feedback
  `complaints`         Complaints, disputes, and resolution records
  `notifications`      In-app notification records
  `coupons`            Offers and discount configuration
  `activityLogs`       Important user/admin actions
  `platformSettings`   Global platform configuration
  `emailLogs`          Email delivery and failure metadata

------------------------------------------------------------------------

## 7. Important Data Integrity and Security Rules

-   Hash passwords; never store plaintext passwords.
-   Validate all request input at the API boundary and enforce important
    constraints in business logic/schema validation.
-   Use ObjectId references consistently.
-   Add indexes for real query patterns; avoid unnecessary indexes.
-   Add unique constraints for identifiers that must be unique, such as
    normalized phone/email where applicable.
-   Store money as integer paise and include currency (default `INR`).
-   Keep booking status and payment status separate.
-   Keep quotation revisions and booking status history append-only.
-   Make payment webhook handling idempotent; verify gateway signatures
    before processing.
-   Use MongoDB transactions for multi-document financial operations
    where supported.
-   Production MongoDB must run on a replica set or compatible
    deployment for transaction support.
-   Never expose password hashes, tokens, private documents, or internal
    notes in ordinary API responses.
-   Enforce role and ownership authorization in backend
    middleware/service logic.
-   Apply rate limits to authentication and sensitive endpoints.
-   Store uploaded files in object storage such as Cloudinary; store
    metadata and secure references in MongoDB.
-   Keep secrets in environment variables; commit only `.env.example`.
-   Maintain backups, logs, and monitoring before production launch.

------------------------------------------------------------------------

## 8. API Module Roadmap

Use a versioned API prefix: `/api/v1`.

  -----------------------------------------------------------------------
  Module                              Main functionality
  ----------------------------------- -----------------------------------
  Auth                                Register, login, logout, refresh,
                                      password reset

  Users                               Profile, account status, account
                                      administration

  Customers                           Customer profile and address
                                      management

  Providers                           Registration, profile, documents,
                                      verification, availability

  Locations                           Cities, service areas,
                                      address/location lookup

  Categories                          Category management

  Services                            Service catalogue, pricing, images

  Bookings                            Create, verify, approve, reject,
                                      cancel, track

  Assignments                         Provider suggestions, assign,
                                      accept, reject, reassign

  Inspections                         Schedule and record provider
                                      inspections

  Quotations                          Submit, revise, approve, reject

  Payments                            Advance, remaining payment, gateway
                                      verification

  Refunds                             Refund requests and processing

  Earnings                            Commission, lead fees, provider
                                      earnings

  Payouts                             Provider payout requests and
                                      settlement

  Reviews                             Ratings and feedback

  Complaints                          Dispute submission and resolution

  Notifications                       In-app and real-time notifications

  Coupons                             Offer and discount management

  Reports                             Operational and financial reports

  Settings                            Platform configuration and audit
                                      trail
  -----------------------------------------------------------------------

Implement APIs in phases. Do not generate all routes/controllers before
the database and business workflows are reviewed.

------------------------------------------------------------------------

## 9. Booking and Payment State Design

These are initial state concepts. Final enums and transition rules must
be documented and validated before implementation.

### Booking states

Possible states include:

-   `PENDING_ADMIN_REVIEW`
-   `APPROVED`
-   `REJECTED`
-   `AWAITING_PROVIDER`
-   `PROVIDER_ASSIGNED`
-   `PROVIDER_ACCEPTED`
-   `PROVIDER_REJECTED`
-   `INSPECTION_SCHEDULED`
-   `INSPECTION_COMPLETED`
-   `QUOTATION_PENDING`
-   `QUOTATION_SUBMITTED`
-   `QUOTATION_APPROVED`
-   `QUOTATION_REJECTED`
-   `WORK_IN_PROGRESS`
-   `WORK_COMPLETED`
-   `CUSTOMER_CONFIRMED`
-   `CANCELLED`
-   `DISPUTED`

Do not assume every booking follows every state. Transitions must depend
on pricing model and workflow.

### Payment states

Keep payment states separate from booking states. Possible states:

-   `PENDING`
-   `CREATED`
-   `PROCESSING`
-   `SUCCESS`
-   `FAILED`
-   `PARTIALLY_REFUNDED`
-   `REFUNDED`

Use separate payment purpose/type values, for example `ADVANCE`,
`FINAL`, or `ADDITIONAL`, as appropriate.

------------------------------------------------------------------------

## 10. Frontend Template Scope

The static template work is a separate deliverable and must not be
broken by backend changes.

### Customer Portal pages

-   Home
-   Services
-   Service Details
-   Booking
-   Login
-   My Bookings
-   Booking Details
-   Quotation
-   Payment
-   Profile

### Provider Portal pages

The current immediate design target is the **Provider Dashboard only**.
Other provider pages can be designed in later tasks:

-   Booking Requests
-   My Jobs / Active Jobs
-   Job History
-   Quotations
-   Earnings & Payouts
-   Availability
-   Notifications
-   My Profile
-   Settings

### Admin Panel

The current immediate design target is the **Admin Dashboard only**.
Other admin pages can be built in later tasks:

-   Bookings
-   Customers
-   Providers
-   Provider Verification
-   Assignments
-   Categories
-   Services
-   Pricing and Advance Settings
-   Payments and Refunds
-   Commission and Lead Fees
-   Payouts
-   Complaints
-   Reports
-   Cities and Service Areas
-   Settings

### UI design direction

-   Primary orange: `#F97316`
-   Deep navy: `#172554`
-   Main background: `#F8FAFC`
-   Warm background: `#FFF7ED`
-   White: `#FFFFFF`
-   Primary text: `#0F172A`
-   Secondary text: `#64748B`
-   Border: `#E2E8F0`
-   Success: `#16A34A`
-   Error: `#DC2626`
-   Warning: `#D97706`
-   Font: Inter
-   Icons: Lucide
-   Bootstrap 5 is primary; use Tailwind selectively.

Mobile UI must be purpose-designed, not merely scaled down: - Test
widths 320, 360, 375, 390, 414, and 430 px. - Also test tablet 768/1024
px and desktop 1366/1920 px. - No horizontal overflow. - Touch targets
at least 44 px. - Mobile left-side sliding drawer, overlay, close
behavior, and background scroll lock. - Fixed mobile bottom navigation
where appropriate; page content must not be obscured. - Use
mobile-friendly cards instead of forcing wide desktop tables onto small
screens.

------------------------------------------------------------------------

## 11. Development Phases and Acceptance Criteria

### Phase 0 -- Project inspection and planning

-   Inspect current repository and preserve working code.
-   Confirm stack, conventions, environment, and current implementation.
-   Create/maintain this project README.

**Done when:** Existing structure and implementation status are
documented.

### Phase 1 -- Backend foundation

-   Express app and server setup.
-   MongoDB connection.
-   Environment configuration.
-   Central error handling and 404 handling.
-   API response utility.
-   Validation middleware.
-   Security headers, CORS, rate limiting, logging.
-   Health-check endpoint.
-   Socket.IO foundation.

**Done when:** Server starts, database connects, health endpoint reports
server and database status, and basic tests pass.

### Phase 2 -- Database design and models

-   Review collection relationships and embedding/reference decisions.
-   Implement Mongoose models.
-   Add schema validation and indexes.
-   Add model compilation tests.
-   Document state enums and critical invariants.

**Done when:** All approved models compile, indexes are reviewed, and
relationships/business rules are documented.

### Phase 3 -- Authentication and authorization

-   Registration/login/logout.
-   Access and refresh token lifecycle.
-   Password reset.
-   Role-based access and resource ownership checks.
-   Account status handling.

**Done when:** Customer, Provider, and Admin access is protected and
tested.

### Phase 4 -- Customer, provider, location, and catalogue

-   Customer profile and addresses.
-   Provider profile, documents, verification, skills, availability.
-   Cities and service areas.
-   Categories, services, and pricing.

**Done when:** Admin can manage catalogue and provider eligibility;
customer/provider data is validated.

### Phase 5 -- Booking and assignment

-   Website booking creation.
-   Admin-created WhatsApp booking.
-   Admin review and decision.
-   Provider matching suggestions.
-   Admin-confirmed assignment.
-   Provider accept/reject and reassignment.
-   Booking history and notifications.

**Done when:** A booking can complete the approved assignment workflow
with an auditable history.

### Phase 6 -- Inspection and quotation

-   Inspection scheduling and completion.
-   Itemized quotation.
-   Customer approval/rejection.
-   Immutable quotation revisions.
-   Work-start eligibility checks.

**Done when:** Work cannot start without required quotation approval and
payment conditions.

### Phase 7 -- Payments and platform earnings

-   Advance calculation and collection.
-   Razorpay integration and verified webhooks.
-   Remaining payment.
-   Refund handling.
-   Commission/lead-fee snapshots.
-   Provider earning and payout records.

**Done when:** Payment processing is idempotent, reconciled, auditable,
and tested for failure cases.

### Phase 8 -- Operations and platform features

-   Reviews.
-   Complaints and disputes.
-   Notifications.
-   Coupons.
-   Admin reports and analytics.
-   Activity logs and settings.

**Done when:** Core operational workflows are available to Admin and
relevant users.

### Phase 9 -- Production readiness and launch

-   Automated tests and API integration tests.
-   Security review.
-   Index/query review.
-   Backup and restore plan.
-   Logging and monitoring.
-   Deployment and environment configuration.
-   Launch checklist for Damoh.
-   Operational support and incident process.

**Done when:** Critical workflows pass tests and the platform has a
documented production runbook.

------------------------------------------------------------------------

## 12. Working Rules for GitHub Copilot / AI Coding Agents

Whenever an AI coding agent works on this repository:

1.  Read this README before making changes.
2.  Inspect existing files and conventions first.
3.  Work only on the requested phase/module.
4.  Do not implement future phases prematurely.
5.  Do not rewrite working code without a clear reason and approval.
6.  Do not invent business rules or financial behavior.
7.  Preserve API naming and schema consistency.
8.  Validate inputs and enforce authorization server-side.
9.  Add tests for important business logic and edge cases.
10. Update this README when an approved business decision or
    implementation status changes.
11. Report changed files, commands run, tests passed/failed, and pending
    configuration.
12. Never claim a feature is complete unless it is implemented and
    verified.

------------------------------------------------------------------------

## 13. Current Project Status

Updated on 2 January 2027 against the current React, Express.js and
MongoDB implementation.

### 13.1 Implemented modules

| Area | Current implementation |
|---|---|
| Customer website | Damoh-branded responsive React homepage, service categories, Direct Booking and Inspection Booking modal |
| Public booking | Guest booking submission, booking ID generation, separate booking/payment status fields, optional attachment link |
| Public booking tracking | Customer can track a booking using Booking ID and mobile number, with status history |
| Mobile navigation | Functional public mobile drawer, scroll lock, close control and booking-tracking link |
| Admin dashboard | Role-aware Damoh operations dashboard with live booking/provider counts and operational summary |
| Admin bookings | Booking search, status filter, status updates, and provider assignment modal |
| Admin providers | Provider directory, provider search/filter, verification, rejection reason, suspend/activate and provider details |
| Provider creation | Admin can create a Provider login, profile, experience, categories, services and coverage areas |
| Provider authentication | Provider login redirects to the provider workspace |
| Provider self-registration | Public provider registration form, account/profile creation and pending verification state |
| Provider profile and pricing | Provider profile, experience, visit/labour/emergency charges, payout cycle, tools and references |
| Provider documents | Secure image/PDF upload to Cloudinary and Admin approve/reject document review |
| Provider availability | Working-day and time-slot management with assignment availability toggle |
| Provider verification checklist | Admin checklist for identity, skills, references, pricing, terms and trial completion |
| Provider dashboard | Assignment list, accepted/pending/rejected counts, accept/reject assignment actions |
| Provider assignment | Admin assigns only verified active providers; provider assignment creates assignment and audit history |
| Services | Add/edit/deactivate/delete service, rupee input conversion to paise, image preview and pricing-model fields |
| Categories | Marketplace category API and category creation inside the service form |
| Super Admin access | Super Admin bypasses route-level permissions; supported role naming variants and `isAdmin` flag are handled |
| Booking status | PDF-aligned status names, including pending review, assignment, visit, inspection, quotation and completion states |
| Audit trail | Booking status history is append-only and public booking submission now omits an invalid changed-by requirement |
| Security foundation | JWT auth middleware, populated roles, role-permission lookup, server-side authorization and active provider checks |

### 13.2 Partially implemented modules

| Area | Implemented | Remaining |
|---|---|---|
| Provider verification | Status/profile, document upload/review, formal checklist and verified/active activation | Trial-job rating entry UI and long-term consent/agreement storage |
| Provider availability | Provider UI, working days and time-slot API | Multi-slot editing, distance/area constraints and automated eligibility checks |
| Inspection workflow | Inspection booking type and status values | Inspection report, photos, findings and report model |
| Quotation workflow | Status values and PDF-aligned fields | Versioned quotation models, itemized labour/material charges, customer approval and revision |
| Payments | Separate booking payment status field | Manual/online payment entry, receipts, refunds and reconciliation |
| Settlements | Provider assignment and profile foundation | Commission calculation, payout statements and settlement history |
| Complaints/reviews | Existing collection roadmap | Review and complaint UI/API and resolution workflow |
| Customer/provider registration | Login and provider creation; public customer booking | Full customer account/address flow and provider self-registration |
| Reports/notifications | Admin dashboard summary | Charts from real financial data, KPIs, notification delivery and report exports |

### 13.3 Not yet implemented or requiring external setup

-   Razorpay or another payment gateway.
-   Refund and settlement gateway integration.
-   Official WhatsApp API integration.
-   Production OTP/email configuration and reliable delivery monitoring.
-   HTTPS deployment, production CORS/domains and production environment values.
-   Automated tests for booking assignment, quotation approval and financial calculations.
-   Database backup, restore testing and production monitoring.
-   Payment, quotation and provider payout Mongoose collections described in the roadmap.

### 13.4 Verified status summary

| Area | Status |
|---|---|
| Business model and core decisions | Defined |
| React customer homepage | Implemented |
| Public Direct/Inspection booking | Implemented |
| Public booking tracking | Implemented |
| Mobile public/admin navigation | Implemented |
| Admin dashboard | Implemented with live database counts |
| Admin bookings | Implemented for review, status change and assignment |
| Admin service providers | Implemented for creation, filtering, verification and activation |
| Admin services/categories | Implemented for core CRUD and pricing |
| Provider dashboard | Implemented for assignment accept/reject |
| Super Admin route access | Implemented |
| Authentication foundation | Implemented; complete refresh/session policy remains to be finalized |
| Inspection/quotation/payment/settlement APIs | Partial or pending |
| Production deployment | Pending |

------------------------------------------------------------------------

## 14. Immediate Next Steps

1.  Add provider document upload and the formal provider verification
    checklist.
2.  Add provider availability and service-area assignment coverage.
3.  Add the complete inspection report and versioned quotation models.
4.  Add customer quotation approval and revision APIs/UI.
5.  Add manual payment entry, receipts, refunds and settlement statements.
6.  Add commission/lead-fee calculation and provider payout records.
7.  Add complaint and review workflows with ticket ownership and resolution.
8.  Complete customer address/profile and provider self-registration flows.
9.  Add integration tests for provider creation, assignment, accept/reject,
    status transitions and public booking tracking.
10. Configure production CORS, environment secrets, HTTPS, backups and
    monitoring before launch.

**Primary development principle:** Build a reliable, secure,
admin-controlled marketplace in small, testable phases. Prioritize
correct booking workflows, financial integrity, and maintainability over
generating a large amount of code quickly.


------------------------------------------------------------------------

## 15. PDF Business Blueprint Gap Audit

**Reference document:** `Damoh_Home_Services_Complete_Business_Flow_English.pdf`  
**Audit date:** 2 January 2027  
**Implementation evidence:** Current project status recorded in Sections 13–14 of this README.

> Status labels describe the implementation documented in this README. They have not been independently re-tested against the source code during this documentation update. A planned model, status enum, form field, or dashboard count alone is not proof of a completed end-to-end workflow.

### 15.1 PDF requirements already implemented (according to current project status)

| PDF requirement | Current status | Evidence / notes |
|---|---|---|
| Damoh-branded customer website | Implemented | Responsive React homepage recorded in Section 13.1. |
| Direct Booking and Inspection Booking entry points | Implemented at booking-entry level | Customer can choose either booking type; complete inspection workflow remains pending. |
| Public booking submission | Implemented | Guest booking submission, Booking ID generation and optional attachment link are recorded. |
| Separate booking and payment status fields | Implemented at basic field level | Full payment processing and reconciliation are not implemented. |
| Public booking tracking | Implemented | Booking ID + mobile lookup and status history are recorded. |
| Admin dashboard | Implemented | Live booking/provider counts and operational summary are recorded. |
| Admin booking review and status update | Implemented at basic level | Search, status filter, status updates and assignment modal are recorded. |
| Admin provider directory and basic verification controls | Implemented at basic level | Search/filter, verification status, rejection reason, suspend/activate and details are recorded. |
| Admin-created provider account/profile | Implemented | Provider login, profile, experience, categories, services and coverage areas can be created by Admin. |
| Provider login and dashboard | Implemented at basic level | Provider workspace and assignment list/counts are recorded. |
| Provider accepts/rejects assignment | Implemented | Accept/reject actions are recorded. |
| Admin assignment to verified active provider | Implemented at basic level | Assignment and audit history are recorded. |
| Service/category management | Implemented at core CRUD level | Service add/edit/deactivate/delete and category creation are recorded. |
| Pricing model fields | Implemented at configuration/form level | Fixed, inspection fee, hourly and quotation-based fields are recorded; complete pricing workflows remain pending. |
| Booking status audit history | Implemented at basic level | Append-only status history is recorded. |
| Authentication and authorization foundation | Implemented at foundation level | JWT, role lookup and server-side permission checks are recorded; full session lifecycle and end-to-end tests remain. |

### 15.2 Partially implemented — remaining work

| Area | Implemented portion | Remaining work from the PDF |
|---|---|---|
| Provider verification | Basic status/profile/contact/category/service data and Admin verification controls | Secure identity-document upload and review; verification checklist; skills/reference/sample-work evidence; provider consent/agreement; trial-job record; verification decision history. |
| Provider availability | Availability Mongoose model exists | Provider availability UI/API, working days, time slots, availability updates and assignment eligibility checks. |
| Provider service coverage | Coverage areas can be entered during Admin provider creation | Dedicated city/locality/service-area management, distance/coverage validation and provider-area administration. |
| Inspection booking | Booking type and relevant status values exist | Inspection scheduling, visit details, findings, measurements, photos, customer notes, labour/material estimates, exclusions and persisted inspection report. |
| Quotation | Status values and some PDF-aligned fields exist | Quotation and quotation-item models; labour/material/visit/other charge breakdown; discounts/taxes; validity and duration; Accept/Reject/Request Changes actions; customer approval timestamp; immutable revision history; approved-version access for provider. |
| Payments | Basic separate payment status field exists | Payment records and purposes (advance/final/additional); cash/UPI/manual payment entry; receipt; transaction references; payment verification; reconciliation and failure handling. |
| Advance payment | Business rule is documented in Section 2 | Implement and test the 20% advance calculation against the initial estimate, disclose inspection fee terms, adjust advance against the approved final quotation and handle excess advance/refund/credit. |
| Refunds | Refunds are in the roadmap | Refund request/reason, approval, original payment method/reference, status tracking and reconciliation. |
| Commission / lead fee | Business models are documented | Configurable commission and lead-fee rules; prevent both being applied to one booking unless explicitly configured; save immutable financial snapshots. |
| Provider earnings and settlement | Provider/assignment foundation exists | Earning ledger, payout request, settlement statement, deductions, payout cycle, payout status and reconciliation. |
| Customer and provider accounts | Provider login and guest booking exist | Full customer registration/login/profile/multiple-address flow and provider self-registration/document submission flow. |
| Reviews and complaints | Collections are in the roadmap | Customer review/rating submission, complaint ticket, ticket owner, due date, evidence, resolution notes, rework/refund decision and dispute workflow. |
| Reports and notifications | Basic dashboard summary exists | Real operational/financial KPIs, charts, exportable reports and reliable in-app/email/SMS/WhatsApp notification delivery. |
| Authentication/session management | JWT foundation exists | Final access/refresh token lifecycle, rotation/revocation, logout/session handling, password reset and production delivery configuration. |

### 15.3 Not yet implemented / pending modules

1. **WhatsApp booking operations**
   - Admin form to manually create a booking received through WhatsApp.
   - Store booking source and customer/address/service snapshots.
   - WhatsApp Click-to-Chat links/templates for initial operations.
   - Official WhatsApp Business API integration is optional later work, not a launch prerequisite.

2. **System-generated provider suggestions**
   - Suggest only verified and active providers.
   - Match provider skill/category, service area/distance, availability and active workload.
   - Keep final assignment and confirmation under Admin control.

3. **Complete direct-booking workflow**
   - Provider visit-slot confirmation.
   - Fixed/revised price presentation and customer approval.
   - Work-start eligibility checks.
   - Provider work progress, provider completion and customer completion confirmation.
   - Payment reconciliation, earning calculation and settlement.

4. **Complete inspection-booking workflow**
   - Inspection fee disclosure and adjustment/refund terms before confirmation.
   - Provider visit and inspection report.
   - Quotation submission, customer decision and revised quotation approval.
   - Work scheduling and approved-scope enforcement.

5. **Cancellation and service-quality operations**
   - Customer cancellation and rescheduling policy.
   - Provider rejection/no-show handling and reassignment.
   - Poor/incomplete-work complaint and rework process.
   - Quotation dispute pause/review process.
   - Refund and resolution audit trail.

6. **Essential business records/templates**
   - Provider verification checklist.
   - Provider partner agreement/terms and consent record.
   - Inspection report template.
   - Versioned quotation with customer approval.
   - Work completion confirmation.
   - Payment receipt and provider settlement statement.
   - Complaint/refund/rework ticket.

7. **Operational KPI tracking**
   - Active verified provider coverage by category and service area.
   - Booking response time and provider acceptance rate.
   - Booking completion rate.
   - Provider/customer no-show and cancellation reasons.
   - Customer rating and work-quality feedback.
   - Contribution per booking.

8. **Production readiness**
   - Automated unit/API/integration tests for critical workflows.
   - Payment webhook signature verification and idempotency when gateway is integrated.
   - Financial-operation transaction and reconciliation tests.
   - Security review, query/index review and access-control tests.
   - HTTPS, production domains/CORS and environment secrets.
   - Database backup and tested restore process.
   - Logging, monitoring and incident/support process.
   - Damoh pilot and public-launch checklist.

### 15.4 Provider network and real-world launch tasks

These are business/operations tasks from the PDF, not merely software features. They must be completed before or during the Damoh pilot:

- Create a prospect list for all five initial categories: Electrician, Plumber, AC/Appliance Repair, Home Cleaning and Carpenter.
- Contact approximately 2–3 potential providers per category.
- Aim for at least 1–2 reliable active providers per category; this is a target, not a current provider count.
- Record experience, skills, tools, references, working days/hours, home-visit availability and service coverage.
- Check identity, practical skills, sample work/references and relevant licences/qualifications where applicable.
- Agree visit/labour rates, material handling, emergency charges, cancellation terms, commission/lead fee and payout cycle in writing.
- Explain customer-data confidentiality, conduct, complaints and rework terms.
- Supervise the first one or two trial jobs and record feedback.
- Activate a provider only after required checks and consent are complete.
- Select a limited initial launch area rather than promising coverage across all of Damoh/district.
- Finalize inspection fee and refund/adjustment policy, customer payment methods, payout cycle and applicable legal/tax/consumer/privacy terms.

### 15.5 PDF-to-MERN technology mapping

The PDF proposes .NET 8, ASP.NET Core MVC, SQL Server, Entity Framework Core and Mega Able. The project has deliberately chosen the existing MERN implementation instead. This is a technology substitution, not a pending requirement.

| PDF technology | Project implementation |
|---|---|
| .NET 8 / ASP.NET Core MVC | Node.js + Express.js |
| SQL Server | MongoDB |
| Entity Framework Core | Mongoose |
| ASP.NET Core Identity | Existing JWT authentication + role/permission authorization |
| Bootstrap and JavaScript | React + existing Bootstrap/CSS/JavaScript direction |
| Mega Able Admin Template | Existing Admin UI/template direction; preserve current working design |
| Server-side MVC views | React customer, provider and admin portals |
| WhatsApp communication | Initially manual/Click-to-Chat; official API can be considered later |

### 15.6 Recommended implementation order from this audit

| Priority | Work item | Dependency / reason |
|---|---|---|
| P0 | Complete provider verification documents/checklist and provider availability/service-area management | Assignment quality and provider eligibility depend on verified operational data. |
| P0 | Complete booking workflow and provider suggestion rules | Establish the core Admin-controlled service operation. |
| P0 | Inspection report and quotation models, itemized quotation, revision and customer approval | Required before complex jobs can safely proceed. |
| P0 | Work scheduling, approved-scope checks and customer completion confirmation | Closes the service-delivery lifecycle. |
| P0 | Manual payment records, 20% advance rules, receipts and reconciliation | Supports launch without waiting for gateway integration. |
| P0 | Commission/lead-fee snapshots, provider earnings and settlement statements | Required for auditable platform/provider finances. |
| P1 | Customer accounts/addresses and provider self-registration | Improves self-service beyond guest booking/Admin-created providers. |
| P1 | Complaints, refunds, reviews and rework workflow | Customer protection and service-quality operations. |
| P1 | WhatsApp booking entry, notifications, reports and KPI dashboard | Operational efficiency and management visibility. |
| P1 | Automated tests, security review, backups, monitoring and deployment | Required before live pilot/public launch. |
| Business prerequisite | Provider recruitment, written policies, trial jobs and launch-area selection | Must proceed alongside software development; cannot be completed by code alone. |

### 15.7 Completion rule

A module must be marked **Implemented** only when its required UI/API, database persistence, authorization, validation, business rules and relevant tests work together. A model, status enum, placeholder screen, dashboard count or roadmap entry alone is not proof of completion.

Keep the existing Section 13 implementation status as the project-status source of truth. Update its tables and this audit whenever work is completed and verified. Do not mark external setup or real-world provider-network tasks complete without evidence.

