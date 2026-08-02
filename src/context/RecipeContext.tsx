import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import type { Recipe } from '../types/recipe'
import { getAllRecipes } from '../lib/db'

interface RecipesContextType {
  recipes: Recipe[]
  filteredRecipes: Recipe[]
  isLoading: boolean
  refresh: () => Promise<void>
  searchQuery: string
  setSearchQuery: (q: string) => void
}

const RecipesContext = createContext<RecipesContextType | null>(null)

export const RecipesProvider = ({ children }: { children: React.ReactNode }) => {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const refresh = useCallback(async () => {
    setIsLoading(true)
    const all = await getAllRecipes()
    setRecipes(all)
    setIsLoading(false)
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const filteredRecipes = useMemo(() => {
    return recipes.filter(r => {
      const matchQuery = r.title.toLowerCase().includes(searchQuery.toLowerCase())
      return matchQuery
    })
  }, [recipes, searchQuery])

  return (
    <RecipesContext.Provider value={{
      recipes, filteredRecipes, isLoading, refresh,
      searchQuery, setSearchQuery,
    }}>
      {children}
    </RecipesContext.Provider>
  )
}

export const useRecipes = () => {
  const ctx = useContext(RecipesContext)
  if (!ctx) throw new Error('useRecipes must be used inside RecipesProvider')
  return ctx
}