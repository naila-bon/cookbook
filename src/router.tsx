import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { Home } from "./pages/Home";
import { RecipeDetail } from "./pages/RecipeDetail";
import { RecipeForm } from "./pages/RecipeForm";
import { getAllRecipes, getRecipe } from "./lib/db";


const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  loader: async () => {
    return getAllRecipes();
  },
  component: Home,
});


export const recipeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/recipe/$id/$slug",
    loader: async ({ params }) => {
    return getRecipe(params.id);
  },
  component: RecipeDetail,
});

const addRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/add",
  component: RecipeForm,
});

const editRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/edit/$id",
  component: RecipeForm,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  recipeRoute,
  addRoute,
  editRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}