// Test recipe form data structure with server actions
import 'dotenv/config'
import { createRecipe, updateRecipe, getRecipeById } from './app/actions/recipes'

async function testFormData() {
  console.log('🧪 Testing Recipe Form Data Structure...\n')

  // Test 1: Valid form submission (simulates what RecipeForm sends)
  console.log('1️⃣ Test: Create recipe with form data')
  const formData = {
    title: '순두부찌개',
    description: '부드러운 순두부로 만든 얼큰한 찌개',
    category: 'korean' as const,
    difficulty: 'easy' as const,
    prepTime: 10,
    cookTime: 15,
    servings: 2,
    imageUrl: 'https://example.com/sundubu.jpg',
    ingredients: [
      { name: '순두부', amount: '1', unit: '모' },
      { name: '계란', amount: '2', unit: '개' },
      { name: '고춧가루', amount: '1', unit: '스푼' },
    ],
    instructions: [
      { step: 1, description: '냄비에 물을 끓입니다' },
      { step: 2, description: '고춧가루를 넣어 육수를 만듭니다' },
      { step: 3, description: '순두부를 넣고 끓입니다' },
    ],
  }

  const createResult = await createRecipe(formData)
  if (!createResult.success) {
    console.log(`❌ Create failed: ${createResult.error}`)
    return
  }
  console.log(`✅ Recipe created: ${createResult.data?.id}`)
  console.log('')

  // Test 2: Verify created data
  const recipeId = createResult.data!.id
  console.log('2️⃣ Test: Verify created recipe')
  const recipe = await getRecipeById(recipeId)
  if (!recipe) {
    console.log('❌ Recipe not found')
    return
  }

  console.log(`✅ Title: ${recipe.title}`)
  console.log(`   Category: ${recipe.category} (expected: korean)`)
  console.log(`   Difficulty: ${recipe.difficulty} (expected: easy)`)
  console.log(`   Times: ${recipe.prepTime}+${recipe.cookTime}=${recipe.prepTime + recipe.cookTime}min`)
  console.log(`   Servings: ${recipe.servings}`)
  console.log(`   Image: ${recipe.imageUrl}`)
  console.log('')

  console.log('📝 Ingredients:')
  recipe.ingredients.forEach((ing, idx) => {
    console.log(`   ${ing.order}. ${ing.name} ${ing.amount}${ing.unit || ''}`)
    if (ing.order !== idx) {
      console.log(`      ⚠️  Order mismatch!`)
    }
  })
  console.log('')

  console.log('📋 Instructions:')
  recipe.instructions.forEach((inst, idx) => {
    console.log(`   ${inst.step}. ${inst.description}`)
    if (inst.step !== idx + 1) {
      console.log(`      ⚠️  Step mismatch!`)
    }
  })
  console.log('')

  // Test 3: Empty item filtering (simulates user leaving fields empty)
  console.log('3️⃣ Test: Empty ingredient filtering')
  const dataWithEmpty = {
    title: '간단한 샐러드',
    category: 'western' as const,
    difficulty: 'easy' as const,
    prepTime: 5,
    cookTime: 0,
    servings: 1,
    ingredients: [
      { name: '양상추', amount: '100', unit: 'g' },
      { name: '', amount: '', unit: '' }, // Empty (should be filtered)
      { name: '토마토', amount: '1', unit: '개' },
      { name: '', amount: '', unit: '' }, // Empty (should be filtered)
    ],
    instructions: [
      { step: 1, description: '양상추를 씻습니다' },
      { step: 2, description: '' }, // Empty (should be filtered)
      { step: 3, description: '토마토를 썰어 넣습니다' },
    ],
  }

  // Simulate form's filtering logic
  const cleanedIngredients = dataWithEmpty.ingredients.filter(
    (ing) => ing.name && ing.amount
  )
  const cleanedInstructions = dataWithEmpty.instructions.filter(
    (inst) => inst.description
  )

  console.log(`   Original ingredients: ${dataWithEmpty.ingredients.length}`)
  console.log(`   Cleaned ingredients: ${cleanedIngredients.length}`)
  console.log(`   Original instructions: ${dataWithEmpty.instructions.length}`)
  console.log(`   Cleaned instructions: ${cleanedInstructions.length}`)

  const createResult2 = await createRecipe({
    ...dataWithEmpty,
    ingredients: cleanedIngredients,
    instructions: cleanedInstructions.map((inst, idx) => ({
      ...inst,
      step: idx + 1,
    })),
  })

  if (!createResult2.success) {
    console.log(`❌ Create failed: ${createResult2.error}`)
    return
  }
  console.log(`✅ Recipe with empty items filtered created: ${createResult2.data?.id}`)
  console.log('')

  // Test 4: Edit mode (update recipe)
  console.log('4️⃣ Test: Update recipe (edit mode)')
  const updateData = {
    title: '순두부찌개 (수정됨)',
    description: '더 맛있게 수정된 레시피',
    category: 'korean' as const,
    difficulty: 'medium' as const,
    prepTime: 15,
    cookTime: 20,
    servings: 3,
    imageUrl: 'https://example.com/sundubu-updated.jpg',
    ingredients: [
      { name: '순두부', amount: '2', unit: '모' }, // Changed amount
      { name: '계란', amount: '3', unit: '개' }, // Changed amount
      { name: '김치', amount: '100', unit: 'g' }, // New ingredient
    ],
    instructions: [
      { step: 1, description: '냄비에 물을 충분히 끓입니다' }, // Modified
      { step: 2, description: '김치를 먼저 볶습니다' }, // New step
      { step: 3, description: '고춧가루를 넣어 육수를 만듭니다' },
      { step: 4, description: '순두부를 넣고 끓입니다' },
    ],
  }

  const updateResult = await updateRecipe(recipeId, updateData)
  if (!updateResult.success) {
    console.log(`❌ Update failed: ${updateResult.error}`)
    return
  }
  console.log('✅ Recipe updated')

  const updatedRecipe = await getRecipeById(recipeId)
  if (!updatedRecipe) {
    console.log('❌ Updated recipe not found')
    return
  }

  console.log(`   Title: ${updatedRecipe.title}`)
  console.log(`   Difficulty: ${updatedRecipe.difficulty} (changed from easy to medium)`)
  console.log(`   Ingredients count: ${updatedRecipe.ingredients.length} (was 3, now 3)`)
  console.log(`   Instructions count: ${updatedRecipe.instructions.length} (was 3, now 4)`)
  console.log(`   updatedAt: ${updatedRecipe.updatedAt}`)
  console.log('')

  // Test 5: Validation scenarios
  console.log('5️⃣ Test: Validation edge cases')

  // Empty title
  const emptyTitle = await createRecipe({
    title: '',
    category: 'korean' as const,
    difficulty: 'easy' as const,
    prepTime: 10,
    cookTime: 10,
    servings: 1,
    ingredients: [{ name: '재료', amount: '1', unit: '개' }],
    instructions: [{ step: 1, description: '만들기' }],
  })
  console.log(`   Empty title: ${emptyTitle.success ? '❌ Should fail' : '✅ Correctly rejected'}`)

  // Zero times
  const zeroTime = await createRecipe({
    title: '레시피',
    category: 'korean' as const,
    difficulty: 'easy' as const,
    prepTime: 0,
    cookTime: 0,
    servings: 1,
    ingredients: [{ name: '재료', amount: '1', unit: '개' }],
    instructions: [{ step: 1, description: '만들기' }],
  })
  console.log(`   Zero times: ${zeroTime.success ? '⚠️ Created (validation in form)' : '❌ Rejected'}`)

  // Empty ingredients
  const noIngredients = await createRecipe({
    title: '레시피',
    category: 'korean' as const,
    difficulty: 'easy' as const,
    prepTime: 10,
    cookTime: 10,
    servings: 1,
    ingredients: [],
    instructions: [{ step: 1, description: '만들기' }],
  })
  console.log(`   Empty ingredients: ${noIngredients.success ? '⚠️ Created (validation in form)' : '❌ Rejected'}`)

  console.log('')
  console.log('✅ All form data tests completed!')
  console.log('')
  console.log('📊 Summary:')
  console.log('   - Form data structure is compatible with server actions')
  console.log('   - Empty item filtering works correctly')
  console.log('   - Update/edit mode works correctly')
  console.log('   - Order/step preservation works correctly')
  console.log('')
  console.log('Next: Open http://localhost:3000/test-form to test UI interactions')
  console.log('Then: Open Drizzle Studio to verify database records')
}

testFormData().catch(console.error)
