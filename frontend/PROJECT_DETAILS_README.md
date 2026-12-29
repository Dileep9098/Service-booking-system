# Local Service Booking Marketplace

## Project Details, Business Requirements & Development Roadmap

> **Project type:** Admin-controlled local service booking marketplace\
> **Initial launch location:** Hatta, Madhya Pradesh, India\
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

The first launch will focus on Hatta. The architecture must allow new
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

  Initial launch                      Hatta, Madhya Pradesh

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
  `cities`                            Supported cities; initially Hatta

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
-   Launch checklist for Hatta.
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

Update this section as work progresses.

  Area                                Status
  ----------------------------------- ------------------------------------
  Business model and core decisions   Defined
  Customer UI templates               Reported as completed
  Provider Dashboard design           Prompt prepared; verify repository
  Admin Dashboard design              To be implemented/verified
  Backend foundation                  Core server structure inspected; service-booking foundation routes/models added
  Database schema                     Initial customer, provider, location, catalogue, and booking models implemented
  Authentication                      Pending
  Customer and provider APIs          Pending
  Service catalogue APIs              Pending
  Booking and assignment APIs         Pending
  Inspection and quotation APIs       Pending
  Payment and finance APIs            Pending
  Notifications and reports           Pending
  Production deployment               Pending

> Status values should be updated only after checking the actual
> repository and tests.

------------------------------------------------------------------------

## 14. Immediate Next Steps

1.  Inspect the existing Node.js backend repository.
2.  Confirm the existing project structure and installed packages.
3.  Complete Phase 1 backend foundation if it is not already complete.
4.  Review the MongoDB collection architecture.
5.  Finalize and implement Mongoose models.
6.  Test model compilation, indexes, and relationships.
7.  Share the implementation report for review.
8.  Start authentication only after the database design is approved.

**Primary development principle:** Build a reliable, secure,
admin-controlled marketplace in small, testable phases. Prioritize
correct booking workflows, financial integrity, and maintainability over
generating a large amount of code quickly.
