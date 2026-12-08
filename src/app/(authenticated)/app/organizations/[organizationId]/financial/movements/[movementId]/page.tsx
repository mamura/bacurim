import { MovementDetailPage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ movementId: string }>;
}) {
  const p = await params;
  return <MovementDetailPage id={p.movementId} />;
}
