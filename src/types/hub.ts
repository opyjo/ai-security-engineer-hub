export type TabId =
  | "overview"
  | "roadmap"
  | "labs"
  | "courses"
  | "project"
  | "interview"
  | "jobs";

export type CourseStatus = "todo" | "doing" | "done";

export type ApplicationStatus =
  | "Target"
  | "Applied"
  | "Recruiter Screen"
  | "Technical / Design"
  | "Offer";

export interface RoadmapTask {
  id: string;
  title: string;
  hours: number;
  tag: string;
  summary: string;
  actionSteps: string[];
  resourceLabel?: string;
  resourceUrl?: string;
}

export interface RoadmapWeek {
  id: string;
  weekLabel: string;
  title: string;
  phase: string;
  goal: string;
  tasks: RoadmapTask[];
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  track: "llm-security" | "red-team" | "aws-cloud" | "appsec";
  cost: "Free" | "Paid";
  priceNote: string;
  roiTag: "Start Free First" | "Best Paid ROI" | "Canadian HR Key" | "Employer-Sponsored" | "Optional Structured";
  duration: string;
  format: string;
  stack: string;
  url: string;
  why: string;
}

export interface ArchLayer {
  id: string;
  step: string;
  name: string;
  stack: string;
  summary: string;
  controls: string[];
  deliverable: string;
}

export interface ProjectMilestone {
  id: string;
  phase: "Part 1: Proxy & AWS" | "Part 2: Console & Proof";
  title: string;
  acceptanceCriteria: string;
}

export interface SkillDomain {
  id: string;
  name: string;
  area: string;
  target: number;
  defaultVal: number;
  howToClose: string;
}

export interface InterviewDrill {
  id: string;
  category: string;
  difficulty: "Senior" | "Staff";
  question: string;
  contextHint: string;
  rubric: string[];
  antiPatterns: string[];
}

export interface EmployerTarget {
  id: string;
  company: string;
  category: "Canadian Bank & Fintech" | "Canadian Tech & AI Hub" | "Remote US Security & AI";
  location: string;
  compRange: string;
  roles: string;
  angle: string;
  careersUrl: string;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  compRange: string;
  status: ApplicationStatus;
  url: string;
  notes: string;
  updatedAt: string;
}

export interface HubState {
  tasks: Record<string, boolean>;
  labs: Record<string, boolean>;
  courses: Record<string, CourseStatus>;
  project: Record<string, boolean>;
  skills: Record<string, number>;
  interviewNotes: Record<string, string>;
  applications: JobApplication[];
  weeklyHours: number;
  theme: "light" | "dark";
}
