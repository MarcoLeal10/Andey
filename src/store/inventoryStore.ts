import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Project, Component, InventoryMovement, Version } from '@/types/inventory';
import { mockProjects } from '@/data/mockData';

interface InventoryState {
  projects: Project[];
  selectedProjectId: string | null;
  selectedVersionId: string | null;
  movements: InventoryMovement[];

  // Project management
  setSelectedProject: (projectId: string) => void;
  setSelectedVersion: (versionId: string) => void;
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (projectId: string, updates: Partial<Omit<Project, 'id'>>) => void;
  deleteProject: (projectId: string) => void;
  
  // Version management
  addVersion: (projectId: string, version: Omit<Version, 'id'>) => void;
  updateVersion: (projectId: string, versionId: string, updates: Partial<Omit<Version, 'id'>>) => void;
  deleteVersion: (projectId: string, versionId: string) => void;
  
  // Component management
  addComponent: (component: Omit<Component, 'id'>) => void;
  updateComponentQuantity: (componentId: string, newQuantity: number, type: 'add' | 'deduct', notes?: string) => void;
  deleteComponent: (componentId: string) => void;
  
  // Getters
  getSelectedProject: () => Project | undefined;
  getSelectedVersion: () => Version | undefined;
  getAllComponents: () => { component: Component; projectName: string; versionName: string; projectId: string; versionId: string }[];
  
  // Bulk operations
  setProjects: (projects: Project[]) => void;
  importProject: (project: Project) => void;
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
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

      addProject: (projectData) => {
        const newProject: Project = {
          ...projectData,
          id: `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        };
        set(state => ({
          projects: [...state.projects, newProject],
          selectedProjectId: newProject.id,
          selectedVersionId: newProject.versions[0]?.id || null,
        }));
      },

      updateProject: (projectId, updates) => {
        set(state => ({
          projects: state.projects.map(p =>
            p.id === projectId ? { ...p, ...updates } : p
          ),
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

      addVersion: (projectId, versionData) => {
        const newVersion: Version = {
          ...versionData,
          id: `ver-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        };
        set(state => ({
          projects: state.projects.map(p =>
            p.id === projectId
              ? { ...p, versions: [...p.versions, newVersion] }
              : p
          ),
        }));
      },

      updateVersion: (projectId, versionId, updates) => {
        set(state => ({
          projects: state.projects.map(p =>
            p.id === projectId
              ? {
                  ...p,
                  versions: p.versions.map(v =>
                    v.id === versionId ? { ...v, ...updates } : v
                  ),
                }
              : p
          ),
        }));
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

        const quantityChange = type === 'add' ? newQuantity : -newQuantity;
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

      setProjects: (projects) => {
        set({
          projects,
          selectedProjectId: projects[0]?.id || null,
          selectedVersionId: projects[0]?.versions[0]?.id || null,
        });
      },

      importProject: (project) => {
        const newProject: Project = {
          ...project,
          id: `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          versions: project.versions.map(v => ({
            ...v,
            id: `ver-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            components: v.components.map(c => ({
              ...c,
              id: `c-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            })),
          })),
        };
        set(state => ({
          projects: [...state.projects, newProject],
          selectedProjectId: newProject.id,
          selectedVersionId: newProject.versions[0]?.id || null,
        }));
      },
    }),
    {
      name: 'electroparts-inventory',
    }
  )
);
