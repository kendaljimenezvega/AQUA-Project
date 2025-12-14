import { useState, useEffect, useRef } from "react";
import { getAgents } from "@/api/agents";
import { getCompanies } from "@/api/companies";
import { getProjects } from "@/api/projects";
import type { Agent, Company, Project } from "@/types";
import type { MetadataValues } from "../types";

export function useUploadMetadata(open: boolean) {
  const [applyMetadataToAll, setApplyMetadataToAll] = useState(true);
  const [globalMetadata, setGlobalMetadata] = useState<MetadataValues>({
    agentId: null,
    companyId: null,
    projectId: null,
  });
  const [fileMetadata, setFileMetadata] = useState<
    Record<string, MetadataValues>
  >({});
  const [agents, setAgents] = useState<Agent[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingMetadata, setLoadingMetadata] = useState(false);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const isModalOpenRef = useRef<boolean>(open);

  // Load metadata options
  useEffect(() => {
    if (open) {
      const loadMetadata = async () => {
        setLoadingMetadata(true);
        try {
          const [agentsData, companiesData, projectsData] = await Promise.all([
            getAgents().catch(() => []),
            getCompanies().catch(() => []),
            getProjects().catch(() => []),
          ]);
          if (!isModalOpenRef.current) {
            return;
          }
          setAgents(Array.isArray(agentsData) ? agentsData : []);
          setCompanies(Array.isArray(companiesData) ? companiesData : []);
          setProjects(Array.isArray(projectsData) ? projectsData : []);
        } catch (error) {
          console.error("Failed to load metadata:", error);
        } finally {
          if (isModalOpenRef.current) {
            setLoadingMetadata(false);
          }
        }
      };
      loadMetadata();
    } else {
      setLoadingMetadata(false);
    }
  }, [open]);

  // Track modal open state
  useEffect(() => {
    isModalOpenRef.current = open;
    if (!open) {
      setApplyMetadataToAll(true);
      setGlobalMetadata({ agentId: null, companyId: null, projectId: null });
      setFileMetadata({});
      setEditingFileId(null);
    }
  }, [open]);

  const handleSaveFileMetadata = (fileId: string, metadata: MetadataValues) => {
    setFileMetadata((prev) => ({
      ...prev,
      [fileId]: metadata,
    }));
  };

  const getFileMetadata = (fileId: string): MetadataValues => {
    if (applyMetadataToAll) {
      return globalMetadata;
    }
    return fileMetadata[fileId] || globalMetadata;
  };

  return {
    applyMetadataToAll,
    setApplyMetadataToAll,
    globalMetadata,
    setGlobalMetadata,
    fileMetadata,
    setFileMetadata,
    agents,
    companies,
    projects,
    loadingMetadata,
    editingFileId,
    setEditingFileId,
    handleSaveFileMetadata,
    getFileMetadata,
  };
}

