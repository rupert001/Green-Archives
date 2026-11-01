# Database Schema

## users

- account_id — Unique identifier for the account
- full_name — Full legal name of the user
- email_address — DLSU email address of the account
- account_role — student / coordinator / admin / assistant / staff / faculty
- home_dept — IT / CT / ST (null for college-wide staff)
- created_on — Account creation timestamp

## submissions

- submission_id — Unique identifier for the publication record
- student_id — FK → users.account_id
- work_title — Title of the publication
- author_name — Semicolon-delimited author roster (supports multiple student co-authors)
- adviser_name — Primary thesis adviser name
- panel_chair — Oral defense panel chair name
- panel_members — Oral defense panel members roster
- keywords — Subject index terms and topic tags
- abstract_text — Summary text of the publication
- discipline — CCS research field enum of the publication
- adric_lab — AdRIC research center affiliation enum (null for bachelor's theses)
- collection_series — ETDB / ETDM / ETDD
- degree_name — Degree program of the student author
- release_type — immediate / embargoed / storage_only
- embargo_date — Institutional embargo release date
- embargo_span — none / 1yr / 2yr / 3yr
- ip_covered — Intellectual property policy coverage status
- review_state — draft / active / rejected / approved / published
- created_on — Publication record creation date
- updated_on — Status update timestamp

## submission_files

- file_record — Unique identifier for the file record
- submission_id — FK → submissions.submission_id
- file_kind — manuscript / approval / consent / poster / watermarked / chapter
- storage_key — Object storage path in bucket
- file_bytes — File size in bytes
- chapter_num — Chapter sequence number if applicable
- start_page — Initial page number of chapter range
- close_page — Final page number of chapter range
- uploaded_by — FK → users.account_id
- uploaded_on — File upload timestamp

## submission_panel

- panel_record — Unique identifier for the panel assignment
- submission_id — FK → submissions.submission_id
- panelist_id — FK → users.account_id
- panel_role — adviser / chair / member / coordinator / dept_head
- name_public — Public visibility flag for panelist name

## submission_tags

- tag_record — Unique identifier for tag record
- submission_id — FK → submissions.submission_id
- tag_category — domain / keyword / tool
- tag_value — Tag label text

## review_actions

- action_record — Unique identifier for review action
- submission_id — FK → submissions.submission_id
- reviewer_id — FK → users.account_id (null if automated check)
- review_stage — validation / compliance / scope
- decision_type — pass / fail / accept / reject
- review_notes — Evaluator review comments
- created_on — Action execution timestamp

## Enums Reference

### discipline
- Artificial Intelligence and Robotics
- Information and Network Security
- Databases and Information Systems
- Visual Graphics and User Interface
- Numerical Analysis and Computation
- Systems and Network Architecture
- Software Design and Code Compilers
- Theoretical Models and Algorithms

### adric_lab (optional; null for bachelor's theses)
- BIOL — BioL - Bioinformatics Lab
- CAR — CAR - Automation Research
- CITE4D — CITE4D - ICT for Development
- CeLT — CeLT - Language Technologies
- CeHCI — CeHCI - Computer Innovations
- CNIS — CNIS - Information Security
- CIVI — CIVI - Visual Innovations
- GAME — GAME - Graphics and Animation
- HXIL — HXIL - Human X Interaction
- TE3D — TE3D - Technology Design

### collection_series
- ETDB — Bachelor's Theses
- ETDM — Master's Theses
- ETDD — Doctoral Dissertations
