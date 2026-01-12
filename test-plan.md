# Recipe Book - Comprehensive E2E Test Plan

## Application Overview

The Recipe Book is a Next.js-based web application for managing cooking recipes. The application provides comprehensive recipe management functionality including:

- **Recipe CRUD Operations**: Create, read, update, and delete recipes
- **Dynamic Forms**: Add/remove ingredients and cooking instructions dynamically
- **Advanced Filtering**: Search by text, filter by category, difficulty, time range, and favorites
- **URL State Management**: All filters persist in URL for shareability
- **Responsive Design**: Mobile, tablet, and desktop layouts
- **Database Persistence**: PostgreSQL with Drizzle ORM

**Test Environment**: http://localhost:3000

**Prerequisites**:
- Application running on port 3000
- PostgreSQL database running and accessible
- Clean database state (no existing recipes) OR known test data

---

## Test Scenarios

### 1. Recipe Creation - Basic Flow

**Test ID**: TC-001
**Priority**: Critical
**Prerequisites**: None (blank state)

#### 1.1 Create Recipe with Minimal Required Fields

**Steps**:
1. Navigate to http://localhost:3000
2. Click "+ 새 레시피" button in header
3. Verify dialog opens with title "새 레시피"
4. Fill in required fields:
   - 제목 (Title): "김치찌개"
   - 카테고리 (Category): Select "🍜 한식"
   - 난이도 (Difficulty): Select "⭐ 쉬움"
   - 준비 시간 (Prep Time): "15"
   - 조리 시간 (Cook Time): "30"
   - 인분 (Servings): "2"
5. Fill in first ingredient row:
   - 재료명: "김치"
   - 양: "200"
   - 단위: "g"
6. Fill in first instruction:
   - "김치를 썰어준다"
7. Click "추가" button

**Expected Results**:
- Dialog closes
- New recipe appears in the recipe list
- Recipe card shows title "김치찌개"
- Recipe card displays category badge "🍜 한식"
- Recipe card displays difficulty badge "⭐쉬움"
- Recipe card shows time "⏱️ 45분" (15 + 30)
- Recipe card shows servings "👥 2인분"
- No error messages displayed

#### 1.2 Create Recipe with All Fields

**Steps**:
1. Click "+ 새 레시피" button
2. Fill in all fields:
   - 제목: "스파게티 카르보나라"
   - 설명: "정통 이탈리아 크림 파스타"
   - 카테고리: "🍝 양식"
   - 난이도: "⭐⭐ 보통"
   - 준비 시간: "10"
   - 조리 시간: "20"
   - 인분: "2"
   - 이미지 URL: "https://example.com/pasta.jpg"
3. Add multiple ingredients (use "+ 재료 추가" button):
   - Row 1: "스파게티 면", "200", "g"
   - Row 2: "베이컨", "100", "g"
   - Row 3: "달걀", "2", "개"
   - Row 4: "파르메산 치즈", "50", "g"
4. Add multiple instructions (use "+ 단계 추가" button):
   - Step 1: "물을 끓여 소금을 넣고 면을 삶는다"
   - Step 2: "베이컨을 잘게 썰어 팬에 볶는다"
   - Step 3: "달걀과 치즈를 섞어 소스를 만든다"
   - Step 4: "삶은 면과 베이컨, 소스를 섞는다"
5. Click "추가"

**Expected Results**:
- Recipe created successfully
- All information saved correctly
- Recipe appears in list with description preview (truncated if long)
- Image URL saved (may show broken image icon if URL invalid)

---

### 2. Recipe Creation - Dynamic Fields

**Test ID**: TC-002
**Priority**: High

#### 2.1 Add Multiple Ingredients

**Steps**:
1. Click "+ 새 레시피"
2. Verify initial state shows 1 empty ingredient row
3. Click "+ 재료 추가" button
4. Verify second ingredient row appears
5. Click "+ 재료 추가" again
6. Verify third ingredient row appears
7. Fill all three rows:
   - Row 1: "밀가루", "500", "g"
   - Row 2: "설탕", "100", "g"
   - Row 3: "버터", "50", "g"
8. Verify all inputs contain correct values

**Expected Results**:
- Each click adds one new ingredient row
- All rows maintain their data independently
- Remove button (✕) visible on all rows
- All rows have three input fields: 재료명, 양, 단위

#### 2.2 Remove Ingredients

**Steps**:
1. Create a form with 3 ingredient rows (as above)
2. Click ✕ button on the second row (설탕)
3. Verify row is removed
4. Verify remaining rows are "밀가루" and "버터"
5. Try to click ✕ on remaining row when only 1 row exists
6. Verify button is disabled (cannot remove last row)

**Expected Results**:
- Remove button successfully removes row
- Remaining rows shift up
- Data in other rows preserved
- Cannot remove when only 1 row exists (button disabled)
- Disabled state visible: button appears grayed out

#### 2.3 Add Multiple Instructions

**Steps**:
1. Click "+ 새 레시피"
2. Verify initial state shows 1 empty instruction field
3. Click "+ 단계 추가" button three times
4. Verify four instruction fields appear
5. Verify step numbers display: "1.", "2.", "3.", "4."
6. Fill all four steps:
   - Step 1: "재료를 준비한다"
   - Step 2: "반죽을 만든다"
   - Step 3: "굽는다"
   - Step 4: "식혀서 완성한다"

**Expected Results**:
- Each click adds one new instruction field
- Step numbers automatically increment (1, 2, 3, 4...)
- All textarea fields maintain independent data
- Remove button (✕) visible on all fields

