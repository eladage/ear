import { Outlet } from "react-router-dom";

/** Page frame, as eat's and ride's pages are: each page renders its own AppHeader so it can add bits to it */
export default function Layout() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl overflow-x-clip px-3 py-4 sm:px-4 md:px-6 md:py-6">
      <Outlet />
    </main>
  );
}
