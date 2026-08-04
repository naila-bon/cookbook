import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { Home } from "./pages/Home";
import { RecipeDetail } from "./pages/RecipeDetail";
import { AddRecipe } from "./pages/AddRecipe";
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
  component: AddRecipe,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  recipeRoute,
  addRoute,
]);

export const router = createRouter({
  routeTree,
  basepath: "/cookbook",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}