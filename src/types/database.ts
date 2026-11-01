export type UserRole = 'student' | 'coordinator' | 'admin' | 'assistant' | 'staff' | 'faculty';
export type DepartmentType = 'IT' | 'CT' | 'ST';
export type ReleaseType = 'immediate' | 'embargoed' | 'storage_only';
export type EmbargoSpan = 'none' | '1yr' | '2yr' | '3yr';
export type ReviewState = 'draft' | 'active' | 'rejected' | 'approved' | 'published';
export type FileKind = 'manuscript' | 'approval' | 'consent' | 'poster' | 'watermarked' | 'chapter';
export type PanelRole = 'adviser' | 'chair' | 'member' | 'coordinator' | 'dept_head';
export type TagCategory = 'domain' | 'keyword' | 'tool';
export type ReviewStage = 'validation' | 'compliance' | 'scope';
export type DecisionType = 'pass' | 'fail' | 'accept' | 'reject';

export type DisciplineType =
  | 'Artificial Intelligence and Robotics'
  | 'Information and Network Security'
  | 'Databases and Information Systems'
  | 'Visual Graphics and User Interface'
  | 'Numerical Analysis and Computation'
  | 'Systems and Network Architecture'
  | 'Software Design and Code Compilers'
  | 'Theoretical Models and Algorithms';

export type CollectionType = 'etdb' | 'etdm' | 'etdd' | 'bachelors' | 'masters' | 'dissertations';

export function getCollectionLevel(degreeName: string): 'etdb' | 'etdm' | 'etdd' {
  const lower = (degreeName || '').toLowerCase();
  if (lower.includes('doctor') || lower.includes('phd') || lower.includes('dissertation')) {
    return 'etdd';
  }
  if (
    lower.includes('master') ||
    lower.includes('mscs') ||
    lower.includes('msit') ||
    lower.includes('m.s.') ||
    lower.includes('m.sc')
  ) {
    return 'etdm';
  }
  return 'etdb';
}

export type AdricLab =
  | 'BIOL'
  | 'CAR'
  | 'CITE4D'
  | 'CeLT'
  | 'CeHCI'
  | 'CNIS'
  | 'CIVI'
  | 'GAME'
  | 'HXIL'
  | 'TE3D';

export interface UserProfile {
  account_id: string; // FK to auth.users.id
  full_name: string;
  email_address: string;
  account_role: UserRole;
  home_dept: DepartmentType | null;
  created_on?: string;
}

export interface Submission {
  submission_id: string;
  student_id: string;
  work_title: string;
  author_name?: string | null;
  adviser_name?: string | null;
  panel_chair?: string | null;
  panel_members?: string | null;
  keywords?: string | null;
  abstract_text: string;
  discipline: DisciplineType;
  adric_lab?: AdricLab | null;
  degree_name: string;
  collection_series?: string;
  release_type: ReleaseType;
  embargo_date?: string | null;
  embargo_span: EmbargoSpan;
  ip_covered: boolean;
  review_state: ReviewState;
  created_on: string;
  updated_on: string;
}

export interface PublicationItem {
  submission_id: string;
  student_id: string;
  author_name: string;
  adviser_name?: string | null;
  panel_chair?: string | null;
  panel_members?: string | null;
  keywords?: string | null;
  work_title: string;
  abstract_text: string;
  discipline: DisciplineType | string;
  adric_lab?: AdricLab | string | null;
  home_dept: DepartmentType | string;
  degree_name: string;
  collection_series?: string;
  release_type: ReleaseType;
  embargo_date?: string | null;
  embargo_span: EmbargoSpan;
  ip_covered: boolean;
  review_state: ReviewState;
  created_on: string;
  year: number;
  collection_level?: CollectionType;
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
          account_role?: UserRole;
          home_dept?: DepartmentType | null;
          created_on?: string;
        };
        Update: {
          account_id?: string;
          full_name?: string;
          email_address?: string;
          account_role?: UserRole;
          home_dept?: DepartmentType | null;
          created_on?: string;
        };
        Relationships: [];
      };
      submissions: {
        Row: Submission;
        Insert: {
          submission_id?: string;
          student_id: string;
          work_title: string;
          abstract_text: string;
          discipline: DisciplineType;
          adric_lab?: AdricLab | null;
          degree_name: string;
          release_type?: ReleaseType;
          embargo_span?: EmbargoSpan;
          ip_covered?: boolean;
          review_state?: ReviewState;
          created_on?: string;
          updated_on?: string;
        };
        Update: {
          submission_id?: string;
          student_id?: string;
          work_title?: string;
          abstract_text?: string;
          discipline?: DisciplineType;
          adric_lab?: AdricLab | null;
          degree_name?: string;
          release_type?: ReleaseType;
          embargo_span?: EmbargoSpan;
          ip_covered?: boolean;
          review_state?: ReviewState;
          created_on?: string;
          updated_on?: string;
        };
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
        Update: {
          file_record?: string;
          submission_id?: string;
          file_kind?: FileKind;
          storage_key?: string;
          file_bytes?: number;
          chapter_num?: number | null;
          start_page?: number | null;
          close_page?: number | null;
          uploaded_by?: string;
          uploaded_on?: string;
        };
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
        Update: {
          panel_record?: string;
          submission_id?: string;
          panelist_id?: string;
          panel_role?: PanelRole;
          name_public?: boolean;
        };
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
        Update: {
          tag_record?: string;
          submission_id?: string;
          tag_category?: TagCategory;
          tag_value?: string;
        };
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
        Update: {
          action_record?: string;
          submission_id?: string;
          reviewer_id?: string | null;
          review_stage?: ReviewStage;
          decision_type?: DecisionType;
          review_notes?: string | null;
          created_on?: string;
        };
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
      discipline_enum: DisciplineType;
      adric_lab_enum: AdricLab;
    };
    CompositeTypes: Record<string, never>;
  };
};
