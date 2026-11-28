import { EventRegistrationPage } from "@features/financial-management";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ nature?: string }>;
}) {
  const { nature } = await searchParams;
  return (
    <EventRegistrationPage
      nature={nature === "cost" || nature === "expense" ? nature : "income"}
    />
  );
}
