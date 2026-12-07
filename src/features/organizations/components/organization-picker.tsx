"use client";

import type { AuthorizedOrganization } from "@shared/organizations/contracts";
import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { ArrowRight, Building2 } from "lucide-react";

interface OrganizationPickerProps {
  organizations: readonly AuthorizedOrganization[];
  onSelect: (id: string) => void;
}

export function OrganizationPicker({
  organizations,
  onSelect,
}: OrganizationPickerProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2" aria-label="Empresas autorizadas">
      {organizations.map((organization) => (
        <li key={organization.public_id} className="min-w-0">
          <Card className="h-full">
            <CardContent className="flex h-full flex-col gap-4 p-6">
              <div
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary"
              >
                <Building2 size={24} />
              </div>

              <h2 className="heading-sm break-words">{organization.name}</h2>

              <Button
                type="button"
                variant="outline"
                fullWidth
                endIcon={<ArrowRight size={16} />}
                className="mt-auto"
                aria-label={"Acessar " + organization.name}
                onClick={() => onSelect(organization.public_id)}
              >
                Acessar empresa
              </Button>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