#### 2.4 Remove Instructions

**Steps**:
1. Create form with 4 instruction fields
2. Click ✕ button on step 2
3. Verify step is removed
4. Verify remaining steps renumber automatically: "1.", "2.", "3."
5. Verify content preserved: "재료를 준비한다", "굽는다", "식혀서 완성한다"
6. Try to remove when only 1 step exists
7. Verify button is disabled

**Expected Results**:
- Remove button successfully removes step
- Remaining steps automatically renumber
- Step content preserved after removal
- Cannot remove when only 1 step exists
- Last step always has disabled remove button

---

### 3. Recipe Creation - Validation

**Test ID**: TC-003
**Priority**: Critical

#### 3.1 Empty Title Validation

**Steps**:
1. Click "+ 새 레시피"
2. Leave title field empty
3. Fill other required fields:
   - 카테고리: "🍜 한식"
   - 난이도: "⭐ 쉬움"
   - 준비 시간: "10"
   - 조리 시간: "20"
   - 인분: "2"
   - Ingredient: "재료", "100", "g"
   - Instruction: "조리한다"
4. Click "추가" button

**Expected Results**:
- Form does not submit
- Error message displays: "제목을 입력해주세요"
- Error message appears in red background box at bottom of form
- Dialog remains open
- All entered data preserved

#### 3.2 Invalid Time Values

**Steps**:
1. Click "+ 새 레시피"
2. Fill title: "테스트 레시피"
3. Test invalid prep time values one at a time:
   - Enter "0" in 준비 시간
   - Fill other required fields
   - Click "추가"
   - Verify error: "준비 시간을 올바르게 입력해주세요 (1분 이상)"
4. Clear form and test negative value:
   - Enter "-5" in 준비 시간
   - Verify same error message
5. Test invalid cook time:
   - Enter valid prep time: "10"
   - Enter "0" in 조리 시간
   - Click "추가"
   - Verify error: "조리 시간을 올바르게 입력해주세요 (1분 이상)"

**Expected Results**:
- Zero or negative time values rejected
- Appropriate error message displayed for each field
- Form does not submit with invalid data
- Dialog remains open
- All other data preserved

#### 3.3 Invalid Servings Value

**Steps**:
1. Click "+ 새 레시피"
2. Fill title: "테스트 레시피"
3. Enter valid times: 준비 시간 "10", 조리 시간 "20"
4. Test servings validation:
   - Enter "0" in 인분
   - Fill other fields
   - Click "추가"
   - Verify error: "인분을 올바르게 입력해주세요 (1인분 이상)"

**Expected Results**:
- Zero or negative servings rejected
- Error message displayed
- Form does not submit

#### 3.4 No Valid Ingredients

**Steps**:
1. Click "+ 새 레시피"
2. Fill all required fields except ingredients:
   - 제목: "테스트 레시피"
   - Times and servings: valid values
   - Instruction: "조리한다"
3. Leave ingredient fields empty (or fill only 재료명 without 양, or only 양 without 재료명)
4. Click "추가"

**Expected Results**:
- Form validation fails
- Error message displays: "최소 1개 이상의 재료를 입력해주세요"
- Both name and amount required for valid ingredient
- Partially filled rows do not count as valid

#### 3.5 No Valid Instructions

**Steps**:
1. Click "+ 새 레시피"
2. Fill all required fields except instructions:
   - 제목: "테스트 레시피"
   - Valid times, servings, ingredients
3. Leave instruction field empty
4. Click "추가"

**Expected Results**:
- Form validation fails
- Error message displays: "최소 1개 이상의 조리법을 입력해주세요"
- At least one non-empty instruction required

#### 3.6 Empty Rows Filtering

**Steps**:
1. Click "+ 새 레시피"
2. Fill title: "필터링 테스트"
3. Add multiple ingredient rows:
   - Row 1: "양파", "100", "g" (valid)
   - Row 2: "", "", "" (empty)
   - Row 3: "마늘", "50", "g" (valid)
   - Row 4: "고추", "", "" (partial - should be filtered)
4. Add multiple instruction steps:
   - Step 1: "양파와 마늘을 볶는다" (valid)
   - Step 2: "" (empty)
   - Step 3: "고추를 넣는다" (valid)
5. Fill all other required fields
6. Click "추가"

**Expected Results**:
- Form submits successfully
- Empty and partially filled rows filtered out
- Only valid ingredients saved: "양파", "마늘"
- Only non-empty instructions saved: step 1 and step 3
- Saved instructions renumber as step 1 and step 2

---

### 4. Recipe Creation - Duplicate Submission Prevention

**Test ID**: TC-004
**Priority**: High

#### 4.1 Prevent Double Submit

**Steps**:
1. Click "+ 새 레시피"
2. Fill all required fields with valid data
3. Click "추가" button
4. Immediately click "추가" button again (multiple rapid clicks)

**Expected Results**:
- Button becomes disabled after first click
- Button text changes to "저장 중..."
- Second click has no effect
- Only one recipe created
- No duplicate recipes in database
- Form closes after successful save

#### 4.2 Button State During Submission

**Steps**:
1. Click "+ 새 레시피"
2. Fill all required fields
3. Click "추가" button
4. Observe button state while saving

**Expected Results**:
- Button immediately shows "저장 중..." text
- Button is disabled during save operation
- All input fields become disabled
- Remove buttons (✕) become disabled
- Add ingredient/instruction buttons become disabled
- After successful save, dialog closes

---

