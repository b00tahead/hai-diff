declare module 'jest-axe' {
  export interface AxeResults {
    violations: unknown[]
  }

  export function axe(element: Element): Promise<AxeResults>
  export function configureAxe(options?: unknown): (element: Element) => Promise<AxeResults>

  export const toHaveNoViolations: {
    toHaveNoViolations(results: AxeResults): { pass: boolean; message(): string }
  }
}
