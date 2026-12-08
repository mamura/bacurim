import { TransferDetailPage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ transferId: string }>;
}) {
  const p = await params;
  return <TransferDetailPage id={p.transferId} />;
}