### 5. Recipe List View

**Test ID**: TC-005
**Priority**: Critical
**Prerequisites**: At least 3 recipes exist in database

#### 5.1 Recipe List Display

**Steps**:
1. Navigate to http://localhost:3000
2. Observe the recipe list

**Expected Results**:
- All recipes displayed in card format
- Cards arranged in grid layout:
  - 1 column on mobile (< 768px)
  - 2 columns on tablet (768px - 1024px)
  - 3 columns on desktop (> 1024px)
- Each card shows:
  - Recipe image OR category icon (if no image)
  - Favorite button (⭐ or ☆) in top-right corner
  - Recipe title
  - Category badge with icon
  - Difficulty badge with stars
  - Description (truncated to 2 lines if long)
  - Time info (⏱️ total minutes)
  - Servings info (👥 number of servings)
  - "수정" (Edit) button
  - "삭제" (Delete) button
- Recipes sorted by creation date (newest first)

#### 5.2 Empty State

**Steps**:
1. Ensure database has no recipes
2. Navigate to http://localhost:3000
3. Observe the page

**Expected Results**:
- Message displays: "레시피가 없습니다"
- Message styled prominently in center of list area
- No recipe cards visible
- Filter bar still visible and functional
- Header with "+ 새 레시피" button visible

#### 5.3 Loading State

**Steps**:
1. Navigate to http://localhost:3000
2. Observe page during initial load (before recipes appear)

**Expected Results**:
- Loading skeleton displayed
- Three gray pulsing boxes in grid layout
- Skeleton boxes have rounded corners
- Skeleton matches card dimensions (~256px height)
- Smooth transition from skeleton to actual content

---

### 6. Recipe Detail View

**Test ID**: TC-006
**Priority**: Critical
**Prerequisites**: At least 1 recipe exists

#### 6.1 Navigate to Recipe Detail

**Steps**:
1. Navigate to http://localhost:3000
2. Click anywhere on a recipe card (except buttons)

**Expected Results**:
- Navigate to recipe detail page: /recipes/{id}
- URL changes in browser address bar
- Detail page loads and displays recipe information

#### 6.2 Recipe Detail Display

**Steps**:
1. Open any recipe detail page
2. Verify all sections display correctly

**Expected Results**:

**Header Section**:
- "← 목록으로" back button at top
- Recipe title in large font (3xl)
- Favorite star (⭐) displayed if recipe is favorited
- Category badge with icon
- Difficulty badge with stars
- Recipe description (if provided)

**Image Section**:
- Recipe image displayed if imageUrl exists
- Image height: 256px on mobile, 384px on desktop
- Fallback to muted background if image fails to load
- No image section if imageUrl not provided

**Info Cards Section** (3-column grid):
- Card 1: "준비 시간" with value in minutes
- Card 2: "조리 시간" with value in minutes
- Card 3: "인분" with servings count
- Total time banner: "⏱️ 총 소요 시간: X분"

**Ingredients Section**:
- Heading: "📝 재료"
- All ingredients listed with:
  - Ingredient name
  - Amount and unit
  - Order preserved from creation
- Displayed in card with proper spacing

**Instructions Section**:
- Heading: "👨‍🍳 조리법"
- All instructions listed with:
  - Step number (1, 2, 3...)
  - Step description
  - Clear visual separation between steps
- Displayed in card with proper spacing

**Footer**:
- Creation date: "작성일: YYYY. MM. DD"
- Update date (if modified): "수정일: YYYY. MM. DD"
- Dates formatted in Korean locale

#### 6.3 Recipe Not Found (404)

**Steps**:
1. Navigate to http://localhost:3000/recipes/invalid-id-12345
2. Or navigate to a deleted recipe's URL

**Expected Results**:
- 404 Not Found page displays
- User-friendly error message
- Link or button to return to home page

---

### 7. Recipe Editing

**Test ID**: TC-007
**Priority**: Critical
**Prerequisites**: At least 1 recipe exists

#### 7.1 Open Edit Dialog

**Steps**:
1. Navigate to http://localhost:3000
2. Locate a recipe card
3. Click "수정" button on the card

**Expected Results**:
- Edit dialog opens
- Dialog title shows "레시피 수정"
- Dialog description shows "레시피를 수정합니다"
- All existing recipe data pre-filled:
  - Title field contains recipe title
  - Description field contains description
  - Category dropdown shows current category
  - Difficulty dropdown shows current difficulty
  - Time fields contain current values
  - Servings field contains current value
  - Image URL field contains current URL
  - All ingredients pre-filled in order
  - All instructions pre-filled in order
- Submit button shows "수정" instead of "추가"

#### 7.2 Edit Basic Information

**Steps**:
1. Open edit dialog for a recipe
2. Modify the title: append " (수정됨)"
3. Modify the description
4. Change category to different value
5. Change difficulty to different value
6. Click "수정" button

**Expected Results**:
- Dialog closes
- Recipe card updates immediately
- Changes reflected:
  - New title displayed
  - New category badge
  - New difficulty badge
- Recipe list revalidates
- No navigation occurs (stays on home page)

#### 7.3 Edit Ingredients

**Steps**:
1. Open edit dialog for a recipe with 2 ingredients
2. Modify first ingredient:
   - Change name from "양파" to "적양파"
   - Change amount from "100" to "150"
3. Add new ingredient (3rd row):
   - Name: "파슬리"
   - Amount: "10"
   - Unit: "g"
4. Click "수정"
5. Navigate to recipe detail page
6. Verify ingredients section

