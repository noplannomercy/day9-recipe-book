// Test script for Server Actions
// Run with: npx tsx test-actions.ts

import 'dotenv/config'
import { createRecipe, getRecipes, getRecipeById, updateRecipe, deleteRecipe, toggleFavorite } from './app/actions/recipes'
import { getRecipeStats } from './app/actions/stats'

async function testActions() {
  console.log('🧪 Testing Server Actions...\n')

  // Test 1: Create Recipe
  console.log('1️⃣ Testing createRecipe...')
  const createResult = await createRecipe({
    title: '불고기',
    description: '달콤한 한국식 불고기',
    category: 'korean',
    difficulty: 'medium',
    prepTime: 20,
    cookTime: 15,
    servings: 4,
    imageUrl: '',
    ingredients: [
      { name: '소고기', amount: '500', unit: 'g' },
      { name: '간장', amount: '3', unit: '큰술' },
      { name: '설탕', amount: '2', unit: '큰술' },
    ],
    instructions: [
      { step: 1, description: '소고기를 얇게 썬다' },
      { step: 2, description: '양념장을 만든다' },
      { step: 3, description: '재워서 볶는다' },
    ],
  })
  console.log('✅ Create result:', createResult)
  const newRecipeId = createResult.data?.id
  console.log('')

  // Test 2: Get All Recipes
  console.log('2️⃣ Testing getRecipes (all)...')
  const allRecipes = await getRecipes()
  console.log(`✅ Found ${allRecipes.length} recipes`)
  console.log('')

  // Test 3: Get Recipe by ID
  if (newRecipeId) {
    console.log('3️⃣ Testing getRecipeById...')
    const recipe = await getRecipeById(newRecipeId)
    console.log('✅ Recipe:', {
      title: recipe?.title,
      ingredients: recipe?.ingredients.length,
      instructions: recipe?.instructions.length,
    })
    console.log('')
  }

  // Test 4: Get Recipes with Filters
  console.log('4️⃣ Testing getRecipes (filter: korean)...')
  const koreanRecipes = await getRecipes({ category: 'korean' })
  console.log(`✅ Found ${koreanRecipes.length} Korean recipes`)
  console.log('')

  // Test 5: Search Recipes
  console.log('5️⃣ Testing getRecipes (search: 김치)...')
  const searchResults = await getRecipes({ search: '김치' })
  console.log(`✅ Found ${searchResults.length} recipes with "김치"`)
  console.log('')

  // Test 6: Toggle Favorite
  if (newRecipeId) {
    console.log('6️⃣ Testing toggleFavorite...')
    await toggleFavorite(newRecipeId)
    const favorited = await getRecipeById(newRecipeId)
    console.log('✅ Is favorite:', favorited?.isFavorite)
    console.log('')
  }

  // Test 7: Update Recipe
  if (newRecipeId) {
    console.log('7️⃣ Testing updateRecipe...')
    const updateResult = await updateRecipe(newRecipeId, {
      title: '불고기 (수정됨)',
      description: '더 맛있는 불고기',
      category: 'korean',
      difficulty: 'easy',
      prepTime: 15,
      cookTime: 15,
      servings: 4,
      imageUrl: '',
      ingredients: [
        { name: '소고기', amount: '600', unit: 'g' },
        { name: '간장', amount: '4', unit: '큰술' },
      ],
      instructions: [
        { step: 1, description: '소고기를 더 얇게 썬다' },
        { step: 2, description: '빠르게 볶는다' },
      ],
    })
    console.log('✅ Update result:', updateResult)
    const updated = await getRecipeById(newRecipeId)
    console.log('✅ Updated recipe:', {
      title: updated?.title,
      ingredients: updated?.ingredients.length,
      instructions: updated?.instructions.length,
    })
    console.log('')
  }

  // Test 8: Get Stats
  console.log('8️⃣ Testing getRecipeStats...')
  const stats = await getRecipeStats()
  console.log('✅ Stats:', stats)
  console.log('')

  // Test 9: Delete Recipe (CASCADE test)
  if (newRecipeId) {
    console.log('9️⃣ Testing deleteRecipe (CASCADE)...')
    const deleteResult = await deleteRecipe(newRecipeId)
    console.log('✅ Delete result:', deleteResult)
    const deleted = await getRecipeById(newRecipeId)
    console.log('✅ Recipe after delete:', deleted ? 'Still exists!' : 'Deleted successfully')
    console.log('')
  }

  console.log('✅ All tests completed!')
}

testActions().catch(console.error)
