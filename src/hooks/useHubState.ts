"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { COURSES } from "@/data/courses";
import { SECURITY_LABS } from "@/data/labs";
import { PROJECT_MILESTONES } from "@/data/project";
import { ROADMAP_WEEKS } from "@/data/roadmap";
import { SKILL_DOMAINS } from "@/data/career";
import type { CourseStatus, HubState, JobApplication } from "@/types/hub";

const STORAGE_KEY = "ai_security_engineer_hub_nextjs_v1";
const SYNC_EVENT = "ai-sec-hub-sync";

function createDefaultState(): HubState {
  const skills: Record<string, number> = {};
  for (const domain of SKILL_DOMAINS) {
    skills[domain.id] = domain.defaultVal;
  }
  return {
    tasks: {},
    labs: {},
    courses: {},
    project: {},
    skills,
    interviewNotes: {},
    applications: [
      {
        id: "app_sample_1",
        company: "TD Bank / EQ Bank (Example)",
        role: "Senior AI Security Engineer",
        location: "Toronto, ON (Hybrid)",
        compRange: "$145k – $195k CAD",
        status: "Target",
        url: "https://jobs.td.com/",
        notes: "Attach AgentGuard Threat Model + Before/After Promptfoo report.",
        updatedAt: "2026-12-07"
      }
    ],
    weeklyHours: 12,
    theme: "light"
  };
}

const DEFAULT_STATE: HubState = createDefaultState();

let cachedRaw: string | null = null;
let cachedParsed: HubState = DEFAULT_STATE;

function mergeWithDefault(parsed: Partial<HubState>): HubState {
  return {
    ...DEFAULT_STATE,
    ...parsed,
    skills: { ...DEFAULT_STATE.skills, ...(parsed.skills ?? {}) },
    applications: Array.isArray(parsed.applications)
      ? parsed.applications
      : DEFAULT_STATE.applications
  };
}

function getClientSnapshot(): HubState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_STATE;
      return cachedParsed;
    }
    cachedParsed = mergeWithDefault(JSON.parse(raw) as Partial<HubState>);
    return cachedParsed;
  } catch {
    return DEFAULT_STATE;
  }
}

function getServerSnapshot(): HubState {
  return DEFAULT_STATE;
}

function subscribe(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(SYNC_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(SYNC_EVENT, handler);
  };
}

function commitState(updater: (prev: HubState) => HubState) {
  const prev = getClientSnapshot();
  const next = updater(prev);
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  window.dispatchEvent(new Event(SYNC_EVENT));
}

export function useHubState() {
  const state = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.theme]);

  const toggleTask = useCallback((taskId: string) => {
    commitState((prev) => ({
      ...prev,
      tasks: { ...prev.tasks, [taskId]: !prev.tasks[taskId] }
    }));
  }, []);

  const markLabComplete = useCallback((labId: string, complete = true) => {
    commitState((prev) => ({
      ...prev,
      labs: { ...prev.labs, [labId]: complete }
    }));
  }, []);

  const setCourseStatus = useCallback((courseId: string, status: CourseStatus) => {
    commitState((prev) => ({
      ...prev,
      courses: { ...prev.courses, [courseId]: status }
    }));
  }, []);

  const toggleProjectMilestone = useCallback((milestoneId: string) => {
    commitState((prev) => ({
      ...prev,
      project: { ...prev.project, [milestoneId]: !prev.project[milestoneId] }
    }));
  }, []);

  const setSkillRating = useCallback((skillId: string, value: number) => {
    commitState((prev) => ({
      ...prev,
      skills: { ...prev.skills, [skillId]: value }
    }));
  }, []);

  const setInterviewNote = useCallback((drillId: string, note: string) => {
    commitState((prev) => ({
      ...prev,
      interviewNotes: { ...prev.interviewNotes, [drillId]: note }
    }));
  }, []);

  const addApplication = useCallback((app: Omit<JobApplication, "id" | "updatedAt">) => {
    const newItem: JobApplication = {
      ...app,
      id: `app_${Date.now()}`,
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    commitState((prev) => ({
      ...prev,
      applications: [newItem, ...prev.applications]
    }));
  }, []);

  const updateApplicationStatus = useCallback(
    (id: string, status: JobApplication["status"]) => {
      commitState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === id
            ? { ...a, status, updatedAt: new Date().toISOString().slice(0, 10) }
            : a
        )
      }));
    },
    []
  );

  const deleteApplication = useCallback((id: string) => {
    commitState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id)
    }));
  }, []);

  const setWeeklyHours = useCallback((hours: number) => {
    commitState((prev) => ({ ...prev, weeklyHours: hours }));
  }, []);

  const toggleTheme = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark"
    }));
  }, []);

  const importState = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<HubState>;
      commitState(() => mergeWithDefault(parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAll = useCallback(() => {
    commitState(() => createDefaultState());
  }, []);

  const metrics = useMemo(() => {
    const allTasks = ROADMAP_WEEKS.flatMap((w) => w.tasks);
    const doneTasks = allTasks.filter((t) => state.tasks[t.id]);
    const totalHours = allTasks.reduce((acc, t) => acc + t.hours, 0);
    const doneHours = doneTasks.reduce((acc, t) => acc + t.hours, 0);
    const remainingHours = Math.max(0, totalHours - doneHours);
    const taskPct = Math.round((doneTasks.length / allTasks.length) * 100);

    const doneLabs = SECURITY_LABS.filter((l) => state.labs[l.id]).length;
    const labPct = Math.round((doneLabs / SECURITY_LABS.length) * 100);

    const doneCourses = COURSES.filter((c) => state.courses[c.id] === "done").length;
    const coursePct = Math.round((doneCourses / COURSES.length) * 100);

    const doneProject = PROJECT_MILESTONES.filter((m) => state.project[m.id]).length;
    const projectPct = Math.round((doneProject / PROJECT_MILESTONES.length) * 100);

    let skillAchieved = 0;
    let skillTarget = 0;
    for (const s of SKILL_DOMAINS) {
      skillAchieved += Math.min(state.skills[s.id] ?? s.defaultVal, s.target);
      skillTarget += s.target;
    }
    const skillPct = Math.round((skillAchieved / skillTarget) * 100);

    const overallReadiness = Math.round(
      taskPct * 0.3 +
        labPct * 0.25 +
        projectPct * 0.25 +
        coursePct * 0.1 +
        skillPct * 0.1
    );

    const nextTask = allTasks.find((t) => !state.tasks[t.id]) ?? null;
    const nextLab = SECURITY_LABS.find((l) => !state.labs[l.id]) ?? null;
    const weeksToReady = Math.max(1, Math.ceil(remainingHours / Math.max(4, state.weeklyHours)));

    return {
      totalTasks: allTasks.length,
      doneTasks: doneTasks.length,
      totalHours,
      doneHours,
      remainingHours,
      taskPct,
      totalLabs: SECURITY_LABS.length,
      doneLabs,
      labPct,
      totalCourses: COURSES.length,
      doneCourses,
      coursePct,
      totalProject: PROJECT_MILESTONES.length,
      doneProject,
      projectPct,
      skillPct,
      overallReadiness,
      nextTask,
      nextLab,
      weeksToReady
    };
  }, [state]);

  return {
    state,
    metrics,
    toggleTask,
    markLabComplete,
    setCourseStatus,
    toggleProjectMilestone,
    setSkillRating,
    setInterviewNote,
    addApplication,
    updateApplicationStatus,
    deleteApplication,
    setWeeklyHours,
    toggleTheme,
    importState,
    resetAll
  };
}
