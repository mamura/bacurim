export type QueryState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; error: unknown };
export class FinancialQueryStore<T> {
  private state: QueryState<T> = { status: "loading" };
  private listeners = new Set<() => void>();
  private generation = 0;
  private controller: AbortController | undefined;
  constructor(private load: (signal: AbortSignal) => Promise<T>) {}
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private publish(state: QueryState<T>) {
    this.state = state;
    this.listeners.forEach((l) => l());
  }
  refresh = async () => {
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const generation = ++this.generation;
    this.publish({ status: "loading" });
    try {
      const data = await this.load(controller.signal);
      if (!controller.signal.aborted && generation === this.generation)
        this.publish({ status: "ready", data });
    } catch (error) {
      if (!controller.signal.aborted && generation === this.generation)
        this.publish({ status: "error", error });
    }
  };
  close = () => {
    this.generation++;
    this.controller?.abort();
    this.publish({ status: "loading" });
  };
}
