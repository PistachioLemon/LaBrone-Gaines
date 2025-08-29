
import React, { useState } from 'react';
import type { Recipe } from '../types';
import { BookmarkIcon } from './icons/BookmarkIcon';
import { TrashIcon } from './icons/TrashIcon';
import { ShareIcon } from './icons/ShareIcon';

interface RecipeDisplayProps {
  recipe: Recipe | null;
  isLoading: boolean;
  error: string | null;
  onSave?: (recipe: Recipe) => void;
  isSaved?: boolean;
  onDelete?: (recipeName: string) => void;
}

const RecipeDisplay: React.FC<RecipeDisplayProps> = ({ recipe, isLoading, error, onSave, isSaved, onDelete }) => {
  const [copied, setCopied] = useState(false);
  
  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-6"></div>
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
        <p className="font-bold">Oops!</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="text-center py-10 px-6 bg-white rounded-2xl shadow-lg border border-gray-200">
        <img src="https://picsum.photos/seed/recipes/400/200" alt="Food placeholder" className="mx-auto rounded-lg mb-4" />
        <h3 className="text-xl font-semibold text-gray-700">Your delicious recipe awaits!</h3>
        <p className="text-gray-500">Enter some ingredients and generate a recipe to see it here.</p>
      </div>
    );
  }

  const handleShare = async () => {
    if (!recipe) return;

    const shareText = `Check out this recipe for ${recipe.recipeName}!\n\n${recipe.description}\n\nIngredients:\n${recipe.ingredients.map(i => `- ${i.quantity} ${i.name}`).join('\n')}\n\nInstructions:\n${recipe.instructions.map((step, i) => `${i + 1}. ${step}`).join('\n')}`;

    if (navigator.share) {
        try {
            await navigator.share({
                title: recipe.recipeName,
                text: shareText,
                url: window.location.href,
            });
        } catch (error) {
            console.log('Error sharing:', error);
        }
    } else {
        try {
            await navigator.clipboard.writeText(shareText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
        } catch (err) {
            console.error('Failed to copy text: ', err);
            alert("Failed to copy recipe to clipboard.");
        }
    }
  };


  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-200 transition-all duration-500 ease-in-out transform hover:shadow-2xl">
      <img src={recipe.imageUrl || `https://picsum.photos/seed/${recipe.recipeName}/800/400`} alt={recipe.recipeName} className="w-full h-64 object-cover rounded-lg mb-6"/>
      
      <div className="flex justify-between items-start mb-2 gap-4">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">{recipe.recipeName}</h2>
        <div className="flex-shrink-0 flex items-center gap-2">
            <button
                onClick={handleShare}
                className="inline-flex items-center justify-center px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200"
                aria-label="Share this recipe"
                >
                <ShareIcon className="w-5 h-5 mr-2"/>
                {copied ? 'Copied!' : 'Share'}
            </button>
            {onSave && (
                <button
                    onClick={() => onSave(recipe)}
                    disabled={isSaved}
                    className="inline-flex items-center justify-center px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200"
                >
                    <BookmarkIcon className="w-5 h-5 mr-2"/>
                    {isSaved ? 'Saved' : 'Save Recipe'}
                </button>
            )}
            {onDelete && (
                 <button
                    onClick={() => onDelete(recipe.recipeName)}
                    className="inline-flex items-center justify-center px-4 py-2 bg-red-500 text-white font-semibold rounded-lg shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                    aria-label={`Delete ${recipe.recipeName} recipe`}
                >
                    <TrashIcon className="w-5 h-5 mr-2"/>
                    Delete
                </button>
            )}
        </div>
      </div>
      
      <p className="text-gray-600 mb-6 italic">{recipe.description}</p>
      
      <div className="flex flex-wrap gap-4 text-sm text-gray-700 mb-6 border-y border-gray-200 py-4">
          <div className="flex items-center gap-2"><span className="font-bold">Servings:</span><span>{recipe.servings}</span></div>
          <div className="flex items-center gap-2"><span className="font-bold">Prep Time:</span><span>{recipe.prepTime}</span></div>
          <div className="flex items-center gap-2"><span className="font-bold">Cook Time:</span><span>{recipe.cookTime}</span></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <h3 className="text-xl font-bold text-gray-800 mb-4 border-b-2 border-green-500 pb-2">Ingredients</h3>
          <ul className="space-y-2 list-disc list-inside text-gray-700">
            {recipe.ingredients.map((ing, index) => (
              <li key={index}>
                <span className="font-semibold">{ing.quantity}</span> {ing.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xl font-bold text-gray-800 mb-4 border-b-2 border-green-500 pb-2">Instructions</h3>
          <ol className="space-y-4 text-gray-700">
            {recipe.instructions.map((step, index) => (
              <li key={index} className="flex items-start">
                <span className="flex-shrink-0 bg-green-600 text-white font-bold w-6 h-6 flex items-center justify-center rounded-full text-sm mr-4 mt-1">{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default RecipeDisplay;