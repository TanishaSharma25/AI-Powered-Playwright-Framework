# SauceDemo UI Test Plan

## Application Overview

Comprehensive Playwright test plan for SauceDemo login, inventory sorting, cart management, checkout validation, totals, and completion flows.

## Test Scenarios

### 1. Login

**Seed:** `tests/seed.spec.ts`

#### 1.1. Valid standard-user login

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Start from a fresh, unauthenticated SauceDemo page.
    - expect: The login form is visible and the page is error-free.
  2. Enter `standard_user` in Username and `secret_sauce` in Password, then click Login.
    - expect: The browser navigates to `/inventory.html`.
    - expect: The Products heading and six inventory items are visible.
    - expect: The cart is initially empty.

#### 1.2. Invalid credentials

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Enter `not_a_user` and `wrong_password`, then click Login.
    - expect: The URL remains `/`.
    - expect: The alert text is `Epic sadface: Username and password do not match any user in this service`.
    - expect: The user is not redirected to inventory.

#### 1.3. Locked-out user

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Enter `locked_out_user` and `secret_sauce`, then click Login.
    - expect: The URL remains `/`.
    - expect: The alert text is `Epic sadface: Sorry, this user has been locked out.`
    - expect: No inventory page is shown.

#### 1.4. Empty login fields

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Leave both fields empty and click Login.
    - expect: The alert text is `Epic sadface: Username is required`.
  2. Dismiss the error, enter `standard_user`, leave Password empty, and click Login.
    - expect: The alert text is `Epic sadface: Password is required`.
  3. Dismiss the error, leave Username empty, enter `secret_sauce`, and click Login.
    - expect: The alert text is `Epic sadface: Username is required`.

### 2. Product inventory and sorting

**Seed:** `tests/seed.spec.ts`

#### 2.1. Verify all sorting modes

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Log in with `standard_user` / `secret_sauce` and confirm the default sorting is Name (A to Z).
    - expect: The names run from Sauce Labs Backpack through Test.allTheThings() T-Shirt (Red) in ascending alphabetical order.
  2. Select Name (Z to A).
    - expect: Test.allTheThings() T-Shirt (Red) is first and Sauce Labs Backpack is last.
  3. Select Price (low to high).
    - expect: Sauce Labs Onesie ($7.99) is first and Sauce Labs Fleece Jacket ($49.99) is last.
  4. Select Price (high to low).
    - expect: Sauce Labs Fleece Jacket ($49.99) is first and Sauce Labs Onesie ($7.99) is last.
  5. Repeat sorting in a fresh session.
    - expect: Only the order changes; product names, prices, descriptions, and cart state remain intact.

#### 2.2. Product detail navigation

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Click the Backpack name or image on the inventory page.
    - expect: The product detail page shows the Backpack name, description, price, and a cart action.
  2. Click Back to products.
    - expect: The inventory page and the previously selected sorting mode remain visible.

### 3. Cart add and remove

**Seed:** `tests/seed.spec.ts`

#### 3.1. Add products and update cart badge

**File:** `tests/seed.spec.ts`

**Steps:**
  1. From inventory, add Sauce Labs Backpack and Sauce Labs Bike Light.
    - expect: Each action changes to Remove.
    - expect: The cart badge shows `2`.
  2. Open the cart.
    - expect: Your Cart shows both items once each.
    - expect: The quantities are `1`, and prices are $29.99 and $9.99.

#### 3.2. Remove a product from inventory

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Start with one or more products in the cart, return to inventory, and click Remove on one item.
    - expect: The item action changes back to Add to cart.
    - expect: The cart badge decreases by one.
    - expect: The removed item is absent from the cart.

#### 3.3. Remove a product from cart

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Open the cart with Backpack and Bike Light added.
    - expect: Both Remove buttons are available.
  2. Remove Backpack.
    - expect: Backpack is no longer listed.
    - expect: Bike Light remains with quantity 1.
    - expect: The cart badge changes from `2` to `1`.
  3. Remove Bike Light.
    - expect: The cart is empty.
    - expect: The cart badge is absent or replaced by the empty-cart state.
    - expect: Checkout is not possible for an empty cart.

#### 3.4. Continue shopping

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Add a product, open the cart, then click Continue Shopping.
    - expect: The inventory page is restored.
    - expect: The selected cart items and cart badge are preserved.
    - expect: Sorting and inventory state remain usable.

### 4. Checkout

**Seed:** `tests/seed.spec.ts`

#### 4.1. Checkout information required-field validation

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Log in, add at least one product, open the cart, and click Checkout.
    - expect: Checkout: Your Information is shown.
  2. Submit with all fields empty.
    - expect: The alert text is `Error: First Name is required`.
    - expect: The user remains on step one.
  3. Enter First Name only and submit.
    - expect: The alert text is `Error: Last Name is required`.
  4. Enter First Name and Last Name, leaving Postal Code empty, and submit.
    - expect: The alert text is `Error: Postal Code is required`.
  5. Cancel from the validation page.
    - expect: The cart retains all previously selected items.

#### 4.2. Successful checkout and exact totals

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Log in with `standard_user`, add Sauce Labs Backpack ($29.99) and Sauce Labs Bike Light ($9.99), then open the cart.
    - expect: The cart contains both items and the total quantity is 2.
  2. Click Checkout and enter Ada, Lovelace, and `SW1A 1AA`, then click Continue.
    - expect: The checkout overview is shown.
  3. Verify the overview item list, quantities, payment information, shipping information, and totals.
    - expect: Both selected products appear with quantity 1.
    - expect: Payment Information is `SauceCard #31337`.
    - expect: Shipping Information is `Free Pony Express Delivery!`.
    - expect: Item total is $39.98.
    - expect: Tax is $3.20.
    - expect: Total is $43.18.
  4. Click Finish.
    - expect: The URL becomes `/checkout-complete.html`.
    - expect: The heading is `Thank you for your order!`.
    - expect: The dispatch confirmation text is visible.
    - expect: The cart is empty.
    - expect: Back Home returns to the inventory page.

#### 4.3. Checkout cancellation

**File:** `tests/seed.spec.ts`

**Steps:**
  1. On Checkout: Your Information, enter partial or complete details and click Cancel.
    - expect: The user returns to the cart.
    - expect: Cart items remain unchanged.
  2. On Checkout: Overview, click Cancel.
    - expect: The user returns to inventory.
    - expect: Cart contents and the cart badge remain unchanged.

#### 4.4. Positive boundary and order calculation

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Create separate orders for the lowest-priced item ($7.99) and highest-priced item ($49.99).
    - expect: Item total equals the selected product price.
    - expect: Tax and total match the displayed values.
    - expect: No negative, missing, or stale totals are shown.
  2. Add all six products and proceed through checkout.
    - expect: Item total is $129.94.
    - expect: Tax and total are calculated by the application from the item total; the total equals item total plus tax.
    - expect: The overview quantity equals 6 and every product appears once.

### 5. Negative and session edge cases

**Seed:** `tests/seed.spec.ts`

#### 5.1. Direct navigation and logout

**File:** `tests/seed.spec.ts`

**Steps:**
  1. Without login, navigate directly to `/inventory.html` and `/cart.html`.
    - expect: The application redirects to the login page.
  2. Log in, open the menu, and click Logout.
    - expect: The user returns to `/`.
    - expect: Direct navigation to inventory or cart is blocked until login is repeated.
  3. After login, use browser Back from a logout or authentication boundary.
    - expect: No stale authenticated cart or inventory content remains accessible without valid session access.
