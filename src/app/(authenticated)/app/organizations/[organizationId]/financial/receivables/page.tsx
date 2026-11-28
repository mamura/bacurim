import { CommitmentsPage } from "@features/financial-management";
import { Suspense } from "react";
export default function Page() {
  return (
    <Suspense fallback={<p>Carregando compromissos...</p>}>
      <CommitmentsPage nature="receivable" />
    </Suspense>
  );
}
