# RecipeOn Admin Portal (পাতিল অ্যাডমিন পোর্টাল)

RecipeOn (পাতিল) অ্যাপের রেসিপি ও উপকরণ কালেকশন পরিচালনার জন্য Next.js (App Router) ও Tailwind CSS দ্বারা নির্মিত একটি স্বয়ংসম্পূর্ণ অ্যাডমিন পোর্টাল।

## UI ও ভাষা

- shadcn/ui-inspired reusable `Button`, `Input`, `Card`, ও `Badge` components (`src/components/ui`) এবং `components.json` কনফিগারেশন।
- White-first, black-and-white dashboard layout; desktop sidebar এবং responsive mobile navigation।
- English ডিফল্ট; বাংলা/English language switcher, `i18next` ও `react-i18next` ব্যবহার করে। পছন্দ করা ভাষা browser local storage-এ থাকে।
- dependency manifest-এ বর্তমান compatible releases নির্ধারিত। প্রথমবার dependency ও lockfile তৈরি/আপডেট করতে `npm install` চালান।

## 🌟 প্রধান ফিচারসমূহ (Key Features)

1. **রেসিপি ম্যানেজমেন্ট (Recipe CRUD)**:
   - সব রেসিপি ফিল্টারিং (AI Only / Manual Only / Verified / Pending)
   - নাম ও উপকরণ দিয়ে রিয়েলটাইম সার্চ
   - ১-ক্লিকেই ভেরিফিকেশন টগল (পেন্ডিং &harr; ভেরিফাইড)
   - রেসিপি তৈরি ও বিস্তারিত এডিট (উপকরণ তালিকা, পরিমাণ, রান্নার প্রতিটি ধাপ, ছবি, সময় ও ভিডিও লিংক)
   - রেসিপি ডিলিট (কনফার্মেশন ডায়ালগসহ)

2. **এআই রেসিপি ল্যাব (AI Recipe Verification Lab)**:
   - `ai_recipes` কালেকশনের সব AI সাজেস্টেড রেসিপির তালিকা
   - উপকরণ এবং প্রণালী পর্যালোচনা
   - **১-ক্লিক ভেরিফাই ও পাবলিশ**: সাথে সাথে প্রধান রেসিপি কালেকশনে অফিসিয়াল ভেরিফাইড রেসিপি হিসেবে যুক্ত করা
   - ড্রাফট এডিট অথবা ডিলিট

3. **উপকরণ ম্যানেজমেন্ট (Ingredient CRUD)**:
   - ক্যাটালগের সব উপকরণ তালিকা ও ক্যাটাগরি ফিল্টার (শাকসবজি, প্রোটিন, মশলা, তেল ইত্যাদি)
   - নিত্যপ্রয়োজনীয় (Staple) টগল
   - নতুন উপকরণ তৈরি, এডিট ও ডিলিট

4. **স্বয়ংক্রিয় মোবাইল অফলাইন সিঙ্ক (Offline Sync Integration)**:
   - অ্যাডমিন পোর্টালে যেকোনো পরিবর্তন (Add, Update, Delete) হলে স্বয়ংক্রিয়ভাবে `sync_changes` কালেকশনে লগ তৈরি হয়, ফলে মোবাইল ব্যবহারকারীরা তা সাথে সাথে অফলাইনে সিঙ্ক করে নিতে পারেন।

5. **নো অথেনটিকেশন (Frictionless)**:
   - লোকালহোস্টে সরাসরি ব্যবহারের জন্য কোনো লগইন বা পাসওয়ার্ডের ঝামেলা রাখা হয়নি।

---

## 🛠️ এনভায়রনমেন্ট ভ্যারিয়েবল (Environment Setup)

পোর্টালটি পরিচালনার জন্য `.env.local` ফাইলে MongoDB কানেকশন সেট করা আছে:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/
MONGODB_DB=patil
NEXT_PUBLIC_SERVER_URL=http://localhost:8787
```

- গিটহাব বা রিমোটে পুশের জন্য `.env.example` যুক্ত করা আছে।

---

## 🚀 কীভাবে চালাবেন (How to Run)

```bash
cd admin-portal

# ডিপেন্ডেন্সি ইন্সটল (প্রয়োজন হলে)
npm install

# ডেভেলপমেন্ট সার্ভার চালু
npm run dev

# অথবা বিল্ড করে প্রোডাকশন রান
npm run build
npm start
```

ব্রাউজারে [http://localhost:3000](http://localhost:3000) ওপেন করলেই অ্যাডমিন পোর্টাল পাওয়া যাবে।
