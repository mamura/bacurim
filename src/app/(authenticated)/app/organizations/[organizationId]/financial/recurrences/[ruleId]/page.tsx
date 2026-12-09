import { RecurrencePage } from "@features/financial-management";
export default async function Page({
  params,
}: {
  params: Promise<{ ruleId: string }>;
}) {
  return <RecurrencePage id={(await params).ruleId} />;
}
