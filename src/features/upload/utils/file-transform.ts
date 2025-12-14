import { formatDuration } from "@/lib/formatters";
import type { SelectedFile, MetadataValues, ImportCallsModalFile } from "../types";
import type { Agent, Project } from "@/types";

/**
 * Transform selected files to ImportCallsModal format
 */
export function transformFilesForImportModal(
  files: SelectedFile[],
  metadata: MetadataValues,
  agentsList: Agent[],
  projectsList: Project[]
): ImportCallsModalFile[] {
  return files.map((selectedFile) => {
    const agent = agentsList.find((a) => a.id === metadata.agentId);
    const agentName = agent
      ? `${agent.firstname} ${agent.lastname}`
      : metadata.agentId || "Unknown";

    const project = projectsList.find((p) => p.id === metadata.projectId);
    const projectName = project?.name || metadata.projectId || "Unknown";

    const durationStr =
      selectedFile.duration !== null && selectedFile.duration !== undefined
        ? formatDuration(selectedFile.duration)
        : "-";

    const now = new Date();
    const callDate = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(
      now.getHours()
    ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const status: "Ready" | "Queued" =
      selectedFile.status === "done" ? "Ready" : "Queued";

    return {
      id: selectedFile.id,
      callDate,
      duration: durationStr,
      agent: agentName,
      project: projectName,
      status,
      fileId: selectedFile.callId,
    };
  });
}

