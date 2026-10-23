# রান্নাবান্না (Rannabanna) V2 মডিউলার এপিআই ডকুমেন্টেশন

রান্নাবান্না অ্যাপ্লিকেশনের মোবাইল ক্লায়েন্টের জন্য একটি আধুনিক, মডিউলার এবং **অফলাইন-ফার্স্ট (Offline-First)** ভি২ (V2) ব্যাকএন্ড এপিআই তৈরি করা হয়েছে। 

এই ডকুমেন্টেশনে V2 এপিআই-এর প্রতিটি এন্ডপয়েন্ট, অফলাইন ডেটা সিঙ্ক্রোনাইজেশন কৌশল, গিটহাব ইমেজ হোস্টিং ও সেন্ট্রালাইজড ইউআরএল রেজলভার, ডিভাইস-ভিত্তিক রেটিং সিস্টেম, অ্যাডমিন ভেরিফিকেশন এবং টেস্ট করার সম্পূর্ণ নির্দেশিকা উল্লেখ করা হলো।

---

## সূচিপত্র
1. [আর্কিটেকচার ও মূল বৈশিষ্ট্য](#১-আর্কিটেকচার-ও-মূল-বৈশিষ্ট্য)
2. [Postman দিয়ে টেস্ট করার নিয়ম](#২-postman-দিয়ে-টেস্ট-করার-নিয়ম)
3. [সিঙ্ক্রোনাইজেশন এপিআই (Sync APIs)](#৩-সিঙ্ক্রোনাইজেশন-এপিআই-sync-apis)
4. [রেসিপি এপিআই (Recipes APIs)](#৪-রেসিপি-এপিআই-recipes-apis)
5. [উপকরণ এপিআই (Ingredients APIs)](#৫-উপকরণ-এপিআই-ingredients-apis)
6. [অ্যানোনিমাস ডিভাইস রেটিং (Anonymous Ratings)](#৬-অ্যানোনিমাস-ডিভাইস-রেটিং-anonymous-ratings)
7. [অ্যাডমিন রেসিপি ভেরিফিকেশন (Admin Verification)](#৭-অ্যাডমিন-রেসিপি-ভেরিফিকেশন-admin-verification)
8. [গিটহাব ইমেজ হোস্টিং ও ইউআরএল রেজলভার (GitHub Image Assets)](#৮-গিটহাব-ইমেজ-হোস্টিং-ও-ইউআরএল-রেজলভার)
9. [স্ট্যান্ডার্ড রেসপন্স ও এরর ফরম্যাট](#৯-স্ট্যান্ডার্ড-রেসপন্স-ও-এরর-ফরম্যাট)
10. [ডেটাবেজ মাইগ্রেশন স্ক্রিপ্ট](#১০-ডেটাবেজ-মাইগ্রেশন-স্ক্রিপ্ট)

---

## ১. আর্কিটেকচার ও মূল বৈশিষ্ট্য

- **অফলাইন-ফার্স্ট মোবাইল ফ্রেন্ডলি**: মোবাইল অ্যাপ প্রথমবার ওপেন হওয়ার সময় এক কলেই সম্পূর্ণ ডেটাবেজ স্ন্যাপশট ডাউনলোড করে লোকাল ডেটাবেজে (যেমন SQLite / WatermelonDB) সেভ করে নিতে পারে।
- **ডিটারমিনিস্টিক ইনক্রিমেন্টাল সিঙ্ক**: টাইমস্ট্যাম্পের ওপর নির্ভর না করে মনোটোনিক সিকোয়েন্স নম্বর (`seq`) দিয়ে গঠিত `cursor` ব্যবহার করা হয়েছে। ফলে নেটওয়ার্ক ড্রপ বা ক্লক-স্কিউ হলেও কোনো পরিবর্তন মিস হয় না।
- **টুম্বস্টোন (Tombstones) সাপোর্ট**: কোনো রেসিপি বা উপাদান মুছে ফেলা হলে তা `operation: "delete"` হিসেবে সিঙ্ক ফিডে চলে আসে, ফলে মোবাইল অ্যাপ থেকে অফলাইন স্টোরেজের পুরনো ডেটা স্বয়ংক্রিয়ভাবে মুছে যায়।
- **লোকাল ফিল্টারিং ফ্রেন্ডলি**: রেসিপি এবং উপকরণের সম্পর্কগুলোকে ফ্ল্যাট রিলেশনাল অ্যারে (`recipeIngredients`) হিসেবে পাঠানো হয়। ইউজার উপাদান সিলেক্ট করার সাথে সাথে অ্যাপের ভেতর কোনো সার্ভার কল ছাড়াই অফলাইনে রেসিপি ফিল্টার হয়ে যায়।
- **অ্যাকাউন্টবিহীন অ্যানোনিমাস রেটিং**: ইউজার লগইন ছাড়াও ডিভাইসের `installationId` দিয়ে রেটিং ১-৫ জমা দিতে পারে। সার্ভারে স্বয়ংক্রিয়ভাবে রেটিং কাউন্ট ও এভারেজ হিসেব হয় এবং তা স্বয়ংক্রিয়ভাবে সিঙ্ক ফিডে যুক্ত হয়।
- **সেন্ট্রালাইজড ইমেজ রেজলভার**: মঙ্গোডিবিতে সম্পূর্ণ ইউআরএল সেভ না করে শুধু আপেক্ষিক ইমেজ কি (যেমন `"/image/recipe/egg-curry.png"`) সেভ করা হয়। রানটাইমে কনফিগারযোগ্য `IMAGE_BASE_URL` দিয়ে পূর্ণ পাবলিক ইউআরএল তৈরি হয়।
- **সম্পূর্ণ V1 সামঞ্জস্যতা (Backward Compatibility)**: বিদ্যমান V1 এপিআই (`/get-all-ingrediants`, `/get-recipes`, `/suggest` ইত্যাদি) পুরোপুরি অপরিবর্তিত রাখা হয়েছে। V1-এর মাধ্যমে তৈরি হওয়া AI রেসিপিগুলোও V2 সিঙ্ক ফিডে স্বয়ংক্রিয়ভাবে চলে আসে।

---

## ২. Postman দিয়ে টেস্ট করার নিয়ম

পোস্টম্যান দিয়ে সরাসরি টেস্ট করার জন্য রেডিমেড কালেকশন ফাইল সংযুক্ত করা হয়েছে:
- ফাইল লোকেশন: [`server/doc/postman_collection.json`](file:///home/abdullah/MyProject/recipeon-monorepo/server/doc/postman_collection.json) অথবা রুট ডিরেক্টরির [`server/postman_collection.json`](file:///home/abdullah/MyProject/recipeon-monorepo/server/postman_collection.json)।

### ইমপোর্ট ও কনফিগারেশন:
1. Postman ওপেন করে **Import** বাটনে ক্লিক করুন এবং `postman_collection.json` সিলেক্ট করুন।
2. কালেকশনের **Variables** ট্যাবে গিয়ে নিচের ভেরিয়েবলগুলো দেখে নিন:
   - `baseUrl`: `http://localhost:8787` (অথবা প্রোডাকশন ইউআরএল)
   - `adminKey`: `secret-admin-key-777` (অ্যাডমিন এন্ডপয়েন্টের জন্য)
   - `installationId`: `device-uuid-test-12345678` (রেটিং টেস্ট করার জন্য)
   - `cursor`: সিঙ্ক থেকে প্রাপ্ত কার্সার স্ট্রিং

---

## ৩. সিঙ্ক্রোনাইজেশন এপিআই (Sync APIs)

### ৩.১. ইনিশিয়াল বুটস্ট্র্যাপ (Initial Bootstrap)
মোবাইল অ্যাপ প্রথম ইনস্টলেশনের পর এই এন্ডপয়েন্ট কল করে প্রাথমিক সম্পূর্ণ ডেটাসেট নামিয়ে নেয়।

- **মেথড ও পাথ**: `GET /api/v2/sync/bootstrap`
- **কোয়েরি প্যারামিটার (ঐচ্ছিক)**:
  - `page`: পৃষ্ঠা নম্বর (যেমন `?page=1`)
  - `limit`: রেসিপি চাঙ্ক সাইজ (যেমন `?limit=50`, সর্বোচ্চ ২০০)
- **রেসপন্স (HTTP 200)**:
```json
{
  "success": true,
  "data": {
    "recipes": [
      {
        "id": "dimer-jhol",
        "slug": "dimer-jhol",
        "nameBn": "আলু দিয়ে ডিমের ঝোল",
        "nameEn": "Egg Curry with Potato",
        "sourceType": "manual",
        "isVerified": false,
        "averageRating": 4.5,
        "ratingCount": 12,
        "image": "/image/recipe/egg-curry.png",
        "imageUrl": "https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/recipe/egg-curry.png",
        "ingredients": [
          {
            "ingredientId": "egg",
            "ingredientSlug": "egg",
            "nameBn": "ডিম",
            "nameEn": "Egg",
            "qtyBn": "৪টি",
            "optional": false,
            "staple": false,
            "image": "/image/egg/egg.png",
            "imageUrl": "https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/egg/egg.png"
          }
        ],
        "stepsBn": ["ডিম ভেজে নিন...", "মসলা কষিয়ে রান্না করুন..."],
        "tipsBn": "ডিম হালকা ভাজলে ভেতরের স্বাদ অক্ষুণ্ণ থাকে।",
        "videoUrl": "https://www.youtube.com/results?search_query=...",
        "createdAt": "2026-10-23T14:00:00.000Z",
        "updatedAt": "2026-10-23T14:30:00.000Z"
      }
    ],
    "ingredients": [
      {
        "id": "egg",
        "slug": "egg",
        "nameBn": "ডিম",
        "nameEn": "Egg",
        "category": "meat_egg",
        "image": "/image/egg/egg.png",
        "imageUrl": "https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/egg/egg.png",
        "emoji": "🥚",
        "staple": false
      }
    ],
    "categories": [
      { "id": "meat_egg", "name": "meat_egg", "count": 3 },
      { "id": "vegetable", "name": "vegetable", "count": 6 }
    ],
    "recipeIngredients": [
      {
        "recipeId": "dimer-jhol",
        "ingredientId": "egg",
        "qtyBn": "৪টি",
        "optional": false,
        "staple": false
      }
    ],
    "metadata": {
      "cursor": "eyJzZXEiOjEwLCJ2IjoyLCJ0IjoxNzI5Njk2ODAwMDAwfQ",
      "serverTime": "2026-10-23T15:20:00.000Z",
      "totalRecipes": 2,
      "totalIngredients": 20,
      "schemaVersion": 2,
      "isComplete": true,
      "nextPage": null
    }
  }
}
```

> [!TIP]
> `metadata.cursor` ফিল্ডে থাকা টোকেনটি লোকাল স্টোরেজে সেভ করে রাখুন। পরবর্তীতে নতুন পরিবর্তন জানার জন্য এটি ইনক্রিমেন্টাল সিঙ্কে পাঠানো হবে। পেজিনেশন থাকলে `isComplete: false` এবং `nextPage` থাকবে।

---

### ৩.২. ইনক্রিমেন্টাল চেঞ্জেস ফিড (Incremental Changes)
পূর্ববর্তী কার্সারের পর থেকে যে যে রেসিপি বা উপাদানে পরিবর্তন হয়েছে কেবল সেই পরিবর্তনগুলো রিটার্ন করে।

- **মেথড ও পাথ**: `GET /api/v2/sync/changes?cursor={cursor}&limit=50`
- **কোয়েরি প্যারামিটার**:
  - `cursor`: বুটস্ট্র্যাপ বা পূর্ববর্তী সিঙ্ক রেসপন্স থেকে পাওয়া বেস৬৪ইউআরএল টোকেন। খালি রাখলে শুরু থেকে পরিবর্তন আসে।
  - `limit`: একবারে কয়টি পরিবর্তন আনা হবে (ডিফল্ট: ৫০, সর্বোচ্চ: ২০০)।
- **রেসপন্স (HTTP 200)**:
```json
{
  "success": true,
  "data": {
    "changes": [
      {
        "seq": 11,
        "entityType": "recipe",
        "entityId": "dimer-jhol",
        "operation": "update",
        "data": {
          "averageRating": 4.6,
          "ratingCount": 13,
          "updatedAt": "2026-10-23T15:25:00.000Z"
        },
        "timestamp": "2026-10-23T15:25:00.000Z"
      },
      {
        "seq": 12,
        "entityType": "recipe",
        "entityId": "old-deprecated-recipe",
        "operation": "delete",
        "data": {
          "deletedAt": "2026-10-23T15:26:00.000Z"
        },
        "timestamp": "2026-10-23T15:26:00.000Z"
      }
    ],
    "nextCursor": "eyJzZXEiOjEyLCJ2IjoyLCJ0IjoxNzI5Njk2ODAwMDAwfQ",
    "hasMore": false,
    "serverTime": "2026-10-23T15:26:01.000Z"
  }
}
```

### ৩.৩. মেয়াদোত্তীর্ণ কার্সার সংকেত (Expired Cursor Handling)
যদি কোনো ক্লায়েন্টের কার্সার ৩০ দিনের বেশি পুরনো হয় অথবা সার্ভারের হিস্ট্রি থেকে পার্জ হয়ে যায়, তবে সার্ভার **HTTP 410 (Gone)** প্রদান করে এবং ফ্রেশ বুটস্ট্র্যাপ করার স্পষ্ট নির্দেশ দেয়:
```json
{
  "success": false,
  "error": {
    "code": "cursor_expired",
    "message": "Cursor has expired. A fresh bootstrap sync is required.",
    "requiresBootstrap": true
  }
}
```

---

## ৪. রেসিপি এপিআই (Recipes APIs)

### ৪.১. রেসিপি তালিকা (List Recipes)
- **মেথড ও পাথ**: `GET /api/v2/recipes`
- **কোয়েরি ফিল্টারস**:
  - `page`: পৃষ্ঠা নম্বর (ডিফল্ট: 1)
  - `limit`: প্রতি পৃষ্ঠার রেসিপি সংখ্যা (ডিফল্ট: 20, সর্বোচ্চ: 100)
  - `search` / `q`: বাংলা বা ইংরেজি নাম বা স্লাগ দিয়ে সার্চ
  - `sourceType`: `'manual'`, `'ai'`, অথবা `'all'` (ডিফল্ট: all)
  - `isVerified`: `'true'`, `'false'`, অথবা `'all'` (ডিফল্ট: all)
  - `sortBy`: `'name'`, `'time'`, `'rating'`, `'createdAt'`, `'difficulty'` (ডিফল্ট: name)
  - `sortOrder`: `'asc'` বা `'desc'`
  - `ingredients`: উপাদান দিয়ে ফিল্টার (যেমন: `?ingredients=potato,egg`)
- **রেসপন্স (HTTP 200)**:
```json
{
  "success": true,
  "data": [
    {
      "id": "dimer-jhol",
      "slug": "dimer-jhol",
      "nameBn": "আলু দিয়ে ডিমের ঝোল",
      "nameEn": "Egg Curry with Potato",
      "sourceType": "manual",
      "isVerified": false,
      "averageRating": 4.5,
      "ratingCount": 12,
      "image": "/image/recipe/egg-curry.png",
      "imageUrl": "https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/recipe/egg-curry.png",
      "createdAt": "2026-10-23T14:00:00.000Z",
      "updatedAt": "2026-10-23T14:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### ৪.২. নির্দিষ্ট রেসিপির বিস্তারিত (Recipe Details)
- **মেথড ও পাথ**: `GET /api/v2/recipes/:id` (যেমন: `/api/v2/recipes/dimer-jhol`)
- **রেসপন্স**: সম্পূর্ণ রেসিপি অবজেক্ট ও উপাদানের বিস্তারিত তথ্য।
- রেসিপি না পাওয়া গেলে **HTTP 404** (`recipe_not_found`) রিটার্ন করে।

---

## ৫. উপকরণ এপিআই (Ingredients APIs)

### ৫.১. উপকরণ তালিকা (List Ingredients)
- **মেথড ও পাথ**: `GET /api/v2/ingredients`
- **কোয়েরি প্যারামিটার**:
  - `page`: পৃষ্ঠা নম্বর
  - `limit`: আইটেম সংখ্যা (ডিফল্ট: 50, সর্বোচ্চ: 200)
  - `paginate`: `false` দিলে পেজিনেশন ছাড়া সম্পূর্ণ তালিকা অ্যারে হিসেবে আসে (`?paginate=false`)
  - `category`: ক্যাটাগরি ফিল্টার (যেমন: `vegetable`, `fish`, `meat_egg`, `staple`)
  - `staple`: নিত্যপ্রয়োজনীয় মসলা ফিল্টার (`true`, `false`, `all`)
  - `sortBy`: `'category'`, `'nameBn'`, `'nameEn'`
  - `sortOrder`: `'asc'`, `'desc'`

### ৫.২. একক উপকরণের তথ্য (Ingredient Details)
- **মেথড ও পাথ**: `GET /api/v2/ingredients/:id` (যেমন: `/api/v2/ingredients/potato`)
- **রেসপন্স**:
```json
{
  "success": true,
  "data": {
    "ingredient": {
      "id": "potato",
      "slug": "potato",
      "nameBn": "আলু",
      "nameEn": "Potato",
      "category": "vegetable",
      "image": "/image/vegetable/potato.png",
      "imageUrl": "https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/vegetable/potato.png",
      "emoji": "🥔",
      "staple": false
    },
    "usedInRecipesCount": 18
  }
}
```

---

## ৬. অ্যানোনিমাস ডিভাইস রেটিং (Anonymous Ratings)

লগইন ছাড়াও প্রতিটি মোবাইল ডিভাইস থেকে নির্দিষ্ট রেসিপিতে ১ থেকে ৫ পর্যন্ত রেটিং দেওয়া যায়। একটি ডিভাইস থেকে পুনরায় রেটিং দিলে পূর্ববর্তী রেটিং আপডেট হয়।

> [!NOTE]
> **ডিভাইস রেটিং বনাম মানব ব্যবহারকারী সংক্রান্ত সতর্কতা**: এই রেটিং ব্যবস্থা মোবাইল ডিভাইসের `installationId`-এর ওপর নির্ভরশীল। ব্যবহারকারী অ্যাপ ডেটা ক্লিয়ার করলে, অ্যাপ আনইনস্টল করে পুনরায় ইনস্টল করলে অথবা ভিন্ন ডিভাইস ব্যবহার করলে একটি নতুন আইডেন্টিটি তৈরি হতে পারে।

### ৬.১. রেটিং প্রদান / আপডেট
- **মেথড ও পাথ**: `PUT /api/v2/recipes/:id/ratings/me`
- **হেডার (ঐচ্ছিক কিন্তু বাঞ্ছনীয়)**: `x-installation-id: <device-unique-id>`
- **বডি (JSON)**:
```json
{
  "rating": 5,
  "installationId": "8f4e2c81-8b01-447a-8fbd-197935fa7c09"
}
```
- **ভ্যালিডেশন নিয়ম**:
  - `rating`: ১ থেকে ৫ পর্যন্ত পূর্ণসংখ্যা (Integer)।
  - `installationId`: ৮ থেকে ১২৮ ক্যারেক্টারের ইউনিক ডিভাইস আইডি।
  - রেট লিমিট: প্রতি মিনিটে সর্বোচ্চ ৩০ বার রেটিং কল করা যাবে।
- **রেসপন্স (HTTP 200)**:
```json
{
  "success": true,
  "data": {
    "recipeId": "dimer-jhol",
    "installationId": "8f4e2c81-8b01-447a-8fbd-197935fa7c09",
    "rating": 5,
    "averageRating": 4.5,
    "ratingCount": 12,
    "updatedAt": "2026-10-23T15:20:00.000Z"
  }
}
```

### ৬.২. ডিভাইসের বর্তমান রেটিং চেক করা
- **মেথড ও পাথ**: `GET /api/v2/recipes/:id/ratings/me?installationId=...`
- এই ডিভাইসের পূর্বে দেওয়া রেটিং জানা যায়।

### ৬.৩. রেসিপির রেটিং সামারি (Rating Summary)
- **মেথড ও পাথ**: `GET /api/v2/recipes/:id/ratings/summary?installationId=...`
- **হেডার (ঐচ্ছিক)**: `x-installation-id: <device-unique-id>`
- **রেসপন্স (HTTP 200)**:
```json
{
  "success": true,
  "data": {
    "recipeId": "dimer-jhol",
    "averageRating": 4.5,
    "ratingCount": 12,
    "myRating": 5,
    "userRating": 5,
    "updatedAt": "2026-10-23T15:20:00.000Z"
  }
}
```

---

## ৭. অ্যাডমিন রেসিপি ভেরিফিকেশন (Admin Verification)

শুধুমাত্র অনুমোদিত অ্যাডমিনিস্ট্রেটর কোনো রেসিপিকে বিশ্বস্ত বা পরীক্ষিত (`isVerified: true`) হিসেবে চিহ্নিত করতে পারেন। ম্যানুয়াল বা AI-জেনারেটেড উভয় রেসিপিই তৈরির সময় ডিফল্টভাবে আনভেরিফাইড (`isVerified: false`) থাকে।

- **মেথড ও পাথ**: `PATCH /api/v2/admin/recipes/:id/verification`
- **অথরাইজেশন হেডার**:
  - `x-admin-key: <ADMIN_API_KEY>` অথবা `Authorization: Bearer <ADMIN_API_KEY>`
- **রিকোয়েস্ট বডি**:
```json
{
  "isVerified": true
}
```
- **সিকিউরিটি ও ফেইল-সেফ বিহেভিয়ার**:
  - সার্ভারের `.env`-এ যদি `ADMIN_API_KEY` কনফিগার করা না থাকে, তাহলে এন্ডপয়েন্টটি সুরক্ষিত রাখতে সরাসরি **HTTP 503** (`admin_auth_not_configured`) প্রদান করবে। কোনো অবস্থাতেই আনপ্রটেক্টেড অবস্থায় ভেরিফিকেশন পরিবর্তন করা সম্ভব নয়।
  - ভুল কি দিলে **HTTP 401** (`unauthorized`) রিটার্ন করবে।
- **রেসপন্স (HTTP 200)**:
```json
{
  "success": true,
  "data": {
    "id": "dimer-jhol",
    "slug": "dimer-jhol",
    "isVerified": true,
    "updatedAt": "2026-10-23T15:21:00.000Z"
  }
}
```

---

## ৮. গিটহাব ইমেজ হোস্টিং ও ইউআরএল রেজলভার

রান্নাবান্নার পাবলিক ইমেজ অ্যাসেটগুলো একটি নির্দিষ্ট গিটহাব রিপোজিটরিতে রাখা হয় (যেমন `rannabanna-assets`)।

### অ্যাসেট ডিরেক্টরি লেআউট:
```text
rannabanna-assets/
  image/
    egg/
      egg.png
      egg-boiled.png
    vegetable/
      potato.png
      onion.png
      tomato.png
    fish/
      hilsa.png
      rui.png
    meat/
      chicken.png
      beef.png
    ingredient/
      rice.png
      lentil.png
    recipe/
      egg-curry.png
      aloo-bhorta.png
    category/
      fish.png
      vegetable.png
```

### ইমেজ কি (Image Key) নিয়মাবলী:
1. **মঙ্গোডিবিতে শুধুমাত্র রিলেটিভ কি সংরক্ষণ**: মঙ্গোডিবি ডকুমেন্টে কখনই সম্পূর্ণ গিটহাব ইউআরএল সেভ করা হয় না। শুধুমাত্র রিলেটিভ কি সেভ থাকে, যেমন `"/image/egg/egg.png"`।
2. **ভ্যালিডেশন ও সিকিউরিটি**:
   - প্রোটোকল ইউআরএল (`http://`, `https://`, `//`) কঠোরভাবে ব্লক করা হয়।
   - পাথ ট্রাভার্সাল (`..`, `/../`) নিষিদ্ধ।
   - কোয়েরি স্ট্রিং (`?`) এবং হ্যাশ ফ্র্যাগমেন্ট (`#`) নিষিদ্ধ।
3. **সেন্ট্রালাইজড ইউআরএল রেজলভার**:
   - রানটাইমে সার্ভারের `.env`-এ থাকা `IMAGE_BASE_URL` ব্যবহার করে রেজলভ করা হয়:
   ```env
   IMAGE_BASE_URL=https://raw.githubusercontent.com/OWNER/rannabanna-assets/main
   ```
   - উদাহরণ: কি `"/image/recipe/egg-curry.png"` রেজলভ হয়ে হবে:
     `https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/recipe/egg-curry.png`
   - ভবিষ্যতে Cloudflare R2 বা নিজস্ব CDN-এ পরিবর্তন করতে চাইলে ডেটাবেজের কোনো রেকর্ড পরিবর্তন না করে শুধু `IMAGE_BASE_URL` বদলালেই কাজ করবে।

---

## ৯. স্ট্যান্ডার্ড রেসপন্স ও এরর ফরম্যাট

V2 এপিআই-এর প্রতিটি রেসপন্স এবং এরর সুনির্দিষ্ট স্ট্যান্ডার্ড বজায় রাখে:

### সফল রেসপন্স:
```json
{
  "success": true,
  "data": { ... },
  "pagination": { ... }
}
```

### এরর রেসপন্স:
```json
{
  "success": false,
  "error": {
    "code": "validation_error",
    "message": "Invalid query parameters for recipes",
    "details": [
      {
        "field": "limit",
        "message": "Expected number, received string"
      }
    ]
  }
}
```

### প্রধান এরর কোডসমূহ:
| এরর কোড | HTTP স্ট্যাটাস | কারণ ও সমাধান |
| :--- | :--- | :--- |
| `validation_error` | 400 | ইনপুট বডি বা কোয়েরি প্যারাম ভ্যালিডেশনে ব্যর্থ |
| `invalid_cursor` | 400 | সিঙ্ক কার্সার টোকেনটি বিকৃত বা অবৈধ বেস৬৪ ফরম্যাট |
| `cursor_expired` | 410 | কার্সারের মেয়াদ শেষ বা হিস্ট্রি থেকে পার্জ হয়েছে (`requiresBootstrap: true`) |
| `invalid_installation_id` | 400 | ডিভাইস আইডি ৮ ক্যারেক্টারের কম অথবা অনুপযুক্ত |
| `recipe_not_found` | 404 | উক্ত আইডির রেসিপি খুঁজে পাওয়া যায়নি |
| `ingredient_not_found` | 404 | উক্ত আইডির উপাদান খুঁজে পাওয়া যায়নি |
| `unauthorized` | 401 | অ্যাডমিন কি অনুপস্থিত বা ভুল |
| `admin_auth_not_configured` | 503 | সার্ভারে `ADMIN_API_KEY` সেট করা নেই |
| `rate_limited` | 429 | নির্ধারিত সময়ের মধ্যে অতিরিক্ত রিকোয়েস্ট পাঠানো হয়েছে |

---

## ১০. ডেটাবেজ মাইগ্রেশন স্ক্রিপ্ট

MongoDB ডেটাবেজে নতুন ফিল্ডের ডিফল্ট ভ্যালু এবং অপটিমাইজড ইনডেক্স নিশ্চিত করার জন্য মাইগ্রেশন স্ক্রিপ্ট যুক্ত করা হয়েছে।

### স্ক্রিপ্ট রান করার নিয়ম:
```bash
# সার্ভার ডিরেক্টরিতে গিয়ে রান করুন
pnpm migrate:v2
```

### মাইগ্রেশন কী কী পরিবর্তন করে?
1. **নিরাপদ ও অ্যাডিটিভ (Safe & Additive)**: শুধুমাত্র যেসব ডকুমেন্টে নতুন ফিল্ড নেই (`$exists: false`), সেখানে ডিফল্ট মান বসায়। কোনো বিদ্যমান ডেটা ওভাররাইট করে না।
2. **ভেরিফিকেশন ডিফল্ট**: বিদ্যমান কোনো রেসিপিকে স্বয়ংক্রিয়ভাবে ভেরিফাইড (`isVerified: true`) করে না (`isVerified: false` থাকে)।
3. **ইমেজ কি নরমালাইজেশন**: পুরনো ডকুমেন্টে কোনো পূর্ণ ইউআরএল থাকলে তা রিলেটিভ কি-তে রূপান্তর করে এবং ডেটাবেজ থেকে `imageUrl` ফিল্ডটি আনসেট করে।
4. **প্রয়োজনীয় ইনডেক্সিং**:
   - `recipes`: `slug`, `isVerified`, `sourceType`, `averageRating`, `updatedAt`
   - `ingredients`: `slug`, `category`
   - `ratings`: `{ recipeId: 1, installationId: 1 }` (Unique Index), `recipeId`
   - `sync_changes`: `seq` (Unique Index), `timestamp`, `{ entityType: 1, entityId: 1 }`
   - `sync_sequence`: সিকোয়েন্স কাউন্টার ইনিশিয়ালাইজেশন
5. **রিপিটেবল (Idempotent)**: একাধিকবার স্ক্রিপ্টটি রান করলেও কোনো ডেটা নষ্ট হবে না বা ডুপ্লিকেট হবে না।
