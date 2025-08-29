
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { generateRecipe } from './services/geminiService';
import type { Recipe } from './types';
import IngredientInput from './components/IngredientInput';
import RecipeDisplay from './components/RecipeDisplay';
import { ChefHatIcon } from './components/icons/ChefHatIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { SearchIcon } from './components/icons/SearchIcon';

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<string[]>(['Tomatoes', 'Onion', 'Garlic']);
  const [dietaryNeeds, setDietaryNeeds] = useState<string>('');
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [view, setView] = useState<'main' | 'saved'>('main');
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'recipeName' | 'ingredients'>('recipeName');


  useEffect(() => {
    try {
      const storedRecipes = localStorage.getItem('savedRecipes');
      if (storedRecipes) {
        setSavedRecipes(JSON.parse(storedRecipes));
      }
    } catch (e) {
      console.error("Failed to parse saved recipes from localStorage", e);
      setSavedRecipes([]);
    }
  }, []);

  const handleSaveRecipe = (recipeToSave: Recipe) => {
    if (!savedRecipes.some(r => r.recipeName === recipeToSave.recipeName)) {
      const updatedRecipes = [...savedRecipes, recipeToSave];
      setSavedRecipes(updatedRecipes);
      localStorage.setItem('savedRecipes', JSON.stringify(updatedRecipes));
    }
  };
  
  const handleDeleteRecipe = (recipeName: string) => {
    const updatedRecipes = savedRecipes.filter(r => r.recipeName !== recipeName);
    setSavedRecipes(updatedRecipes);
    localStorage.setItem('savedRecipes', JSON.stringify(updatedRecipes));
  };

  const handleGenerateRecipe = useCallback(async () => {
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const generatedRecipe = await generateRecipe(ingredients, dietaryNeeds);
      setRecipe(generatedRecipe);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [ingredients, dietaryNeeds]);
  
  const isRecipeSaved = (recipeToCheck: Recipe | null): boolean => {
    if (!recipeToCheck) return false;
    return savedRecipes.some(r => r.recipeName === recipeToCheck.recipeName);
  };

  const filteredRecipes = useMemo(() => {
    if (!searchQuery) {
        return savedRecipes;
    }
    const lowercasedQuery = searchQuery.toLowerCase();
    return savedRecipes.filter(recipe => {
        if (filterType === 'recipeName') {
            return recipe.recipeName.toLowerCase().includes(lowercasedQuery);
        }
        if (filterType === 'ingredients') {
            return recipe.ingredients.some(ing => ing.name.toLowerCase().includes(lowercasedQuery));
        }
        return false;
    });
  }, [savedRecipes, searchQuery, filterType]);


  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10">
          <div className="flex justify-center items-center gap-4 mb-2">
            <ChefHatIcon className="w-12 h-12 text-green-600" />
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
              AI Recipe Generator
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Turn your pantry items into a delicious meal. Enter your ingredients and let our AI chef do the rest!
          </p>
          <nav className="mt-4">
            <button 
              onClick={() => setView('saved')}
              className="relative inline-flex items-center justify-center px-6 py-2 bg-white text-green-600 font-bold rounded-full shadow-md border border-gray-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform transform hover:scale-105 duration-300 ease-in-out"
            >
              My Recipes
              {savedRecipes.length > 0 && (
                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">{savedRecipes.length}</span>
              )}
            </button>
          </nav>
        </header>

        {view === 'main' ? (
          <main className="max-w-4xl mx-auto">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-gray-700">1. Your Ingredients</h2>
                  <IngredientInput ingredients={ingredients} setIngredients={setIngredients} />
                </div>
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-gray-700">2. Preferences (Optional)</h2>
                   <input
                      type="text"
                      value={dietaryNeeds}
                      onChange={(e) => setDietaryNeeds(e.target.value)}
                      placeholder="e.g., Vegan, Gluten-Free, Dinner"
                      className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition duration-200"
                    />
                </div>
              </div>
              
              <div className="mt-8 text-center">
                <button
                  onClick={handleGenerateRecipe}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center px-8 py-3 bg-green-600 text-white font-bold rounded-full shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-transform transform hover:scale-105 duration-300 ease-in-out"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Magic...
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5 mr-2" />
                      Generate Recipe
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-10">
              <RecipeDisplay 
                recipe={recipe} 
                isLoading={isLoading} 
                error={error} 
                onSave={handleSaveRecipe}
                isSaved={isRecipeSaved(recipe)}
              />
            </div>
          </main>
        ) : (
          <main className="max-w-4xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-gray-900">My Saved Recipes</h2>
                <button 
                  onClick={() => setView('main')}
                  className="inline-flex items-center justify-center px-6 py-2 bg-gray-700 text-white font-bold rounded-full shadow-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-700 transition-transform transform hover:scale-105 duration-300 ease-in-out"
                >
                  &larr; Back to Generator
                </button>
              </div>

              {savedRecipes.length > 0 && (
                <div className="mb-8 p-6 bg-white rounded-2xl shadow-lg border border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                                <SearchIcon className="w-5 h-5 text-gray-400" />
                            </span>
                            <input
                                type="search"
                                placeholder={`Search by ${filterType === 'recipeName' ? 'name' : 'ingredient'}...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition duration-200"
                                aria-label="Search saved recipes"
                            />
                        </div>
                        <fieldset className="flex items-center gap-x-4 justify-center md:justify-start">
                            <legend className="sr-only">Filter by</legend>
                            <div>
                                <label htmlFor="filter-name" className={`cursor-pointer px-4 py-2 rounded-full border text-sm font-medium transition-colors ${filterType === 'recipeName' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-100'}`}>
                                    Recipe Name
                                </label>
                                <input type="radio" id="filter-name" name="filterType" value="recipeName" checked={filterType === 'recipeName'} onChange={() => setFilterType('recipeName')} className="sr-only" />
                            </div>
                            <div>
                                <label htmlFor="filter-ingredient" className={`cursor-pointer px-4 py-2 rounded-full border text-sm font-medium transition-colors ${filterType === 'ingredients' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-100'}`}>
                                    Ingredient
                                </label>
                                <input type="radio" id="filter-ingredient" name="filterType" value="ingredients" checked={filterType === 'ingredients'} onChange={() => setFilterType('ingredients')} className="sr-only" />
                            </div>
                        </fieldset>
                    </div>
                </div>
              )}

              {savedRecipes.length > 0 ? (
                filteredRecipes.length > 0 ? (
                  <div className="space-y-10">
                    {filteredRecipes.map(savedRecipe => (
                      <RecipeDisplay
                        key={savedRecipe.recipeName}
                        recipe={savedRecipe}
                        isLoading={false}
                        error={null}
                        onDelete={handleDeleteRecipe}
                      />
                    ))}
                  </div>
                ) : (
                    <div className="text-center py-10 px-6 bg-white rounded-2xl shadow-lg border border-gray-200">
                        <h3 className="text-xl font-semibold text-gray-700">No Recipes Found</h3>
                        <p className="text-gray-500">Try adjusting your search query or filter.</p>
                    </div>
                )
              ) : (
                <div className="text-center py-10 px-6 bg-white rounded-2xl shadow-lg border border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-700">No saved recipes yet!</h3>
                    <p className="text-gray-500">Go back to the generator to create and save some delicious meals.</p>
                </div>
              )}
          </main>
        )}
      </div>
    </div>
  );
};

export default App;
