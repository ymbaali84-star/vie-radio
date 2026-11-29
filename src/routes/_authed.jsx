import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import StudioShell from "@/components/studio/StudioShell";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  component: AuthedLayout,
});

function AuthedLayout() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <StudioShell>
      <motion.div
        key={pathname}
        initial={reduceMotion ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <Outlet />
      </motion.div>
    </StudioShell>
  );
}