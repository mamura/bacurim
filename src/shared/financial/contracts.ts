export type EconomicNature = "income" | "cost" | "expense";
export type AccountType = "bank" | "digital" | "cash" | "other";
export type ResourceStatus = "active" | "inactive";
export type CommitmentNature = "receivable" | "payable";
export interface FinancialIdentity {
  public_id: string;
  version: number;
  created_at: string;
  updated_at: string;
}
export interface FinancialAccount extends FinancialIdentity {
  name: string;
  type: AccountType;
  status: ResourceStatus;
}
export interface FinancialCategory extends FinancialIdentity {
  name: string;
  nature: EconomicNature;
  status: ResourceStatus;
  parent_public_id: string | null;
  is_default: boolean;
}
export interface FinancialCommitment extends FinancialIdentity {
  event_public_id: string;
  nature: CommitmentNature;
  expected_amount: string;
  valid_amount: string;
  realized_amount: string;
  pending_amount: string;
  currency: "BRL";
  due_date: string;
  status: "pending" | "partially_realized" | "realized" | "cancelled";
  temporal_status: "overdue" | "upcoming" | null;
  reference_date: string;
}
export interface EconomicEvent extends FinancialIdentity {
  description: string;
  nature: EconomicNature;
  amount: string;
  currency: "BRL";
  competence_date: string;
  category: Pick<FinancialCategory, "public_id" | "name" | "nature" | "status">;
  commitments: FinancialCommitment[];
  origin: "manual" | "import" | "recurrence";
  created_by: string;
  editable: boolean;
  status: "active" | "cancelled";
}
export interface AccountInput {
  name: string;
  type: AccountType;
}
export interface CategoryInput {
  name: string;
  nature: EconomicNature;
  parent_public_id: string | null;
}
export interface EventInput {
  description: string;
  nature: EconomicNature;
  amount: string;
  currency: "BRL";
  competence_date: string;
  category_public_id: string;
  commitment: { due_date: string; expected_amount?: string };
}
export type EventUpdate = Partial<Omit<EventInput, "nature" | "currency">> & {
  version: number;
};
export type AccountUpdate = Partial<AccountInput> & {
  version: number;
  status?: ResourceStatus;
};
export type CategoryUpdate = Partial<CategoryInput> & {
  version: number;
  status?: ResourceStatus;
};
export interface FinancialQuery {
  "filter[account_public_id]"?: string;
  "filter[effective_from]"?: string;
  "filter[effective_to]"?: string;
  page?: number;
  per_page?: number;
  sort?: string;
  "filter[status]"?: ResourceStatus | "all";
  "filter[type]"?: AccountType;
  "filter[nature]"?: EconomicNature | CommitmentNature;
  "filter[competence_from]"?: string;
  "filter[competence_to]"?: string;
  "filter[due_from]"?: string;
  "filter[due_to]"?: string;
  "filter[category_public_id]"?: string;
  "filter[event_public_id]"?: string;
}
