import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import Particles from "@/components/Particles";
import { Base44Scripts } from "base44:document";
import { LOGO_URL, SPLASH_LOGO_URL } from "@/lib/brand";
import LaunchSplash from "@/components/LaunchSplash";
import PwaInstallManager from "@/components/pwa/PwaInstallManager";
import appCss from "@/index.css?url";

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "MY VIE RADIO — 97.1 FM, la radio qui donne la vie" },
      {
        name: "description",
        content:
          "Écoutez VIE RADIO 97.1 FM en direct 24h/24 depuis la Côte d'Ivoire et le monde entier. Envoyez vos dédicaces et soutenez la radio.",
      },
      { name: "mobile-web-app-capable", content: "yes" },
      // Métadonnées iOS : ouverture en plein écran depuis l'écran d'accueil.
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "MY VIE RADIO" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black" },
      { name: "format-detection", content: "telephone=no" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/jpeg", href: LOGO_URL },
      // Manifeste servi par Base44 (nom, icônes 192/512, mode standalone) : sans ce lien,
      // le navigateur ne le lit jamais et l'application n'est pas installable.
      { rel: "manifest", href: "/manifest.json" },
      { rel: "preload", as: "image", href: SPLASH_LOGO_URL },
      { rel: "apple-touch-icon", href: LOGO_URL },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..700&family=Inter:wght@300;400;500;600;700&family=Poppins:wght@600;700&display=swap",
      },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

// Runs before hydration so the first paint is already in night mode unless the
// listener chose the day theme earlier.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t!=='light';var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){m[i].setAttribute('content',d?'#0B0B0C':'#F2F3F9');}}catch(e){}})();`;

// Keeps the browser chrome (color-scheme + theme-color) in step with the chosen theme.
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    const isDark = resolvedTheme !== "light";
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute("content", isDark ? "#0B0B0C" : "#F2F3F9");
    });
  }, [resolvedTheme]);
  return null;
}

function RootComponent() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <ThemeColorSync />
      <LaunchSplash />
      <AuthProvider>
        <PlayerProvider>
          <Particles />
          <div className="relative z-10">
            <Outlet />
          </div>
          <Toaster position="top-center" />
          <PwaInstallManager />
        </PlayerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Night mode is the default; the script and ThemeColorSync keep this in step. */}
        <meta name="theme-color" content="#0B0B0C" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}