**Expected Results**:
- All 3 ingredients saved correctly
- Ingredient order preserved
- Modified values updated
- New ingredient added at end

#### 7.4 Edit Instructions

**Steps**:
1. Open edit dialog for recipe with 3 instructions
2. Modify step 2 text
3. Add new step (4th instruction)
4. Remove step 1 (click ✕ button)
5. Verify steps renumber: now shows "1.", "2.", "3."
6. Click "수정"
7. Navigate to recipe detail page

**Expected Results**:
- Instructions updated correctly
- Step numbering correct (1, 2, 3)
- Removed step not present
- New step added
- Modified step shows new text

#### 7.5 Edit During Submission Prevention

**Steps**:
1. Open edit dialog
2. Make changes to recipe
3. Click "수정" button
4. Immediately click "수정" again (rapid clicks)

**Expected Results**:
- Button becomes disabled
- Button text changes to "저장 중..."
- Second click has no effect
- Recipe updates only once
- No duplicate update operations

---

### 8. Recipe Deletion

**Test ID**: TC-008
**Priority**: Critical
**Prerequisites**: At least 1 recipe exists

#### 8.1 Delete Recipe - Confirmation Dialog

**Steps**:
1. Navigate to http://localhost:3000
2. Locate a recipe card
3. Click "삭제" button

**Expected Results**:
- Confirmation dialog opens
- Dialog title: "레시피 삭제"
- Dialog message: "[Recipe Name]를(을) 정말 삭제하시겠습니까?"
- Warning message: "이 작업은 되돌릴 수 없습니다."
- Two buttons present:
  - "취소" button (outline style)
  - "삭제" button (destructive/red style)
- Dialog appears as modal overlay (page dimmed behind it)
- Clicking outside dialog does not close it

#### 8.2 Cancel Deletion

**Steps**:
1. Click "삭제" button on a recipe
2. Confirmation dialog opens
3. Click "취소" button

**Expected Results**:
- Dialog closes
- Recipe remains in list
- No changes to database
- Recipe card still fully functional

#### 8.3 Confirm Deletion

**Steps**:
1. Note the current recipe count
2. Click "삭제" button on a recipe
3. Click "삭제" button in confirmation dialog

**Expected Results**:
- Button text changes to "삭제 중..."
- Button becomes disabled
- Dialog closes after deletion
- Recipe card disappears from list
- Recipe list revalidates automatically
- Recipe count decreases by 1
- No error messages displayed

#### 8.4 Delete Recipe with Ingredients and Instructions

**Steps**:
1. Create a recipe with multiple ingredients and instructions
2. Delete the recipe using "삭제" button
3. Verify database state (via Drizzle Studio or direct query)

**Expected Results**:
- Recipe deleted from recipes table
- All associated ingredients automatically deleted (CASCADE)
- All associated instructions automatically deleted (CASCADE)
- No orphaned records remain
- Other recipes unaffected

#### 8.5 Delete During Submission Prevention

**Steps**:
1. Click "삭제" button on recipe
2. Click "삭제" in confirmation dialog
3. Rapidly click "삭제" button multiple times

**Expected Results**:
- Button becomes disabled after first click
- Button shows "삭제 중..." state
- Subsequent clicks have no effect
- Recipe deleted only once
- No duplicate delete operations

---

### 9. Search Functionality

**Test ID**: TC-009
**Priority**: High
**Prerequisites**: Multiple recipes with different titles, descriptions, and ingredients

#### 9.1 Search by Recipe Title

**Steps**:
1. Ensure database has recipes:
   - "김치찌개"
   - "된장찌개"
   - "스파게티 카르보나라"
2. Navigate to http://localhost:3000
3. Locate search input: "검색" field in filter bar
4. Type "김치" in search box
5. Wait 300ms (debounce delay)

**Expected Results**:
- URL updates to: /?search=김치
- Only "김치찌개" displays in results
- Other recipes hidden
- Active filter badge appears: "검색: 김치"
- "초기화" button appears
- No page reload (URL updates without scroll)

#### 9.2 Search by Description

**Steps**:
1. Ensure recipe exists with description containing "크림"
2. Type "크림" in search box
3. Wait 300ms

**Expected Results**:
- URL updates to: /?search=크림
- Recipes with "크림" in description display
- Other recipes filtered out
- Search works case-insensitive

#### 9.3 Search by Ingredient Name

**Steps**:
1. Ensure recipes exist:
   - Recipe A with ingredient "김치"
   - Recipe B with ingredient "베이컨"
   - Recipe C with ingredient "당근"
2. Type "베이컨" in search box
3. Wait 300ms

**Expected Results**:
- URL updates to: /?search=베이컨
- Recipe B displays (contains ingredient "베이컨")
- Recipe A and C hidden
- Search uses EXISTS subquery for ingredients table

#### 9.4 Search Debouncing

**Steps**:
1. Start typing in search box: "김"
2. Immediately continue typing: "치"
3. Continue: "찌"
4. Continue: "개"
5. Stop typing and observe

**Expected Results**:
- No URL updates during rapid typing
- Only final value triggers search after 300ms pause
- Network requests minimized
- Smooth user experience without flickering
- Final URL: /?search=김치찌개

#### 9.5 Search - No Results

**Steps**:
1. Type "xyznonexistent123" in search box
2. Wait 300ms

**Expected Results**:
- URL updates to: /?search=xyznonexistent123
- Empty state displays: "레시피가 없습니다"
- No recipe cards visible
- Active filter badge shows: "검색: xyznonexistent123"
- "초기화" button visible
- Filter bar remains functional

