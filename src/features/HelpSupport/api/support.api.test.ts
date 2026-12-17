import { addFiles, toTicketData, toTicketSummary } from "./support.api";
import type { TicketDto } from "../types/support.types";

const ticket: TicketDto = {
  _id: "t1",
  ticketNumber: "TCK-1",
  user: { _id: "u1", name: "Alex Demo", email: "alex@example.test", role: "LANDLORD" },
  topic: "REPORT_EXPORT",
  subject: "Export",
  description: "Project: Oak Plaza\n\nThe map is cut off.",
  priority: "HIGH",
  status: "OPEN",
  attachmentUrl: "https://x/file.png",
  replies: [
    { sender: { _id: "a1", name: "Sam" }, senderRole: "ADMIN", message: "Looking.", createdAt: "2026-12-16T10:00:00Z" },
  ],
  createdAt: "2026-12-16T09:00:00Z",
  updatedAt: "2026-12-16T10:00:00Z",
};

it("reads the project and single attachment of older tickets", () => {
  expect(toTicketSummary(ticket)).toMatchObject({ project: "Oak Plaza", status: "In Review", topic: "Report / Export" });
  const detail = toTicketData(ticket);
  expect(detail.assignedAgent).toBe("Sam");
  expect(detail.messages[0]).toMatchObject({ content: "The map is cut off.", attachments: [{ url: "https://x/file.png" }] });
  expect(detail.messages[1]).toMatchObject({ author: "Support Team (Sam)", isSupport: true });
});

it("keeps at most five files of an accepted type and size", () => {
  const file = (name: string, type: string, size = 10) => ({ name, type, size }) as File;
  expect(addFiles([], [file("a.exe", "application/x-msdownload"), file("b.png", "image/png")])).toMatchObject({
    files: [{ name: "b.png" }],
    problem: "a.exe: attach a JPG, PNG or PDF file.",
  });
  expect(addFiles([], [file("big.pdf", "application/pdf", 11 * 1024 * 1024)]).files).toHaveLength(0);
  expect(addFiles([], Array.from({ length: 6 }, (_, i) => file(`${i}.png`, "image/png"))).files).toHaveLength(5);
});
