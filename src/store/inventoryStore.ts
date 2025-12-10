import { create } from 'zustand';
import { Project, Component, InventoryMovement } from '@/types/inventory';
import { mockProjects } from '@/data/mockData';

interface InventoryState {
  projects: Project[];
  selectedProjectId: string | null;
  selectedVersionId: string | null;
  movements: InventoryMovement[];

  setSelectedProject: (projectId: string) => void;
  setSelectedVersion: (versionId: string) => void;
  addComponent: (component: Omit<Component, 'id'>) => void;
  updateComponentQuantity: (componentId: string, newQuantity: number, type: 'add' | 'deduct', notes?: string) => void;
  deleteComponent: (componentId: string) => void;
  addProject: (project: Omit<Project, 'id'>) => void;
  deleteProject: (projectId: string) => void;
  deleteVersion: (projectId: string, versionId: string) => void;
  getSelectedProject: () => Project | undefined;
  getSelectedVersion: () => { id: string; name: string; components: Component[]; sheetName?: string } | undefined;
  getAllComponents: () => { component: Component; projectName: string; versionName: string; projectId: string; versionId: string }[];
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  projects: mockProjects,
  selectedProjectId: mockProjects[0]?.id || null,
  selectedVersionId: mockProjects[0]?.versions[0]?.id || null,
  movements: [],

  setSelectedProject: (projectId) => {
    const project = get().projects.find(p => p.id === projectId);
    set({
      selectedProjectId: projectId,
      selectedVersionId: project?.versions[0]?.id || null
    });
  },

  setSelectedVersion: (versionId) => {
    set({ selectedVersionId: versionId });
  },

  addComponent: (componentData) => {
    const { selectedProjectId, selectedVersionId, projects } = get();
    if (!selectedProjectId || !selectedVersionId) return;

    const newComponent: Component = {
      ...componentData,
      id: `c-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    set({
      projects: projects.map(project => {
        if (project.id !== selectedProjectId) return project;
        return {
          ...project,
          versions: project.versions.map(version => {
            if (version.id !== selectedVersionId) return version;
            return {
              ...version,
              components: [...version.components, newComponent],
            };
          }),
        };
      }),
    });
  },

  updateComponentQuantity: (componentId, newQuantity, type, notes) => {
    const { selectedProjectId, selectedVersionId, projects, movements } = get();
    if (!selectedProjectId || !selectedVersionId) return;

    const currentVersion = get().getSelectedVersion();
    const currentComponent = currentVersion?.components.find(c => c.id === componentId);
    if (!currentComponent) return;

    const quantityChange = type === 'add'
      ? newQuantity
      : -newQuantity;

    const finalQuantity = currentComponent.labStock + quantityChange;
    if (finalQuantity < 0) return;

    const movement: InventoryMovement = {
      id: `mov-${Date.now()}`,
      componentId,
      projectId: selectedProjectId,
      versionId: selectedVersionId,
      type,
      quantity: newQuantity,
      timestamp: new Date(),
      notes,
    };

    set({
      projects: projects.map(project => {
        if (project.id !== selectedProjectId) return project;
        return {
          ...project,
          versions: project.versions.map(version => {
            if (version.id !== selectedVersionId) return version;
            return {
              ...version,
              components: version.components.map(comp => {
                if (comp.id !== componentId) return comp;
                return { ...comp, labStock: finalQuantity };
              }),
            };
          }),
        };
      }),
      movements: [...movements, movement],
    });
  },

  deleteComponent: (componentId) => {
    const { selectedProjectId, selectedVersionId, projects } = get();
    if (!selectedProjectId || !selectedVersionId) return;

    set({
      projects: projects.map(project => {
        if (project.id !== selectedProjectId) return project;
        return {
          ...project,
          versions: project.versions.map(version => {
            if (version.id !== selectedVersionId) return version;
            return {
              ...version,
              components: version.components.filter(comp => comp.id !== componentId),
            };
          }),
        };
      }),
    });
  },

  addProject: (projectData) => {
    const newProject: Project = {
      ...projectData,
      id: `proj-${Date.now()}`,
    };
    set(state => ({
      projects: [...state.projects, newProject],
    }));
  },

  deleteProject: (projectId) => {
    const { projects, selectedProjectId } = get();
    const newProjects = projects.filter(p => p.id !== projectId);

    set({
      projects: newProjects,
      selectedProjectId: projectId === selectedProjectId
        ? (newProjects[0]?.id || null)
        : selectedProjectId,
      selectedVersionId: projectId === selectedProjectId
        ? (newProjects[0]?.versions[0]?.id || null)
        : get().selectedVersionId,
    });
  },

  deleteVersion: (projectId, versionId) => {
    const { projects, selectedVersionId } = get();

    set({
      projects: projects.map(project => {
        if (project.id !== projectId) return project;
        return {
          ...project,
          versions: project.versions.filter(v => v.id !== versionId),
        };
      }),
      selectedVersionId: versionId === selectedVersionId
        ? (projects.find(p => p.id === projectId)?.versions.filter(v => v.id !== versionId)[0]?.id || null)
        : selectedVersionId,
    });
  },

  getSelectedProject: () => {
    const { projects, selectedProjectId } = get();
    return projects.find(p => p.id === selectedProjectId);
  },

  getSelectedVersion: () => {
    const project = get().getSelectedProject();
    const { selectedVersionId } = get();
    return project?.versions.find(v => v.id === selectedVersionId);
  },

  getAllComponents: () => {
    const { projects } = get();
    const allComponents: { component: Component; projectName: string; versionName: string; projectId: string; versionId: string }[] = [];

    projects.forEach(project => {
      project.versions.forEach(version => {
        version.components.forEach(component => {
          allComponents.push({
            component,
            projectName: project.name,
            versionName: version.name,
            projectId: project.id,
            versionId: version.id,
          });
        });
      });
    });

    return allComponents;
  },
}));
