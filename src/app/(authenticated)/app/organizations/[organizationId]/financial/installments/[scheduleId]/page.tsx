import { InstallmentPage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ scheduleId: string }>;
}) {
  return <InstallmentPage id={(await params).scheduleId} />;
}
