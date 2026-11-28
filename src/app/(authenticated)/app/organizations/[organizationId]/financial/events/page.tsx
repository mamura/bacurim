import { EventsPage } from "@features/financial-management";
import { Suspense } from "react";
export default function Page() {
  return (
    <Suspense fallback={<p>Carregando eventos...</p>}>
      <EventsPage />
    </Suspense>
  );
}