#### 9.6 Clear Search

**Steps**:
1. Perform a search (e.g., "김치")
2. Verify results filtered
3. Method 1: Clear using button
   - Click "초기화" button
4. Method 2: Clear using input
   - Manually clear text from search input
5. Verify behavior for both methods

**Expected Results**:
- Method 1: URL updates to /
- Method 2: URL updates to / after 300ms
- All recipes display again
- Active filter badge disappears
- "초기화" button disappears
- Search input field empty

#### 9.7 Search URL Persistence

**Steps**:
1. Type "파스타" in search box
2. Wait for URL to update: /?search=파스타
3. Copy the URL
4. Open URL in new browser tab

**Expected Results**:
- New tab opens to filtered view
- Search box pre-filled with "파스타"
- Results show filtered recipes
- Active filter badge displays
- All filter state restored from URL

---

### 10. Category Filter

**Test ID**: TC-010
**Priority**: High
**Prerequisites**: Recipes exist in multiple categories

#### 10.1 Filter by Single Category

**Steps**:
1. Ensure recipes exist:
   - 2 recipes with category "korean" (🍜 한식)
   - 2 recipes with category "western" (🍝 양식)
   - 1 recipe with category "japanese" (🍱 일식)
2. Navigate to http://localhost:3000
3. Locate category dropdown in filter bar
4. Click dropdown, select "🍜 한식"

**Expected Results**:
- URL updates to: /?category=korean
- Only recipes with category "korean" display
- All 2 Korean recipes visible
- Western and Japanese recipes hidden
- Active filter badge shows: "🍜 한식"
- "초기화" button appears
- Dropdown shows selected value with icon

#### 10.2 Category Filter Options

**Steps**:
1. Click category dropdown
2. Observe all available options

**Expected Results**:
- Dropdown opens with all categories:
  - "전체" (All)
  - "🍜 한식" (Korean)
  - "🍝 양식" (Western)
  - "🥟 중식" (Chinese)
  - "🍱 일식" (Japanese)
  - "🍰 디저트" (Dessert)
  - "🔪 기타" (Other)
- Each option shows icon + label
- Options in consistent order

#### 10.3 Reset Category Filter

**Steps**:
1. Select a category filter (e.g., "🍝 양식")
2. Verify filtered results
3. Click category dropdown again
4. Select "전체" (All)

**Expected Results**:
- URL updates to / (category parameter removed)
- All recipes display
- Category filter badge disappears
- Dropdown shows "전체"

#### 10.4 Category Filter URL Persistence

**Steps**:
1. Select category "🍰 디저트"
2. Verify URL: /?category=dessert
3. Copy URL and open in new tab

**Expected Results**:
- New tab shows filtered view
- Only dessert recipes display
- Category dropdown shows "🍰 디저트" selected
- Active filter badge present

---

### 11. Difficulty Filter

**Test ID**: TC-011
**Priority**: High
**Prerequisites**: Recipes exist with different difficulty levels

#### 11.1 Filter by Difficulty

**Steps**:
1. Ensure recipes exist:
   - 3 recipes with difficulty "easy" (⭐ 쉬움)
   - 2 recipes with difficulty "medium" (⭐⭐ 보통)
   - 1 recipe with difficulty "hard" (⭐⭐⭐ 어려움)
2. Navigate to http://localhost:3000
3. Locate difficulty dropdown in filter bar
4. Click dropdown, select "⭐⭐⭐ 어려움"

**Expected Results**:
- URL updates to: /?difficulty=hard
- Only recipe with difficulty "hard" displays
- Other difficulties filtered out
- Active filter badge shows: "⭐⭐⭐ 어려움"
- "초기화" button appears

#### 11.2 Difficulty Filter Options

**Steps**:
1. Click difficulty dropdown
2. Observe all options

**Expected Results**:
- Dropdown shows:
  - "전체" (All)
  - "⭐ 쉬움" (Easy)
  - "⭐⭐ 보통" (Medium)
  - "⭐⭐⭐ 어려움" (Hard)
- Each option shows stars + label
- Stars visually indicate difficulty level

#### 11.3 Reset Difficulty Filter

**Steps**:
1. Select difficulty "⭐⭐ 보통"
2. Verify filtered results
3. Select "전체" from dropdown

**Expected Results**:
- URL updates to /
- All recipes display
- Difficulty filter badge disappears

---

### 12. Time Range Filter

**Test ID**: TC-012
**Priority**: Medium
**Prerequisites**: Recipes with varying prep + cook times

#### 12.1 Filter by Time Range - Under 30 Minutes

**Steps**:
1. Ensure recipes exist:
   - Recipe A: prepTime=10, cookTime=15 (total: 25)
   - Recipe B: prepTime=20, cookTime=25 (total: 45)
   - Recipe C: prepTime=30, cookTime=35 (total: 65)
2. Navigate to http://localhost:3000
3. Locate "조리 시간" dropdown
4. Select "30분 이내"

**Expected Results**:
- URL updates to: /?timeRange=under30
- Only Recipe A displays (total time ≤ 30)
- Recipes B and C hidden
- Active filter badge shows: "⏱️ 30분 이내"

#### 12.2 Filter by Time Range - 30-60 Minutes

**Steps**:
1. Select "30-60분" from time range dropdown

**Expected Results**:
- URL updates to: /?timeRange=30to60
- Only Recipe B displays (30 ≤ total time ≤ 60)
- Recipes A and C hidden
- Active filter badge shows: "⏱️ 30-60분"

