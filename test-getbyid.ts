// Test getRecipeById
import 'dotenv/config'
import { getRecipeById } from './app/actions/recipes'

async function testGetById() {
  console.log('🧪 Testing getRecipeById...\n')

  // Get first recipe ID from database
  const recipes = await import('./lib/db').then(m => m.db)
  const { recipes: recipesTable } = await import('./lib/db/schema')

  const [firstRecipe] = await recipes.select().from(recipesTable).limit(1)

  if (!firstRecipe) {
    console.log('❌ No recipes found in database')
    return
  }

  console.log(`📖 Testing recipe: ${firstRecipe.title} (${firstRecipe.id})`)
  console.log('')

  const recipe = await getRecipeById(firstRecipe.id)

  if (!recipe) {
    console.log('❌ Recipe not found')
    return
  }

  console.log('✅ Recipe Details:')
  console.log(`   Title: ${recipe.title}`)
  console.log(`   Category: ${recipe.category}`)
  console.log(`   Difficulty: ${recipe.difficulty}`)
  console.log(`   Time: ${recipe.prepTime}+${recipe.cookTime}=${recipe.prepTime + recipe.cookTime}min`)
  console.log(`   Servings: ${recipe.servings}`)
  console.log(`   Favorite: ${recipe.isFavorite}`)
  console.log('')

  console.log('📝 Ingredients (ordered):')
  recipe.ingredients.forEach((ing, idx) => {
    console.log(`   ${ing.order}. ${ing.name} ${ing.amount}${ing.unit || ''}`)
    if (ing.order !== idx) {
      console.log(`      ⚠️  Order mismatch! Expected ${idx}, got ${ing.order}`)
    }
  })
  console.log('')

  console.log('📋 Instructions (ordered):')
  recipe.instructions.forEach((inst, idx) => {
    console.log(`   ${inst.step}. ${inst.description}`)
    if (inst.step !== idx + 1) {
      console.log(`      ⚠️  Step mismatch! Expected ${idx + 1}, got ${inst.step}`)
    }
  })
  console.log('')

  console.log('✅ getRecipeById test completed!')
}

testGetById().catch(console.error)
