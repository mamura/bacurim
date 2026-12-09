import { ImportBatchPage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  return <ImportBatchPage id={(await params).batchId} />;
}
