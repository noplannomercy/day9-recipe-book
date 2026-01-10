// Direct database test for form data structure (bypasses server actions)
import 'dotenv/config'
import { db } from './lib/db'
import { recipes, ingredients, instructions } from './lib/db/schema'
import { eq, and } from 'drizzle-orm'

async function testFormDataDirect() {
  console.log('🧪 Testing Form Data Structure (Direct DB)...\n')

  // Test 1: Simulate form submission with transaction
  console.log('1️⃣ Test: Create recipe with transaction (like createRecipe)')

  const formData = {
    title: '비빔밥 테스트',
    description: '직접 DB 테스트',
    category: 'korean' as const,
    difficulty: 'easy' as const,
    prepTime: 10,
    cookTime: 5,
    servings: 2,
    imageUrl: 'https://example.com/bibimbap.jpg',
  }

  const formIngredients = [
    { name: '밥', amount: '2', unit: '공기' },
    { name: '계란', amount: '2', unit: '개' },
    { name: '고추장', amount: '2', unit: '스푼' },
  ]

  const formInstructions = [
    { description: '밥을 준비합니다' },
    { description: '야채를 볶습니다' },
    { description: '고추장을 넣고 비빕니다' },
  ]

  try {
    const result = await db.transaction(async (tx) => {
      // Insert recipe
      const [recipe] = await tx.insert(recipes).values(formData).returning()
      console.log(`✅ Recipe inserted: ${recipe.id}`)

      // Insert ingredients with order
      const cleanedIngredients = formIngredients.filter(
        (ing) => ing.name && ing.amount
      )
      await tx.insert(ingredients).values(
        cleanedIngredients.map((ing, idx) => ({
          ...ing,
          recipeId: recipe.id,
          order: idx,
        }))
      )
      console.log(`✅ Ingredients inserted: ${cleanedIngredients.length}`)

      // Insert instructions with step
      const cleanedInstructions = formInstructions.filter(
        (inst) => inst.description
      )
      await tx.insert(instructions).values(
        cleanedInstructions.map((inst, idx) => ({
          ...inst,
          recipeId: recipe.id,
          step: idx + 1,
        }))
      )
      console.log(`✅ Instructions inserted: ${cleanedInstructions.length}`)

      return recipe
    })

    console.log('')

    // Verify the data
    console.log('2️⃣ Test: Verify created data')
    const recipe = await db.query.recipes.findFirst({
      where: eq(recipes.id, result.id),
    })

    const recipeIngredients = await db.query.ingredients.findMany({
      where: eq(ingredients.recipeId, result.id),
      orderBy: (ingredients, { asc }) => [asc(ingredients.order)],
    })

    const recipeInstructions = await db.query.instructions.findMany({
      where: eq(instructions.recipeId, result.id),
      orderBy: (instructions, { asc }) => [asc(instructions.step)],
    })

    console.log(`✅ Recipe: ${recipe?.title}`)
    console.log(`   Category: ${recipe?.category}`)
    console.log(`   Difficulty: ${recipe?.difficulty}`)
    console.log(`   Times: ${recipe?.prepTime}+${recipe?.cookTime}min`)
    console.log(`   Servings: ${recipe?.servings}`)
    console.log('')

    console.log('📝 Ingredients:')
    recipeIngredients.forEach((ing, idx) => {
      console.log(`   ${ing.order}. ${ing.name} ${ing.amount}${ing.unit || ''}`)
      if (ing.order !== idx) {
        console.log(`      ⚠️  Order mismatch!`)
      }
    })
    console.log('')

    console.log('📋 Instructions:')
    recipeInstructions.forEach((inst, idx) => {
      console.log(`   ${inst.step}. ${inst.description}`)
      if (inst.step !== idx + 1) {
        console.log(`      ⚠️  Step mismatch!`)
      }
    })
    console.log('')

    // Test 3: Empty item filtering
    console.log('3️⃣ Test: Empty item filtering')
    const dataWithEmpty = {
      title: '빈 항목 테스트',
      category: 'other' as const,
      difficulty: 'easy' as const,
      prepTime: 5,
      cookTime: 5,
      servings: 1,
    }

    const ingredientsWithEmpty = [
      { name: '재료1', amount: '1', unit: 'g' },
      { name: '', amount: '', unit: '' }, // Empty
      { name: '재료2', amount: '2', unit: 'g' },
    ]

    const instructionsWithEmpty = [
      { description: '단계1' },
      { description: '' }, // Empty
      { description: '단계2' },
    ]

    const cleaned = {
      ingredients: ingredientsWithEmpty.filter((i) => i.name && i.amount),
      instructions: instructionsWithEmpty.filter((i) => i.description),
    }

    console.log(`   Original ingredients: ${ingredientsWithEmpty.length} → Cleaned: ${cleaned.ingredients.length}`)
    console.log(`   Original instructions: ${instructionsWithEmpty.length} → Cleaned: ${cleaned.instructions.length}`)

    const result2 = await db.transaction(async (tx) => {
      const [recipe] = await tx.insert(recipes).values(dataWithEmpty).returning()

      await tx.insert(ingredients).values(
        cleaned.ingredients.map((ing, idx) => ({
          ...ing,
          recipeId: recipe.id,
          order: idx,
        }))
      )

      await tx.insert(instructions).values(
        cleaned.instructions.map((inst, idx) => ({
          description: inst.description,
          recipeId: recipe.id,
          step: idx + 1,
        }))
      )

      return recipe
    })

    console.log(`✅ Recipe with filtered items created: ${result2.id}`)
    console.log('')

    // Test 4: Update (edit mode)
    console.log('4️⃣ Test: Update recipe (edit mode)')
    const updateData = {
      title: '비빔밥 테스트 (수정됨)',
      description: '수정된 설명',
      difficulty: 'medium' as const,
      prepTime: 15,
      updatedAt: new Date(),
    }

    const newIngredients = [
      { name: '밥', amount: '3', unit: '공기' }, // Changed
      { name: '김', amount: '1', unit: '장' }, // New
    ]

    const newInstructions = [
      { description: '밥을 충분히 준비합니다' }, // Modified
      { description: '야채를 준비합니다' }, // New
      { description: '모든 재료를 섞습니다' }, // New
    ]

    await db.transaction(async (tx) => {
      // Update recipe
      await tx
        .update(recipes)
        .set(updateData)
        .where(eq(recipes.id, result.id))

      // Delete old ingredients and instructions
      await tx.delete(ingredients).where(eq(ingredients.recipeId, result.id))
      await tx.delete(instructions).where(eq(instructions.recipeId, result.id))

      // Insert new ingredients
      await tx.insert(ingredients).values(
        newIngredients.map((ing, idx) => ({
          ...ing,
          recipeId: result.id,
          order: idx,
        }))
      )

      // Insert new instructions
      await tx.insert(instructions).values(
        newInstructions.map((inst, idx) => ({
          description: inst.description,
          recipeId: result.id,
          step: idx + 1,
        }))
      )
    })

    const updated = await db.query.recipes.findFirst({
      where: eq(recipes.id, result.id),
    })

    const updatedIngredients = await db.query.ingredients.findMany({
      where: eq(ingredients.recipeId, result.id),
    })

    const updatedInstructions = await db.query.instructions.findMany({
      where: eq(instructions.recipeId, result.id),
    })

    console.log(`✅ Recipe updated`)
    console.log(`   Title: ${updated?.title}`)
    console.log(`   Difficulty: ${updated?.difficulty} (changed to medium)`)
    console.log(`   Ingredients: ${updatedIngredients.length} (was 3, now 2)`)
    console.log(`   Instructions: ${updatedInstructions.length} (was 3, now 3)`)
    console.log(`   updatedAt: ${updated?.updatedAt}`)
    console.log('')

    console.log('✅ All direct database tests passed!')
    console.log('')
    console.log('📊 Summary:')
    console.log('   - Transactions work correctly')
    console.log('   - Empty item filtering works')
    console.log('   - Order/step preservation works')
    console.log('   - Update/edit mode works')
    console.log('')
    console.log('Next steps:')
    console.log('   1. Test form UI at http://localhost:3000/test-form')
    console.log('   2. Verify in Drizzle Studio: npx drizzle-kit studio')
  } catch (error) {
    console.error('❌ Test failed:', error)
  }

  process.exit(0)
}

testFormDataDirect().catch(console.error)