#### 12.3 Filter by Time Range - Over 60 Minutes

**Steps**:
1. Select "60분 이상" from time range dropdown

**Expected Results**:
- URL updates to: /?timeRange=over60
- Only Recipe C displays (total time > 60)
- Recipes A and B hidden
- Active filter badge shows: "⏱️ 60분 이상"

#### 12.4 Time Range Options

**Steps**:
1. Click time range dropdown

**Expected Results**:
- Dropdown shows:
  - "전체" (All)
  - "30분 이내"
  - "30-60분"
  - "60분 이상"
- Options in logical order

---

### 13. Favorite Toggle

**Test ID**: TC-013
**Priority**: High
**Prerequisites**: At least 2 recipes exist

#### 13.1 Mark Recipe as Favorite from Card

**Steps**:
1. Navigate to http://localhost:3000
2. Locate a recipe card with empty star (☆)
3. Click the star button (top-right corner of card image)

**Expected Results**:
- Star immediately changes to filled (⭐)
- No page navigation occurs
- Recipe card remains at same position
- Database updated (isFavorite = true)
- No error messages

#### 13.2 Remove from Favorites

**Steps**:
1. Locate a recipe card with filled star (⭐)
2. Click the star button

**Expected Results**:
- Star immediately changes to empty (☆)
- Recipe remains in list
- Database updated (isFavorite = false)
- No navigation or reload

#### 13.3 Favorite Click Does Not Navigate

**Steps**:
1. Click star button on a recipe card
2. Observe behavior

**Expected Results**:
- Star toggles state
- Recipe detail page does NOT open
- Click event does not propagate to card link
- User remains on home page

#### 13.4 Favorite Status in Detail View

**Steps**:
1. Mark a recipe as favorite (⭐)
2. Click on the recipe card to open detail view
3. Observe header section

**Expected Results**:
- Recipe title displayed
- Filled star (⭐) appears next to title
- Star positioned at top-right of title area
- Non-favorited recipes show no star in detail view

#### 13.5 Favorite Toggle Multiple Recipes

**Steps**:
1. Toggle favorite on Recipe A (☆ → ⭐)
2. Toggle favorite on Recipe B (☆ → ⭐)
3. Toggle Recipe A again (⭐ → ☆)
4. Verify Recipe B still favorited (⭐)

**Expected Results**:
- Each recipe maintains independent favorite state
- Toggling one does not affect others
- All changes persist correctly

---

### 14. Favorites-Only Filter

**Test ID**: TC-014
**Priority**: High
**Prerequisites**: Multiple recipes, some favorited, some not

#### 14.1 Enable Favorites Filter

**Steps**:
1. Ensure database has:
   - 2 recipes with isFavorite = true
   - 3 recipes with isFavorite = false
2. Navigate to http://localhost:3000
3. Locate "즐겨찾기만 보기" button in filter bar
4. Click the button

**Expected Results**:
- Button style changes to filled/primary (was outline)
- Button star changes: ☆ → ⭐
- URL updates to: /?favoritesOnly=true
- Only 2 favorited recipes display
- Non-favorited recipes hidden
- Active filter badge shows: "⭐ 즐겨찾기"
- "초기화" button appears

#### 14.2 Disable Favorites Filter

**Steps**:
1. Enable favorites filter (as above)
2. Click "즐겨찾기만 보기" button again

**Expected Results**:
- Button style changes to outline
- Button star changes: ⭐ → ☆
- URL updates to / (favoritesOnly parameter removed)
- All 5 recipes display again
- Filter badge disappears

#### 14.3 Favorites Filter with No Favorites

**Steps**:
1. Ensure no recipes are favorited
2. Click "즐겨찾기만 보기" button

**Expected Results**:
- Button activates
- URL updates to: /?favoritesOnly=true
- Empty state displays: "레시피가 없습니다"
- No recipe cards visible
- Filter can be disabled to show all recipes again

---

### 15. Combined Filters

**Test ID**: TC-015
**Priority**: Critical
**Prerequisites**: Diverse recipe dataset

#### 15.1 Search + Category Filter

**Steps**:
1. Type "김치" in search box
2. Wait 300ms for URL update
3. Select category "🍜 한식" from dropdown

**Expected Results**:
- URL updates to: /?search=김치&category=korean
- Results show recipes matching BOTH filters:
  - Title/description/ingredients contain "김치" AND
  - Category is "korean"
- Active filter badges show:
  - "검색: 김치"
  - "🍜 한식"
- "초기화" button visible

#### 15.2 Category + Difficulty Filter

**Steps**:
1. Select category "🍝 양식"
2. Select difficulty "⭐⭐⭐ 어려움"

**Expected Results**:
- URL: /?category=western&difficulty=hard
- Results show recipes matching BOTH:
  - Category = western AND
  - Difficulty = hard
- Both filter badges visible

#### 15.3 All Filters Combined

**Steps**:
1. Type "파스타" in search
2. Select category "🍝 양식"
3. Select difficulty "⭐⭐ 보통"
4. Select time range "30-60분"
5. Click "즐겨찾기만 보기"

**Expected Results**:
- URL: /?search=파스타&category=western&difficulty=medium&timeRange=30to60&favoritesOnly=true
- Results show recipes matching ALL filters (AND logic)
- All 5 filter badges displayed:
  - "검색: 파스타"
  - "🍝 양식"
  - "⭐⭐ 보통"
  - "⏱️ 30-60분"
  - "⭐ 즐겨찾기"
