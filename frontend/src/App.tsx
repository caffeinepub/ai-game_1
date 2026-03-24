import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import GamePage from './pages/GamePage';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

const rootRoute = createRootRoute({
  component: () => <GamePage />
});

const router = createRouter({
  routeTree: rootRoute
});

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
