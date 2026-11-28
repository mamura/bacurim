import { CommitmentDetailPage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ commitmentId: string }>;
}) {
  const { commitmentId } = await params;
  return <CommitmentDetailPage id={commitmentId} />;
}