- "초기화" button visible

#### 15.4 Clear All Filters

**Steps**:
1. Apply multiple filters (as in 15.3)
2. Click "초기화" button

**Expected Results**:
- URL updates to /
- All filters reset:
  - Search box empty
  - Category shows "전체"
  - Difficulty shows "전체"
  - Time range shows "전체"
  - Favorites button shows outline style with ☆
- All filter badges disappear
- "초기화" button disappears
- All recipes display

#### 15.5 Filter URL Shareability

**Steps**:
1. Apply multiple filters (e.g., search + category)
2. Copy URL from address bar
3. Send URL to another device/browser
4. Open URL

**Expected Results**:
- Page loads with all filters active
- Search box pre-filled
- Dropdowns show selected values
- Favorites button shows correct state
- Filtered results display immediately
- All active filter badges present

---

### 16. Responsive Design

**Test ID**: TC-016
**Priority**: Medium

#### 16.1 Mobile View (320px - 767px)

**Steps**:
1. Open browser DevTools
2. Set viewport to 375x667 (iPhone SE)
3. Navigate to http://localhost:3000

**Expected Results**:

**Layout**:
- Recipe cards: 1 column (full width)
- Filter bar: Single column layout
- Category/Difficulty/Time dropdowns: Stacked vertically
- Form dialog: Full width with proper margins

**Touch Targets**:
- All buttons minimum 44x44px
- Star button easily tappable
- Dropdown triggers large enough

**Readability**:
- Text properly sized
- No horizontal scroll
- Images scale correctly

#### 16.2 Tablet View (768px - 1023px)

**Steps**:
1. Set viewport to 768x1024 (iPad)
2. Navigate to app

**Expected Results**:
- Recipe cards: 2 columns
- Filter bar: Dropdowns in single row (3 columns)
- Dialog: Max width with centered positioning
- All content readable and accessible

#### 16.3 Desktop View (1024px+)

**Steps**:
1. Set viewport to 1440x900
2. Navigate to app

**Expected Results**:
- Recipe cards: 3 columns
- Filter bar: Compact layout
- Dialog: Max-width 672px (max-w-2xl)
- Optimal use of screen space
- Content centered with max-width container

---

### 17. Form Dialog Behavior

**Test ID**: TC-017
**Priority**: Medium

#### 17.1 Open and Close Dialog

**Steps**:
1. Click "+ 새 레시피" button
2. Verify dialog opens
3. Click "취소" button

**Expected Results**:
- Dialog opens with animation
- Page content dimmed behind dialog
- Dialog closes on "취소"
- Form data cleared
- No validation errors persist

#### 17.2 Click Outside to Close

**Steps**:
1. Click "+ 새 레시피" button
2. Click on dimmed area outside dialog

**Expected Results**:
- Dialog closes
- Form data cleared
- User returns to home page

#### 17.3 Dialog with Unsaved Changes

**Steps**:
1. Click "+ 새 레시피"
2. Fill in some data (e.g., title)
3. Click "취소" or click outside

**Expected Results**:
- Dialog closes (no confirmation prompt)
- Data discarded
- Next time dialog opens, form is reset/blank

#### 17.4 Dialog Scroll Behavior

**Steps**:
1. Click "+ 새 레시피"
2. Add 10 ingredients and 10 instructions
3. Observe dialog height

**Expected Results**:
- Dialog max height: 90vh
- Internal scroll when content exceeds height
- Header and footer remain visible (sticky)
- Smooth scrolling within dialog
- Page behind dialog does not scroll

---

### 18. Image Handling

**Test ID**: TC-018
**Priority**: Low

#### 18.1 Recipe with Valid Image URL

**Steps**:
1. Create recipe with valid image URL
2. View recipe card and detail page

**Expected Results**:
- Card: Image displays in 192px height area
- Detail: Image displays in 256px/384px height area
- Image loads with proper aspect ratio (object-cover)
- Image optimized by Next.js Image component

#### 18.2 Recipe with Invalid Image URL

**Steps**:
1. Create recipe with invalid URL: "https://invalid-url.com/404.jpg"
2. View recipe card

**Expected Results**:
- Image fails to load
- Fallback displays: Category icon in center
- No broken image icon visible
- Graceful degradation

#### 18.3 Recipe with No Image URL

**Steps**:
1. Create recipe without image URL (leave field empty)
2. View recipe card

**Expected Results**:
- No Image component rendered
- Category icon displays centered in 192px area
- Icon size: 4xl (text-4xl)
- Clean fallback appearance

---

### 19. Error Handling

**Test ID**: TC-019
**Priority**: Medium

#### 19.1 Server Action Failure - Create Recipe

**Steps**:
1. Simulate database connection failure (stop PostgreSQL)
2. Attempt to create recipe
3. Fill all required fields
4. Click "추가"

**Expected Results**:
- Error message displays in form
- Dialog remains open
- Form data preserved
- User-friendly error message shown
- Button re-enabled for retry

#### 19.2 Server Action Failure - Delete Recipe

**Steps**:
1. Simulate database issue
2. Attempt to delete recipe
3. Click "삭제" in confirmation

**Expected Results**:
- Alert message displays error
- Recipe remains in list
- Confirmation dialog closes
- User can retry deletion

#### 19.3 Network Failure Recovery

**Steps**:
1. Open DevTools Network tab
2. Set throttling to "Offline"
3. Attempt to create recipe

**Expected Results**:
- Operation fails gracefully
- Error message displays
- No crash or hang
- When network restored, user can retry

