import { render, RenderOptions } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { ReactElement } from "react";
import { useProfileStore } from "@/store/profileStore";
import { useCallStore } from "@/store/useCallStore";

/**
 * Custom render function that wraps components with required providers
 * Use this for integration tests that need routing and state management
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    initialRoute = "/",
    initialProfile = null,
    initialCallState = {},
    ...renderOptions
  }: {
    initialRoute?: string;
    initialProfile?:
      | ReturnType<typeof useProfileStore.getState>["selectedProfile"]
      | null;
    initialCallState?: Partial<ReturnType<typeof useCallStore.getState>>;
  } & Omit<RenderOptions, "wrapper"> = {}
) {
  // Set initial profile if provided
  if (initialProfile) {
    useProfileStore.getState().setSelectedProfile(initialProfile);
  }

  // Set initial call store state if provided
  if (Object.keys(initialCallState).length > 0) {
    useCallStore.setState(initialCallState);
  }

  // Mock window.location for routing
  window.history.pushState({}, "Test page", initialRoute);

  function Wrapper({ children }: { children: React.ReactNode }) {
    return <BrowserRouter>{children}</BrowserRouter>;
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

/**
 * Wait for async operations to complete
 * Useful for waiting for state updates after user interactions
 */
export async function waitForAsync() {
  await new Promise((resolve) => setTimeout(resolve, 0));
}
