import { ToastProvider } from "@/components";
import { DesignSystemShowcase } from "@/pages/DesignSystemShowcase";

export function App() {
  return (
    <ToastProvider>
      <DesignSystemShowcase />
    </ToastProvider>
  );
}

export default App;
