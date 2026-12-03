import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import Particles from "@/components/Particles";
import { Base44Scripts } from "base44:document";
import { LOGO_URL } from "@/lib/brand";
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
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/jpeg", href: LOGO_URL },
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

// Runs before hydration so the first paint already carries the right color scheme.
const THEME_SCRIPT = `(function(){try{var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){var s=m[i].getAttribute('media')==='(prefers-color-scheme: dark)';m[i].setAttribute('content',d?'#0B0B0C':(s?'#0D0D0D':'#F2F3F9'));}}catch(e){}})();`;

// Keeps the `dark` class and the theme-color meta in step with the system setting.
function ThemeColorSync() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = (isDark) => {
      const root = document.documentElement;
      root.classList.toggle("dark", isDark);
      root.style.colorScheme = isDark ? "dark" : "light";
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        const darkSlot = meta.getAttribute("media") === "(prefers-color-scheme: dark)";
        meta.setAttribute("content", isDark ? "#0B0B0C" : darkSlot ? "#0D0D0D" : "#F2F3F9");
      });
    };
    apply(media.matches);
    const onChange = (event) => apply(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return null;
}

function RootComponent() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ThemeColorSync />
      <AuthProvider>
        <PlayerProvider>
          <Particles />
          <div className="relative z-10">
            <Outlet />
          </div>
          <Toaster position="top-center" />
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
        {/* Both schemes are declared for the browser chrome; the script below keeps them in step. */}
        <meta name="theme-color" content="#F2F3F9" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0D0D0D" media="(prefers-color-scheme: dark)" />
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