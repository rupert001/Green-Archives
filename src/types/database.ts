export type UserRole = 'student' | 'coordinator' | 'admin' | 'staff' | 'faculty';
export type DepartmentType = 'IT' | 'CT' | 'ST';
export type ReleaseType = 'immediate' | 'embargoed' | 'storage_only';
export type EmbargoSpan = 'none' | '1yr' | '2yr' | '3yr';
export type ReviewState = 'draft' | 'active' | 'rejected' | 'approved' | 'published';
export type FileKind = 'manuscript' | 'approval' | 'consent' | 'poster' | 'watermarked' | 'chapter';
export type PanelRole = 'adviser' | 'chair' | 'member' | 'coordinator' | 'dept_head';
export type TagCategory = 'domain' | 'keyword' | 'tool';
export type ReviewStage = 'validation' | 'compliance' | 'scope';
export type DecisionType = 'pass' | 'fail' | 'accept' | 'reject';

export interface UserProfile {
  account_id: string; // FK to auth.users.id
  full_name: string;
  email_address: string;
  account_role: UserRole;
  home_dept: DepartmentType;
  created_on?: string;
}

export interface Submission {
  submission_id: string;
  student_id: string;
  work_title: string;
  abstract_text: string;
  discipline: string;
  degree_name: string;
  release_type: ReleaseType;
  embargo_span: EmbargoSpan;
  ip_covered: boolean;
  review_state: ReviewState;
  created_on: string;
  updated_on: string;
}

export interface SubmissionFile {
  file_record: string;
  submission_id: string;
  file_kind: FileKind;
  storage_key: string;
  file_bytes: number;
  chapter_num: number | null;
  start_page: number | null;
  close_page: number | null;
  uploaded_by: string;
  uploaded_on: string;
}

export interface SubmissionPanel {
  panel_record: string;
  submission_id: string;
  panelist_id: string;
  panel_role: PanelRole;
  name_public: boolean;
}

export interface SubmissionTag {
  tag_record: string;
  submission_id: string;
  tag_category: TagCategory;
  tag_value: string;
}

export interface ReviewAction {
  action_record: string;
  submission_id: string;
  reviewer_id: string | null;
  review_stage: ReviewStage;
  decision_type: DecisionType;
  review_notes: string | null;
  created_on: string;
}

export type Database = {
  public: {
    Tables: {
      users: {
        Row: UserProfile;
        Insert: {
          account_id: string;
          full_name: string;
          email_address: string;
          account_role: UserRole;
          home_dept: DepartmentType;
          created_on?: string;
        };
        Update: Partial<{
          account_id: string;
          full_name: string;
          email_address: string;
          account_role: UserRole;
          home_dept: DepartmentType;
          created_on?: string;
        }>;
        Relationships: [];
      };
      submissions: {
        Row: Submission;
        Insert: {
          submission_id?: string;
          student_id: string;
          work_title: string;
          abstract_text: string;
          discipline: string;
          degree_name: string;
          release_type?: ReleaseType;
          embargo_span?: EmbargoSpan;
          ip_covered?: boolean;
          review_state?: ReviewState;
          created_on?: string;
          updated_on?: string;
        };
        Update: Partial<{
          submission_id?: string;
          student_id: string;
          work_title: string;
          abstract_text: string;
          discipline: string;
          degree_name: string;
          release_type?: ReleaseType;
          embargo_span?: EmbargoSpan;
          ip_covered?: boolean;
          review_state?: ReviewState;
          created_on?: string;
          updated_on?: string;
        }>;
        Relationships: [];
      };
      submission_files: {
        Row: SubmissionFile;
        Insert: {
          file_record?: string;
          submission_id: string;
          file_kind: FileKind;
          storage_key: string;
          file_bytes: number;
          chapter_num?: number | null;
          start_page?: number | null;
          close_page?: number | null;
          uploaded_by: string;
          uploaded_on?: string;
        };
        Update: Partial<{
          file_record?: string;
          submission_id: string;
          file_kind: FileKind;
          storage_key: string;
          file_bytes: number;
          chapter_num?: number | null;
          start_page?: number | null;
          close_page?: number | null;
          uploaded_by: string;
          uploaded_on?: string;
        }>;
        Relationships: [];
      };
      submission_panel: {
        Row: SubmissionPanel;
        Insert: {
          panel_record?: string;
          submission_id: string;
          panelist_id: string;
          panel_role: PanelRole;
          name_public?: boolean;
        };
        Update: Partial<{
          panel_record?: string;
          submission_id: string;
          panelist_id: string;
          panel_role: PanelRole;
          name_public?: boolean;
        }>;
        Relationships: [];
      };
      submission_tags: {
        Row: SubmissionTag;
        Insert: {
          tag_record?: string;
          submission_id: string;
          tag_category: TagCategory;
          tag_value: string;
        };
        Update: Partial<{
          tag_record?: string;
          submission_id: string;
          tag_category: TagCategory;
          tag_value: string;
        }>;
        Relationships: [];
      };
      review_actions: {
        Row: ReviewAction;
        Insert: {
          action_record?: string;
          submission_id: string;
          reviewer_id?: string | null;
          review_stage: ReviewStage;
          decision_type: DecisionType;
          review_notes?: string | null;
          created_on?: string;
        };
        Update: Partial<{
          action_record?: string;
          submission_id: string;
          reviewer_id?: string | null;
          review_stage: ReviewStage;
          decision_type: DecisionType;
          review_notes?: string | null;
          created_on?: string;
        }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      department_type: DepartmentType;
      release_type_enum: ReleaseType;
      embargo_span_enum: EmbargoSpan;
      review_state_enum: ReviewState;
      file_kind_enum: FileKind;
      panel_role_enum: PanelRole;
      tag_category_enum: TagCategory;
      review_stage_enum: ReviewStage;
      decision_type_enum: DecisionType;
    };
    CompositeTypes: Record<string, never>;
  };
};
