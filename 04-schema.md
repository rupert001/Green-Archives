# Database Schema

## users

- account_id — Unique identifier for the account
- full_name — Full legal name of the account
- email_address — DLSU-issued email of the account
- account_role — student / coordinator / admin / assistant / faculty
- home_dept — IT / CT / ST
- created_on — Date the account was made

## submissions

- submission_id — Unique identifier for the submission
- student_id — FK → users.account_id
- work_title — Title of the submitted work
- abstract_text — Summary of the submitted work
- discipline — CCS research field enum of the work
- adric_lab — Optional AdRIC laboratory affiliation
- degree_name — Degree program of the student
- release_type — immediate / embargoed / storage_only
- embargo_span — none / 1yr / 2yr / 3yr
- ip_covered — Whether covered by IP Policy
- review_state — draft / active / rejected / approved / published
- created_on — Date the submission was made
- updated_on — Date the status last changed

## submission_files

- file_record — Unique identifier for the file
- submission_id — FK → submissions.submission_id
- file_kind — manuscript / approval / consent / poster / watermarked / chapter
- storage_key — Location of the file in S3
- file_bytes — Size of the file in bytes
- chapter_num — Order of the chapter, if it applies
- start_page — First page of the chapter range
- close_page — Last page of the chapter range
- uploaded_by — FK → users.account_id
- uploaded_on — Date the file was sent up

## submission_panel

- panel_record — Unique identifier for the row
- submission_id — FK → submissions.submission_id
- panelist_id — FK → users.account_id
- panel_role — adviser / chair / member / coordinator / dept_head
- name_public — Whether the signer's name can be searched

## submission_tags

- tag_record — Unique identifier for the row
- submission_id — FK → submissions.submission_id
- tag_category — domain / keyword / tool
- tag_value — Text of the tag itself

## review_actions

- action_record — Unique identifier for the row
- submission_id — FK → submissions.submission_id
- reviewer_id — FK → users.account_id, null if automatic
- review_stage — validation / compliance / scope
- decision_type — pass / fail / accept / reject
- review_notes — Comments left by the reviewer
- created_on — Date the action took place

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

### adric_lab (optional)
- BIOL — Bioinformatics & Data Analysis Lab
- CAR — Center for Automation Research
- CITE4D — Center for ICT for Development
- CeLT — Center for Language Technologies
- CeHCI — Center for Human-Computer Interaction
- CNIS —  Center for Networks & Information Security
- CIVI — Center for Immersive Visual Systems
- GAME — Graphics, Animation, Media, Entertainment
- HXIL — Human Experience & Interaction Lab
- TE3D — Technology, Educ., Ent., Empathy, Design

### collection_series
- ETDB — Bachelor's Theses
- ETDM — Master's Theses
- ETDD — PhD Dissertations

