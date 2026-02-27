---
applyTo: '**'
---
### 1) Product overview

A marketplace app for solar-panel-related products and services where:

- **Customers** can:
  
  - Browse a list of solar shops
    
  - View shops on a **Mapbox map** or list (switchable)
    
  - See shop details (location, products, prices, ratings, reviews)
    
  - Leave **reviews + comments/feedback**

- **Shop owners** can:
  
  - Claim/manage their shop profile
    
  - Update **prices**, **sizes**, and inventory for:
    
    - Solar panels (brand, wattage, type, warranty)
      
    - Inverters
      
    - Batteries
      
    - Mounting structure
      
    - Wiring/cables, breakers, DC/AC protections
      
    - Installation accessories and services
      
- **Admins/Moderators** can:
  
  - Approve/verify shops
    
  - Moderate reviews/comments
    
  - Handle abuse reports and spam
    

---

### 2) Core features (MVP scope)

#### A) Shops directory

- Shop listing page with:
  
  - Search (name, city, area)
    
  - Filters:
    
    - Distance radius
      
    - Rating
      
    - Verified/unverified
      
    - Available products (panel/inverter/battery etc.)
      
    - Budget range
      
  - Sorting:
    
    - Nearest
      
    - Highest rated
      
    - Most reviewed
      
    - Recently updated prices
      

#### B) Map view (Mapbox)

- Map showing all shops as markers
  
- Marker click opens a preview card
  
- Map filters sync with list filters
  
- “Use my location” (browser geolocation) to show nearby shops
  
- Shop detail page includes:
  
  - Address + coordinates
    
  - Directions link (Google Maps deep link)
    
  - Contact options (call/WhatsApp if enabled)
    

#### C) Reviews / feedback

- Customers can:
  
  - Rate shop (1–5)
    
  - Leave text review/comment
    
  - Add optional photos (suggested feature)
    
- Anti-abuse:
  
  - One review per user per shop (editable)
    
  - Report review
    
  - Admin moderation queue (suggested)
    
- Shop owners can reply to reviews (suggested)
  

#### D) Products, prices, and sizes (shop-owner controlled)

- Shops manage:
  
  - Product catalog entries:
    
    - Category (panel/inverter/battery/accessory/service)
      
    - Brand/model
      
    - Unit type (per watt, per piece, per kW, per set)
      
    - Specs (wattage, efficiency, warranty, etc.)
      
    - Price + last updated timestamp
      
    - Stock status (in stock/out of stock/limited)
      
- Price history:
  
  - Track previous prices (recommended for transparency)

#### E) Auth (JWT)

- Roles:
  
  - `customer`
    
  - `shop_owner`
    
  - `admin`
    
- JWT access token for API calls
  
- Refresh token recommended (cookie-based) (suggested)
  
- Rate limit auth endpoints
  

---

### 3) Suggested extra features (highly suitable)

Add these when possible (they improve trust + usability a lot):

1. **Shop verification badge**

- Verified shops show higher trust.
  
- Admin verifies via docs/phone/address.
  

2. **Price transparency**

- Price “last updated” visible
  
- Price history chart (simple list is fine initially)
  

3. **Favorites / Saved shops**

- Users bookmark shops

4. **Quote request**

- Customer submits a quote request to multiple shops
  
- Shops respond with offer (in-app)
  

5. **Installation/service packages**

- “Complete 5kW package” pricing bundles

6. **Spam & abuse protection**

- Review throttling
  
- Profanity filter
  
- IP/device fingerprinting (optional)
  

7. **Analytics for shop owners**

- Views, clicks, leads

8. **Multi-language support**

- English/Urdu (very relevant for Pakistan market)

---

### 4) Tech stack (fixed)

**Frontend**

- Next.js (App Router recommended)
  
- Mapbox GL JS for maps
  
- UI: TailwindCSS + shadcn components (recommended)
  
- Fetch client: native fetch or Axios
  
- State: React Query (recommended)
  

**Backend**

- Python Flask (REST API)
  
- JWT auth (Flask-JWT-Extended recommended)
  
- ORM: SQLAlchemy
  
- Migrations: Flask-Migrate (Alembic)
  

**Database**

- PostgreSQL recommended (production)
  

**Optional but recommended**

- Redis (caching + rate limiting)
  
- Celery/RQ (background jobs: moderation, notifications, price sync, etc.)
  
- images local store
  

---

### 5) Repo structure (required)

/frontend # Next.js app  
/backend # Flask API  
.env # SINGLE source of truth for all env vars (root)

**Rule: DO NOT hardcode secrets/URLs/keys in any file.**  
All configuration must come from `.env`.

---

### 6) Environment variables (contract)

Root `.env` is the single source of truth. Frontend must only read client-side values via `NEXT_PUBLIC_*` variables.

Minimum variables to standardize early:

**Backend**

- `FLASK_ENV` (`development` / `production`)
- `DATABASE_URL` (Postgres connection string)
- `JWT_SECRET_KEY`
- `JWT_ACCESS_TOKEN_EXPIRES_MINUTES` (e.g., `60`)
- `JWT_REFRESH_TOKEN_EXPIRES_DAYS` (if refresh tokens are implemented)
- `CORS_ORIGINS` (comma-separated list)

**Frontend**

- `NEXT_PUBLIC_API_BASE_URL` (e.g., `http://localhost:5000`)
- `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`

Non-secret example values can be documented in a `.env.example` (no real keys/secrets).

---

### 7) API conventions (backend)

Keep the API predictable and boring:

- REST + JSON only
- Use nouns for resources: `/shops`, `/reviews`, `/products`, `/auth/*`
- Pagination for list endpoints: `page`, `page_size` (default `20`, max `100`)
- Sorting: `sort` (e.g., `rating_desc`, `nearest`, `most_reviewed`)
- Filtering via query params (no custom DSL)

**Error format**

- Always return JSON errors with `{ "error": { "code": string, "message": string, "details"?: any } }`

**Auth**

- JWT required for protected routes
- Role checks enforced server-side (never trust the UI)

---



### 9) MVP acceptance criteria (definition of done)

MVP is considered “done” when:

- Shop list + map show the same set of shops (filters/sort synced)
- “Use my location” works when permitted; degrades gracefully when denied
- Shop detail page shows address, coordinates, directions link, products/prices, and rating summary
- Auth issues access token; protected routes reject unauthenticated requests
- Customers can create/update their single review per shop
- Shop owners can update product entries and prices; `last updated` is visible
- Admin can toggle `verified` for a shop (even if moderation UI is basic)

---

### 10) Non-functional requirements (baseline)

- Security: never expose server secrets to the client (only `NEXT_PUBLIC_*` in the browser)
- Observability: log request errors with enough context to debug (route + status + error code)
- Performance: list endpoints must be paginated; map endpoint must not return unbounded results
- Data integrity: use DB constraints for uniqueness and foreign keys; migrations via Alembic