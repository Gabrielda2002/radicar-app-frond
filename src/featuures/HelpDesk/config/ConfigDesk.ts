export const DESK_CONFIG = {
  tableEndpoint: "/tickets-table",
  userEndpoint: "/tickets/user",
  createEndpoint: "/tickets",
  closeEndpoint: "/comment-status",
  commentsEndpoint: "/comment/tickets/{id}",
  categoryRoute: "categories",
  categoryRequiresType: true,
  attachmentBucket: "attachments-tickets" as const,
  attachmentsOptions: [
    { value: "document", label: "Documento" },
    { value: "screenshot", label: "Imagen" },
    { value: "Video", label: "Video" },
    { value: "log", label: "Logs" },
    { value: "pdf", label: "PDF" },
    { value: "other", label: "Otro" },
  ],
} as const;

export function getCommentsEndpoint(ticketId: number): string {
  return DESK_CONFIG.commentsEndpoint.replace("{id}", String(ticketId));
}