---

### 20. Database Integration

**Test ID**: TC-020
**Priority**: High
**Prerequisites**: Access to Drizzle Studio or database client

#### 20.1 CASCADE Delete Verification

**Steps**:
1. Create recipe with 3 ingredients and 3 instructions
2. Note recipe ID
3. Delete recipe via UI
4. Open Drizzle Studio (npx drizzle-kit studio)
5. Check ingredients table
6. Check instructions table

**Expected Results**:
- Recipe deleted from recipes table
- All 3 ingredients automatically deleted
- All 3 instructions automatically deleted
- No orphaned records with deleted recipe's ID
- Other recipes' data unaffected

#### 20.2 Ingredient Order Persistence

**Steps**:
1. Create recipe with ingredients in specific order:
   - Position 0: "양파"
   - Position 1: "마늘"
   - Position 2: "고추"
2. Save recipe
3. Query ingredients table
4. View recipe detail page

**Expected Results**:
- Database: Ingredients have order field: 0, 1, 2
- UI: Ingredients display in correct order
- Order preserved through edit operations

#### 20.3 Instruction Step Numbering

**Steps**:
1. Create recipe with 3 instructions
2. Query instructions table
3. View recipe detail page

**Expected Results**:
- Database: Instructions have step field: 1, 2, 3
- UI: Instructions display with correct numbers
- Step numbers auto-increment from 1

#### 20.4 UpdatedAt Timestamp

**Steps**:
1. Create recipe, note createdAt and updatedAt
2. Wait 5 seconds
3. Edit recipe (change title)
4. Query recipe record

**Expected Results**:
- createdAt: unchanged
- updatedAt: updated to current timestamp
- Timestamps accurate to second
- Detail page shows both dates when different

---

## Test Data Setup

### Recommended Test Dataset

For comprehensive testing, create the following recipes:

**Recipe 1: "김치찌개"**
- Category: korean
- Difficulty: easy
- PrepTime: 10, CookTime: 20, Servings: 2
- Ingredients: 김치(200g), 돼지고기(100g), 두부(1/2모)
- Instructions: 3 steps
- Favorite: false

**Recipe 2: "스파게티 카르보나라"**
- Category: western
- Difficulty: medium
- PrepTime: 15, CookTime: 20, Servings: 2
- Ingredients: 스파게티(200g), 베이컨(100g), 달걀(2개), 치즈(50g)
- Instructions: 4 steps
- Favorite: true

**Recipe 3: "마파두부"**
- Category: chinese
- Difficulty: hard
- PrepTime: 20, CookTime: 25, Servings: 3
- Ingredients: 두부(1모), 돼지고기(150g), 고추기름(2T), 마늘(5쪽)
- Instructions: 5 steps
- Favorite: false

**Recipe 4: "팬케이크"**
- Category: dessert
- Difficulty: easy
- PrepTime: 5, CookTime: 15, Servings: 2
- Ingredients: 밀가루(200g), 달걀(2개), 우유(150ml), 설탕(2T)
- Instructions: 3 steps
- Favorite: true

**Recipe 5: "연어 샐러드"**
- Category: western
- Difficulty: easy
- PrepTime: 15, CookTime: 10, Servings: 1
- Ingredients: 연어(100g), 양상추(100g), 방울토마토(5개)
- Instructions: 2 steps
- Favorite: false

---

## Test Execution Notes

### Testing Order

1. **Smoke Tests** (Priority: Critical)
   - TC-001: Recipe Creation - Basic Flow
   - TC-005: Recipe List View
   - TC-006: Recipe Detail View
   - TC-007: Recipe Editing
   - TC-008: Recipe Deletion

2. **Core Features** (Priority: High)
   - TC-002: Dynamic Fields
   - TC-003: Validation
   - TC-009: Search
   - TC-010: Category Filter
   - TC-013: Favorites

3. **Extended Features** (Priority: Medium)
   - TC-011: Difficulty Filter
   - TC-012: Time Range Filter
   - TC-015: Combined Filters
   - TC-016: Responsive Design

4. **Edge Cases** (Priority: Low)
   - TC-004: Duplicate Prevention
   - TC-017: Dialog Behavior
   - TC-018: Image Handling
   - TC-019: Error Handling

### Pre-test Checklist

- [ ] PostgreSQL database running
- [ ] Application running on http://localhost:3000
- [ ] Database in clean state OR with known test data
- [ ] Browser DevTools available (for responsive testing)
- [ ] Network throttling capable (for network failure tests)

### Post-test Checklist

- [ ] Database state verified (no orphaned records)
- [ ] All created test data documented
- [ ] Screenshots captured for key scenarios
- [ ] Performance issues noted (slow queries, etc.)
- [ ] Bugs logged with reproduction steps

---

## Success Criteria

All test scenarios must pass with:
- No critical errors
- No data loss
- No UI freezing or crashes
- Proper error messages for all validations
- Database integrity maintained
- URL state correctly managed
- Responsive design functional across viewports

---

## Known Issues and Limitations

1. **Image URLs**: Invalid URLs show category icon fallback (expected behavior)
2. **Debounce Delay**: 300ms delay in search/filter updates (intentional)
3. **Browser Extensions**: May cause hydration warnings (ignore if Testim/React DevTools installed)
4. **Port Availability**: Server may auto-switch to port 3001 if 3000 occupied

---

**Test Plan Version**: 1.0
**Last Updated**: 2026-01-11
**Created by**: Claude Code AI
**Application Version**: Production Ready (6 phases completed)
