import AppShellClient from "./AppShellClient";

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return <AppShellClient>{children}</AppShellClient>;
}
