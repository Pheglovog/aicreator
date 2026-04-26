import { create } from 'zustand';
import { api } from '../api/client';
import { useEditorStore } from './editor-store';

interface Project {
  id: string;
  name: string;
  description: string;
  defaultLanguage: 'go' | 'typescript' | 'python';
  createdAt: string;
  updatedAt: string;
}

interface Constitution {
  id: string;
  projectId: string;
  goals: string;
  constraints: string;
  technicalRequirements: string;
  architectureDecisions: string;
  version: number;
  updatedAt: string;
}

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  constitution: Constitution | null;
  loading: boolean;
  loadProjects: () => Promise<void>;
  selectProject: (project: Project) => Promise<void>;
  createProject: (name: string, description?: string, language?: string) => Promise<Project>;
  updateConstitution: (data: Partial<Constitution>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  closeProject: () => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  currentProject: null,
  constitution: null,
  loading: false,

  loadProjects: async () => {
    set({ loading: true });
    const projects = await api.listProjects();
    set({ projects: projects || [], loading: false });
  },

  selectProject: async (project: Project) => {
    set({ currentProject: project });
    const constitution = await api.getConstitution(project.id);
    set({ constitution: constitution || null });
  },

  createProject: async (name, description, language) => {
    const project = await api.createProject({ name, description, defaultLanguage: language || 'go' });
    set((s) => ({ projects: [...s.projects, project] }));
    return project;
  },

  updateConstitution: async (data) => {
    const project = get().currentProject;
    if (!project) return;
    const constitution = await api.upsertConstitution(project.id, data);
    set({ constitution });
  },
  deleteProject: async (projectId: string) => {
    await api.deleteProject(projectId);
    set((s) => ({
      projects: s.projects.filter((p) => p.id !== projectId),
      currentProject: s.currentProject?.id === projectId ? null : s.currentProject,
      constitution: s.currentProject?.id === projectId ? null : s.constitution,
    }));
  },

  closeProject: () => {
    set({ currentProject: null, constitution: null });
    useEditorStore.getState().resetState();
  },
}));
