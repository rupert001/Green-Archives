# To-Be Process Flow

Actors: Student Author, ETD Coordinator, CCS Repository Admin, CCS Repository Assistant

- Start Event (Student Author): Approved Post-Defense Clearance Received
  - Activity (Student Author): Access Green Archives Portal
  - Activity (Student Author): Input Structured Record Metadata
  - Activity (Student Author): Set Release And Embargo Preference
  - Activity (Student Author): Upload Project Files Package
  - Activity (Student Author): Confirm Submission To System
  - Activity (ETD Coordinator): Validate Submission Completeness
  - Exclusive Gateway (ETD Coordinator): Validation Check
    - Branch A (Fail):
      - Activity (ETD Coordinator): Flag Submission With Errors
      - Activity (Student Author): Correct And Resubmit Fields
    - Branch B (Pass): Proceed To Compliance Inspection
  - Activity (ETD Coordinator): Inspect Submission For Compliance
  - Exclusive Gateway (ETD Coordinator): Department Compliance Check
    - Branch A (Reject):
      - Activity (ETD Coordinator): Return Submission With Comments
      - Activity (Student Author): Update Details And Resubmit
    - Branch B (Accept):
      - Activity (ETD Coordinator): Endorse Record To Admin
  - Activity (CCS Repository Admin): Inspect Endorsed Record Package
  - Exclusive Gateway (CCS Repository Admin): Program Scope Check
    - Branch A (Reject):
      - Activity (CCS Repository Admin): Issue Rejection Notice
      - Activity (Student Author): Revise And Resubmit Details
    - Branch B (Accept):
      - Activity (CCS Repository Admin): Approve Archival Record
      - Activity (CCS Repository Assistant): Audit And Edit Metadata
      - Activity (CCS Repository Admin): Set Embargo Controls
  - Activity (CCS Repository Assistant): Download Approved Manuscript File
  - Parallel Gateway (CCS Repository Assistant): Execute Document Preparation
    - Path 1: Apply Digital Page Watermark
    - Path 2: Add Official Copyright Page
    - Path 3: Split Document Into Chapters
    - Path 4: Index Metadata For Search
  - Parallel Gateway (CCS Repository Assistant): Complete Document Preparation
  - Activity (CCS Repository Assistant): Upload Processed Chapter Files
  - Activity (CCS Repository Admin): Publish Record To Repository
  - Activity (CCS Repository Admin): Update Analytics Dashboard
- End Event (CCS Repository Admin): Archival Publication Finished

## Submission states this implies

draft → active (validation, compliance, or scope review) → rejected (any gate fails, loops back to student) → approved → published

## Notes for build

- Chapters split by admin/assistant-confirmed page ranges, not automatic text detection.
- Document prep (watermark, copyright page, chapter split, search index) can run in parallel — no dependency order between them.
- Metadata edits belong to Assistant, not Admin — Admin's role is approval, embargo, and scope, not data entry.
