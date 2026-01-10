// Test filters thoroughly
import 'dotenv/config'
import { getRecipes } from './app/actions/recipes'

async function testFilters() {
  console.log('🧪 Testing All Filters...\n')

  // Test 1: Search by ingredient name
  console.log('1️⃣ Search by ingredient: "소스"')
  const sauce = await getRecipes({ search: '소스' })
  console.log(`   Found: ${sauce.length} recipes`)
  sauce.forEach(r => console.log(`   - ${r.title}`))
  console.log('')

  console.log('2️⃣ Search by ingredient: "두부"')
  const tofu = await getRecipes({ search: '두부' })
  console.log(`   Found: ${tofu.length} recipes`)
  tofu.forEach(r => console.log(`   - ${r.title}`))
  console.log('')

  // Test 2: Time range filters
  console.log('3️⃣ Time range: under 30 minutes')
  const under30 = await getRecipes({ timeRange: 'under30' })
  console.log(`   Found: ${under30.length} recipes`)
  under30.forEach(r => console.log(`   - ${r.title} (${r.prepTime}+${r.cookTime}=${r.prepTime + r.cookTime}min)`))
  console.log('')

  console.log('4️⃣ Time range: 30-60 minutes')
  const range3060 = await getRecipes({ timeRange: '30to60' })
  console.log(`   Found: ${range3060.length} recipes`)
  range3060.forEach(r => console.log(`   - ${r.title} (${r.prepTime}+${r.cookTime}=${r.prepTime + r.cookTime}min)`))
  console.log('')

  // Test 3: Favorites filter
  console.log('5️⃣ Favorites only')
  const favorites = await getRecipes({ favoritesOnly: true })
  console.log(`   Found: ${favorites.length} recipes`)
  favorites.forEach(r => console.log(`   - ${r.title} (⭐${r.isFavorite})`))
  console.log('')

  // Test 4: Combined filters
  console.log('6️⃣ Combined: korean + medium difficulty')
  const combined = await getRecipes({
    category: 'korean',
    difficulty: 'medium'
  })
  console.log(`   Found: ${combined.length} recipes`)
  combined.forEach(r => console.log(`   - ${r.title} (${r.category}, ${r.difficulty})`))
  console.log('')

  // Test 5: Category filters
  console.log('7️⃣ Category: western')
  const western = await getRecipes({ category: 'western' })
  console.log(`   Found: ${western.length} recipes`)
  western.forEach(r => console.log(`   - ${r.title}`))
  console.log('')

  // Test 6: Difficulty filter
  console.log('8️⃣ Difficulty: easy')
  const easy = await getRecipes({ difficulty: 'easy' })
  console.log(`   Found: ${easy.length} recipes`)
  easy.forEach(r => console.log(`   - ${r.title} (${r.difficulty})`))
  console.log('')

  console.log('✅ All filter tests completed!')
}

testFilters().catch(console.error)
