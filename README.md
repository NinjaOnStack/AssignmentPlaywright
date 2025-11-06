## Playwright + TypeScript POM (Automation Exercise)

## ⚙️ Install Dependencies

```bash
npm install
npx playwright install
npm install -g neonctl
```

---

## 🗄️ Install and Setup Neon

1. Go to [https://neon.tech](https://neon.tech)
2. Create a free account and a new project.
3. Copy your connection string, for example:
   ```
   postgresql://user:password@ep-example.neon.tech/neondb?sslmode=require
   ```
4. Open `utils/dbUtils.ts` and replace the existing connection string:
   ```ts
   const pool = new Pool({
       connectionString: 'postgresql://user:password@ep-example.neon.tech/neondb?sslmode=require'
   });
   ```

---

## 🚀 Start gRPC Server

Run this in a **separate terminal window**:

```bash
node scripts/grpc-server.js
```

You should see output like:
```
gRPC mock server listening on [::]:50051
```

---

## 🌍 Environment Variables

### For macOS/Linux

```bash
export GRPC_ENABLED=1
export GRPC_PROTO_PATH=protos/item.proto
export GRPC_SERVER_URL=127.0.0.1:50051
```

### For Windows PowerShell

```powershell
$env:GRPC_ENABLED="1"
$env:GRPC_PROTO_PATH="protos/item.proto"
$env:GRPC_SERVER_URL="127.0.0.1:50051"
```

---

## 🧪 Run Playwright Tests

Run all tests:

```bash
npx playwright test
```

Run specific test files:

```bash
npx playwright test tests/e2eFlow.spec.ts
npx playwright test tests/grpcCrud.spec.ts
npx playwright test tests/dbCrud.spec.ts
```

Run in headed (UI-visible) mode:

```bash
npx playwright test --headed

### Project structure
```
playwright-assignment/
├── package.json
├── playwright.config.ts
├── tsconfig.json
├── README.md
├── tests/
│   └── e2eFlow.spec.ts
├── pages/
│   ├── basePage.ts
│   ├── homePage.ts
│   ├── productPage.ts
│   ├── cartPage.ts
│   └── checkoutPage.ts
├── data/
│   └── testData.json
└── utils/
    └── helpers.ts
    └── grpcClient.ts
```

### Test flow covered
1. Navigate to the homepage
2. Navigate to Products, search for a product
3. Add the first result to cart
4. Proceed to checkout (simulation stops at login/register prompt)

---

## 🧠 Notes

- Ensure your Neon connection string includes `?sslmode=require`.
- Run the gRPC server **before** executing `grpcCrud.spec.ts`.
- For database tests, make sure the Neon DB is active and reachable.

---


