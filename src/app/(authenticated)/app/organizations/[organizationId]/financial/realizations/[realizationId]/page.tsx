import { RealizationDetailPage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ realizationId: string }>;
}) {
  const p = await params;
  return <RealizationDetailPage id={p.realizationId} />;
}
