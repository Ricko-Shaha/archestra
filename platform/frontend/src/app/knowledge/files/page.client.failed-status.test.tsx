import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

beforeAll(() => {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

vi.mock("@/app/knowledge/_parts/knowledge-page-layout", () => ({
  KnowledgePageLayout: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock("@/lib/knowledge/knowledge-files.query", () => ({
  formatFileSize: (bytes: number) => `${bytes} B`,
  useDeleteKnowledgeFile: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useKnowledgeFilesPaginated: () => ({
    data: {
      data: [
        {
          id: "file-1",
          connectorId: null,
          originalName: "broken.pdf",
          mimeType: "application/pdf",
          fileSize: 99,
          contentHash: "hash",
          createdAt: new Date("2026-01-02T00:00:00Z").toISOString(),
          processingStatus: "failed",
          processingError: "Text extraction failed",
          embeddingStatus: "pending",
          visibility: "personal",
          teamIds: [],
          assignedAgents: [],
        },
      ],
      pagination: {
        currentPage: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    },
    isPending: false,
    isFetching: false,
  }),
  useKnowledgeFileUploadConfig: () => ({
    data: { maxFileSizeBytes: 10485760 },
  }),
  useUpdateKnowledgeFile: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUploadKnowledgeFiles: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("@/lib/agent.query", () => ({
  useProfiles: () => ({ data: [] }),
}));

vi.mock("@/lib/teams/team.query", () => ({
  useTeams: () => ({ data: [] }),
}));

vi.mock("@/lib/auth/auth.query", () => ({
  useHasPermissions: () => ({ data: true }),
  useMissingPermissions: () => [],
}));

import KnowledgeFilesPage from "./page.client";

describe("KnowledgeFilesPage failed file status", () => {
  it("surfaces the processing error reason on the failed status badge", () => {
    render(<KnowledgeFilesPage />);

    // The failed file shows a "Failed" badge instead of a generic status.
    const failedBadge = screen.getByText("Failed");
    expect(failedBadge).toBeInTheDocument();

    // The actual failure reason is exposed (on hover / to assistive tech)
    // instead of leaving the user guessing why the upload failed.
    expect(failedBadge).toHaveAttribute("title", "Text extraction failed");
  });
});
