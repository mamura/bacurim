import { EventDetailPage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  return <EventDetailPage id={eventId} />;
}
