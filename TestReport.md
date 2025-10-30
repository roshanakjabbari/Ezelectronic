# Test Report

<The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover>

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr) 
  - [Coverage white box](#coverage-white-box)

# Dependency graph
  ![dependency_graph](./Diagrams/dependency_graph.png)

# Integration approach
  for every object (Cart,User,Product,review) we started by testing each unit individually, by doing unit testing. 
  We tested controller,DAO and routes for all of them, mocking returned values. controllers were the fastest since there was
  not much to check since this object frequently only called the DAO ,
   in routes we focused on the middleware checks while in the DAO we made sure the functions and DB interactions
  were working correctly. Once we made sure our unit testing passed, we moved onto the integration testing.
  since with these type of testing we can see the behaviour of all the objects in their entirety,  we followed the APIs
  and checked success status and authorization/constraints and we called everything from the routes.
  So the whole sequence would be: A+B+C (where A=routes,B=controller,C=DAO) for integration testing and we followed this rule
  for every object

# Tests

<in the table below list the test cases defined For each test report the object tested, the test level (API, integration, unit) and the technique used to define the test case (BB/ eq partitioning, BB/ boundary, WB/ statement coverage, etc)> <split the table if needed>

| Test case name                                                      | Object(s) tested   | Test level   | Technique used                |
|--------------------------------------------------------------------|---------------------|--------------|------------------------------|
| it should return a user cart                                       | CartController      | Unit         | BB/ equivalence partitioning |
| it should get all the customer's carts                             | CartController      | Unit         | BB/ equivalence partitioning |
| it should return all the customers carts                           | CartController      | Unit         | BB/ equivalence partitioning |
| it should add a product to the cart                                | CartController      | Unit         | BB/ equivalence partitioning |
| it should checkout the cart                                        | CartController      | Unit         | BB/ equivalence partitioning |
| it should remove a product from the cart                           | CartController      | Unit         | BB/ equivalence partitioning |
| it should clear the cart                                           | CartController      | Unit         | BB/ equivalence partitioning |
| it should delete all the customers carts                           | CartController      | Unit         | BB/ equivalence partitioning |
| getCart function should resolve a cart                              | CartDAO             | Unit         | BB/ equivalence partitioning |
| getCustomerCarts should resolve the history carts of the customer   | CartDAO             | Unit         | BB/ equivalence partitioning |
| getAllCarts should resolve all the carts of the customer            | CartDAO             | Unit         | BB/ equivalence partitioning |
| add a product to the cart                                           | CartDAO             | Unit         | BB/ equivalence partitioning |
| addProduct should throw a ProductNotFoundError if the product doesn't exist | CartDAO      | Unit         | BB/ equivalence partitioning |
| addProduct should throw a EmptyProductStockError if the product quantity is = 0 | CartDAO | Unit         | BB/ equivalence partitioning |
| checkoutCart resolve true and checks out the cart                   | CartDAO             | Unit         | BB/ equivalence partitioning |
| checkoutCart should throw a ProductNotInCartError if there is no information about the cart | CartDAO | Unit         | BB/ equivalence partitioning |
| checkoutCart should throw a EmptyCartError if there is no products in the cart | CartDAO       | Unit         | BB/ equivalence partitioning |
| checkoutCart should throw an EmptyProductStockError if any product in the cart has zero quantity in stock | CartDAO | Unit         | BB/ equivalence partitioning |
| checkoutCart should throw a LowProductStockError if product quantity in cart > product quantity in stock | CartDAO | Unit         | BB/ equivalence partitioning |
| removeProductFromCart resolve true and removes a product from the cart | CartDAO         | Unit         | BB/ equivalence partitioning |
| removeProductFromCart should reject a ProductNotFoundError error if the product model doesn't exist | CartDAO | Unit         | BB/ equivalence partitioning |
| removeProductFromCart should throw a ProductNotFoundError if the product is not in the cart | CartDAO | Unit         | BB/ equivalence partitioning |
| removeProductFromCart should throw a ProductNotInCartError if there is no cart | CartDAO   | Unit         | BB/ equivalence partitioning |
| clearCart should resolve true and clear the cart                    | CartDAO             | Unit         | BB/ equivalence partitioning |
| clearCart should reject a ProductNotInCartError if there is no info about the cart | CartDAO | Unit         | BB/ equivalence partitioning |
| deleteAllCarts should resolve true and delete all carts              | CartDAO             | Unit         | BB/ equivalence partitioning |
| it returns the current cart           | Cart Route    | Unit           | BB/ equivalence partitioning |
| it should return the customer carts   | Cart Route    | Unit           | BB/ equivalence partitioning |
| it should get all the carts           | Cart Route    | Unit           | BB/ equivalence partitioning |
| it should add a product to the cart   | Cart Route    | Unit           | BB/ equivalence partitioning |
| product model doesn't exist, 404 error| Cart Route    | Unit           | BB/ boundary               |
| product stock quantity = 0, 409 error | Cart Route    | Unit           | BB/ boundary               |
| it should checkout the cart           | Cart Route    | Unit           | BB/ equivalence partitioning |
| no information about the cart, 404 error | Cart Route  | Unit           | BB/ boundary               |
| no product in cart, 400 error         | Cart Route    | Unit           | BB/ boundary               |
| product stock quantity = 0, 409 error | Cart Route    | Unit           | BB/ boundary               |
| product in cart quantity > product stock quantity, 409 error | Cart Route | Unit | BB/ boundary               |
| it should remove product from the cart| Cart Route    | Unit           | BB/ equivalence partitioning |
| product model doesn't exist, 404 error| Cart Route    | Unit           | BB/ boundary               |
| model doesn't represent a valid product, 404 error | Cart Route | Unit | BB/ boundary               |
| no info about the cart, 404 error    | Cart Route    | Unit           | BB/ boundary               |
| it should clear the cart              | Cart Route    | Unit           | BB/ equivalence partitioning |
| it should delete all the carts        | Cart Route    | Unit           | BB/ equivalence partitioning |
| Return customer cart with no products | GET /carts        | Integration | BB/ Equivalence partitioning |
| Return customer cart with products | GET /carts        | Integration | BB/ Equivalence partitioning |
| Return empty customer paid cart | GET /carts/history        | Integration | BB/ Equivalence partitioning |
| Return customer paid cart with products | GET /carts/history        | Integration | BB/ Equivalence partitioning |
| Return all customer carts | GET /carts/all        | Integration | BB/ Equivalence partitioning |
| Return no customer carts | GET /carts/all        | Integration | BB/ Equivalence partitioning |
| Add a product to the cart | POST /carts        | Integration | WB/ Statement coverage |
| Checkout the cart | PATCH /carts        | Integration | WB/ Statement coverage |
| Remove a product from the cart | DELETE /carts/products/{model}        | Integration | BB/ Equivalence partitioning |
| Clear cart with products | DELETE /carts/current        | Integration | BB/ Equivalence partitioning |
| Clear empty cart | DELETE /carts/current        | Integration | BB/ Boundary |
| Clear non-existent cart | DELETE /carts/current        | Integration | BB/ Boundary |
| Delete all carts | DELETE /carts        | Integration | WB/ Statement coverage |
| It should resolve true                                             | userDAO        | Unit       | WB/ statement coverage|
| getIsUserAuthenticated should resolve to true                      | userDAO        | Unit       | WB/ statement coverage|
| getIsUserAuthenticated should resolve to false if user is not present in users | userDAO  | Unit       | WB/ statement coverage|
| getIsUserAuthenticated should resolve to false if username are different | userDAO  | Unit       | WB/ statement coverage|
| getIsUserAuthenticated should resolve to false if there is no row salt | userDAO  | Unit       | WB/ statement coverage|
| getUserByUsername should resolve to an User                        | userDAO        | Unit       | WB/ statement coverage|
| getUserByUsername should resolve to a UserNotFoundError if no user is found | userDAO  | Unit       | WB/ statement coverage|
| getRoleByUsername should resolve to a role                         | userDAO        | Unit       | WB/ statement coverage|
| getRoleByUsername should resolve to a UserNotFoundError if no user is found | userDAO  | Unit       | WB/ statement coverage|
| getUsers should resolve to an array of Users                       | userDAO        | Unit       | WB/ statement coverage|
| getUsers should resolve to an empty array if there are no users    | userDAO        | Unit       | WB/ statement coverage|
| getUsersByRole should resolve to an array of Users with the same role | userDAO    | Unit       | WB/ statement coverage|
| getUsersByRole should resolve to an empty array if there are no users with that role | userDAO | Unit | WB/ statement coverage|
| deleteUser should delete the user and return true                  | userDAO        | Unit       | WB/ statement coverage|
| deleteAllUsers should delete all the non-admin users in the DB and return true | userDAO | Unit       | WB/ statement coverage|
| trying to modify a user should return the modified user            | userDAO        | Unit       | WB/ statement coverage|
| trying to update a user that doesn't exist should return a UserNotFound error | userDAO | Unit | WB/ statement coverage|
| trying to update a user whose birthdate is after the current date should return a DateError (code:400) | userDAO | Unit | WB/ statement coverage|
| trying to modify a user whose username is not equal to the one of the logged in user should throw an UnauthorizedUserError (code:401) | userDAO | Unit | WB/ statement coverage|
| It should return true   | UserController | Unit       | WB/ statement coverage|
| it should return an array of users                                 | UserController | Unit       | WB/ statement coverage|
| it should return an array of users with a specific role            | UserController | Unit       | WB/ statement coverage|
| it should return an user with a specific username                  | UserController | Unit       | WB/ statement coverage|
| it should return an user with a specific username and an admin is calling it| UserController | Unit | WB/ statement coverage|
| it should delete the user and the user calling it is an admin   | UserController | Unit       | WB/ statement coverage|
| it should delete the user and the user calling it is a customer   | UserController | Unit       | WB/ statement coverage|
| it should delete all users   | UserController | Unit       | WB/ statement coverage|
| it should update user info                                         | UserController | Unit       | WB/ statement coverage|
| It should return a 200 success code                                | userRoutes    | Unit       | WB/ statement coverage|
| It should return an array of users                                 | userRoutes    | Unit       | WB/ statement coverage|
| It should return an array of users with a specific role            | userRoutes    | Unit       | WB/ statement coverage|
| It should return an user with a specific username                   | userRoutes    | Unit       | WB/ statement coverage|
| It should delete an user                                            | userRoutes    | Unit       | WB/ statement coverage|
| It should delete all users                                         | userRoutes    | Unit       | WB/ statement coverage|
| It should update user info                                         | userRoutes    | Unit       | WB/ statement coverage|
| It should login the user and return 200 status code                | userRoutes    | Unit       | WB/ statement coverage|
| It should logout the user and return 200 status code               | userRoutes    | Unit       | WB/ statement coverage|
| It should retrieve the current user and return 200 status code     | userRoutes    | Unit       | WB/ statement coverage|
| It should return 409 error when username represents a user that is already in the DB                    | POST /users                  | Integration | BB/ equivalence partitioning |
| It should return all users                                                                               | GET /users                   | Integration | BB/ equivalence partitioning |
| It should return a 401 error (unauthorized) if the caller is not an admin                               | GET /users                   | Integration | BB/ equivalence partitioning |
| It should return the list of users with a specific role: admin                                          | GET /users/roles/Admin       | Integration | BB/ equivalence partitioning |
| It should return a 401 error (unauthorized) if the caller is not an admin                               | GET /users/roles/Customer    | Integration | BB/ equivalence partitioning |
| It should return a user with his info, and user is admin                                                | GET /users/customer          | Integration | BB/ equivalence partitioning |
| If a customer tries to get other users' info, he will get his own                                       | GET /users/admin             | Integration | BB/ equivalence partitioning |
| If an admin tries to get info about a user that doesn't exist, a 404 error must be thrown               | GET /users/customer1         | Integration | BB/ equivalence partitioning |
| Should return a 404 error if username represents a user that doesn't exist in the DB                    | DELETE /users/customer1      | Integration | BB/ equivalence partitioning |
| Should return a 401 error if the user calling the route is not an admin                                 | DELETE /users/customer       | Integration | BB/ equivalence partitioning |
| Should return a 401 error if the user calling the route is an admin and the username is of another admin| DELETE /users/admin1         | Integration | BB/ equivalence partitioning |
| Delete a user from the DB as an admin user                                                              | DELETE /users/customer       | Integration | BB/ equivalence partitioning |
| A 401 error should be thrown if a customer tries to access this route                                   | DELETE /users/customer2      | Integration | BB/ equivalence partitioning |
| Delete all users from the DB as an admin user                                                           | DELETE /users                | Integration | BB/ equivalence partitioning |
| Update of a user from the DB should return the updated user                                             | PATCH /users/admin           | Integration | BB/ statement coverage   |
| Update of a user that doesn't exist should return a 404 error                                           | PATCH /users/nonexistantuser | Integration | BB/ equivalence partitioning |
| Update of another user should return a 401 error                                                        | PATCH /users/admin1          | Integration | BB/ equivalence partitioning |
| Update of a user with the new birthdate being after the current date should return a 400 error          | PATCH /users/admin1          | Integration | BB/ boundary            |
| it should create a new product                                      | ProductController  | Unit         | BB/ equivalence partitioning |
| it should fail to create a product without required fields          | ProductController  | Unit         | BB/ boundary                 |
| it should update an existing product                                | ProductController  | Unit         | BB/ equivalence partitioning |
| it should fail to update a non-existent product                     | ProductController  | Unit         | BB/ boundary                 |
| it should delete an existing product                                | ProductController  | Unit         | BB/ equivalence partitioning |
| it should fail to delete a non-existent product                     | ProductController  | Unit         | BB/ boundary                 |
| getProductById should resolve with a product                        | ProductDAO         | Unit         | BB/ equivalence partitioning |
| getProductById should reject with ProductNotFoundError              | ProductDAO         | Unit         | BB/ equivalence partitioning |
| createProduct should resolve true                                   | ProductDAO         | Unit         | BB/ equivalence partitioning |
| updateProduct should resolve true                                   | ProductDAO         | Unit         | BB/ equivalence partitioning |
| updateProduct should reject with ProductNotFoundError               | ProductDAO         | Unit         | BB/ equivalence partitioning |
| deleteProduct should resolve true                                   | ProductDAO         | Unit         | BB/ equivalence partitioning |
| deleteProduct should reject with ProductNotFoundError               | ProductDAO         | Unit         | BB/ equivalence partitioning |
| getAllProducts should resolve with an array of products             | ProductDAO         | Unit         | BB/ equivalence partitioning |
| getAllProducts should resolve with an empty array when no products  | ProductDAO         | Unit         | BB/ equivalence partitioning |
| it should create a new product via API                              | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should fail to create a product without required fields via API  | productRoutes      | Integration  | BB/ boundary                 |
| it should update an existing product via API                        | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should fail to update a non-existent product via API             | productRoutes      | Integration  | BB/ boundary                 |
| it should delete an existing product via API                        | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should fail to delete a non-existent product via API             | productRoutes      | Integration  | BB/ boundary                 |
| it should get a product by ID via API                               | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should return ProductNotFoundError for non-existent product via API | productRoutes   | Integration  | BB/ boundary                 |
| it should get all products via API                                  | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should get an empty array when no products via API               | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should successfully retrieve a product by ID via API             | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should return ProductNotFoundError when ID does not exist via API| productRoutes      | Integration  | BB/ boundary                 |
| it should list all products via API                                 | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should list all available products via API                       | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should delete a product via API                                  | productRoutes      | Integration  | BB/ equivalence partitioning |
| it should fail to delete a non-existent product via API             | productRoutes      | Integration  | BB/ boundary                 |
| It should add a new review successfully                    | ReviewController | Unit       | WB/Statement coverage |
| It should handle ExistingReviewError when adding a review  | ReviewController | Unit       | WB/Statement coverage |
| It should handle generic database errors when adding a review | ReviewController | Unit   | WB/Statement coverage |
| It should get all reviews for a product successfully       | ReviewController | Unit       | WB/Statement coverage |
| It should handle ProductNotFoundError when getting reviews | ReviewController | Unit       | WB/Statement coverage |
| It should handle generic database errors when getting reviews | ReviewController | Unit   | WB/Statement coverage |
| It should delete a user's review for a product successfully | ReviewController | Unit   | WB/Statement coverage |
| It should handle NoReviewProductError when deleting a user's review | ReviewController | Unit | WB/Statement coverage |
| It should delete all reviews for a product successfully    | ReviewController | Unit       | WB/Statement coverage |
| It should handle generic database errors when deleting all reviews for a product | ReviewController | Unit | WB/Statement coverage |
| It should delete all reviews successfully                  | ReviewController | Unit       | WB/Statement coverage |
| It should handle generic database errors when deleting all reviews | ReviewController | Unit | WB/Statement coverage |
| It should add a new review successfully                    | ReviewDAO        | Unit       | WB/Statement coverage |
| It should throw NoReviewProductError if product does not exist | ReviewDAO      | Unit       | WB/Statement coverage |
| It should throw ExistingReviewError if review already exists | ReviewDAO      | Unit       | WB/Statement coverage |
| It should return reviews for a product model               | ReviewDAO        | Unit       | WB/Statement coverage |
| It should delete a review successfully                     | ReviewDAO        | Unit       | WB/Statement coverage |
| It should throw NoReviewProductError if product or review does not exist | ReviewDAO   | Unit | WB/Statement coverage |
| It should delete all reviews for a product model           | ReviewDAO        | Unit       | WB/Statement coverage |
| It should throw NoReviewProductError if product does not exist | ReviewDAO      | Unit       | WB/Statement coverage |
| It should delete all reviews                               | ReviewDAO        | Unit       | WB/Statement coverage |
| It should add a review to the product                      | Review Route     | Unit       | WB/Statement coverage |
| It should return all reviews for a product                 | Review Route     | Unit       | WB/Statement coverage |
| It should delete the user's review for the product         | Review Route     | Unit       | WB/Statement coverage |
| It should delete all reviews for a product                 | Review Route     | Unit       | WB/Statement coverage |
| It should delete all reviews of all products               | Review Route     | Unit       | WB/Statement coverage |
| It should return a 404 error if the product does not exist | Review Route     | Unit       | BB/Boundary           |
| It should return a 409 error if the user has already reviewed the product | Review Route | Unit | BB/Equivalence partitioning |
| It should return a 422 error if score or comment is invalid | Review Route     | Unit       | BB/Boundary           |
| It should return a 404 error if no reviews exist for the product | Review Route | Unit | BB/Boundary           |
| It should add a review to the product                      | Review API (POST /reviews/:model) | Integration | WB/Statement coverage   |
| It should return a 404 error if the product does not exist | Review API (POST /reviews/:model) | Integration | BB/Boundary              |
| It should return a 409 error if the user has already reviewed the product | Review API (POST /reviews/:model) | Integration | BB/Equivalence partitioning |
| It should return a 422 error if score or comment is invalid | Review API (POST /reviews/:model) | Integration | BB/Boundary              |
| It should return all reviews for a product                 | Review API (GET /reviews/:model) | Integration | WB/Statement coverage   |
| It should return a 404 error if the product does not exist | Review API (GET /reviews/:model) | Integration | BB/Boundary              |
| It should delete the user's review for the product         | Review API (DELETE /reviews/:model) | Integration | WB/Statement coverage   |
| It should return a 404 error if the review does not exist  | Review API (DELETE /reviews/:model) | Integration | BB/Boundary              |
| It should delete all reviews for a product                 | Review API (DELETE /reviews/:model/all) | Integration | WB/Statement coverage   |
| It should return a 404 error if the product does not exist | Review API (DELETE /reviews/:model/all) | Integration | BB/Boundary              |
| It should delete all reviews of all products               | Review API (DELETE /reviews) | Integration | WB/Statement coverage   |



# Coverage

## Coverage of FR

<Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or Scenario                                | Test(s)                                                                                         |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
|FR2.1 Show the list of all users|test resolve with the array of all the users on the DB (userDAO)|
||test resolve with the an empty array if there are no users on the DB|
|FR2.2 Show the list of all users with a specific role|test resolve with the array of all users with a specific role|
||test resolve with the an empty array if there are no users with that role on the DB|
|FR2.3 Show the information of a single user|test resolve with the user |
||Test return with a UserNotFoundError if the user is not on the DB|
|FR2.4 Update the information of a single user|test resolve with the updated user |
||Test return with a UserNotFoundError if the user is not on the DB|
||Test return with a DateError if the updated birthdate is after the current date|
||Test return with a UnauthorizedUserError if the username does not correspond to the username of the logged in user|
|FR2.5 Delete a single non Admin user|test resolve with true if the user was succesfully deleted|
||Test return with a UserNotFoundError if the user is not on the DB|
||Test return with a UnauthorizedUserError if an admin user is trying to delete another admin user|
||test returns error if a non-admin/not logged in user tries to call it|
|FR2.6 Delete all non Admin users|test resolve true if it succesfully deleted all non-admin users|
||test returns error if a non-admin/not logged in user tries to call it|
| FR3.1 Register a set of new products                              | test resolve with true if the products are successfully registered (ProductDAO)                 |
|                                                                   | test return with a ValidationError if any required field is missing (ProductDAO)                |
| FR3.2 Update the quantity of a product                            | test resolve with true if the product quantity is successfully updated (ProductDAO)             |
|                                                                   | test return with a ProductNotFoundError if the product is not found (ProductDAO)                |
| FR3.3 Sell a product                                              | test resolve with true if the product is successfully sold and quantity updated (ProductDAO)    |
|                                                                   | test return with a ProductNotFoundError if the product is not found (ProductDAO)                |
|                                                                   | test return with a InsufficientStockError if the product stock is insufficient (ProductDAO)     |
| FR3.4 Show the list of all products                               | test resolve with an array of all products (ProductDAO)                                         |
|                                                                   | test resolve with an empty array if there are no products (ProductDAO)                          |
| FR3.4.1 Show the list of all available products                   | test resolve with an array of available products (ProductDAO)                                   |
|                                                                   | test resolve with an empty array if there are no available products (ProductDAO)                |
| FR3.5 Show the list of all products with the same category        | test resolve with an array of products with the same category (ProductDAO)                      |
|                                                                   | test resolve with an empty array if there are no products with that category (ProductDAO)       |
| FR3.5.1 Show the list of all available products with the same category | test resolve with an array of available products with the same category (ProductDAO)       |
|                                                                   | test resolve with an empty array if there are no available products with that category (ProductDAO) |
| FR3.6 Show the list of all products with the same model           | test resolve with an array of products with the same model (ProductDAO)                         |
|                                                                   | test resolve with an empty array if there are no products with that model (ProductDAO)          |
| FR3.6.1 Show the list of all available products with the same model | test resolve with an array of available products with the same model (ProductDAO)             |
|                                                                   | test resolve with an empty array if there are no available products with that model (ProductDAO) |
| FR3.7 Delete a product                                            | test resolve with true if the product is successfully deleted (ProductDAO)                      |
|                                                                   | test return with a ProductNotFoundError if the product is not found (ProductDAO)                |
| FR3.8 Delete all products                                         | test resolve with true if all products are successfully deleted (ProductDAO)                    |
|                                                                   | test resolve with an empty array if there are no products to delete 
| FR4.1 Add a new review to a product                               | test resolve with true if the review is successfully added (ReviewDAO)                          |
|                                                                   | test return with a ValidationError if any required field is missing (ReviewDAO)                 |
| FR4.2 Get the list of all reviews assigned to a product           | test resolve with an array of reviews for the product (ReviewDAO)                               |
|                                                                   | test resolve with an empty array if there are no reviews for the product (ReviewDAO)            |
| FR4.3 Delete a review given to a product                          | test resolve with true if the review is successfully deleted (ReviewDAO)                        |
|                                                                   | test return with a ReviewNotFoundError if the review is not found (ReviewDAO)                   |
| FR4.4 Delete all reviews of a product                             | test resolve with true if all reviews for the product are successfully deleted (ReviewDAO)      |
|                                                                   | test resolve with an empty array if there are no reviews to delete (ReviewDAO)                  |
| FR4.5 Delete all reviews of all products                          | test resolve with true if all reviews for all products are successfully deleted (ReviewDAO)     |
|                                                                   | test resolve with an empty array if there are no reviews to delete (ReviewDAO)                  |
| FR5.1 Show the information of the current cart                    | Test resolves with the current cart object on successful retrieval (CartDAO)                     |
|                                                                   | Test rejects with an error if the query to fetch current cart fails (getCart)                     |
|                                                                   | Test rejects with an error if an exception occurs during the retrieval process (getCart)         |
| FR5.2 Add a product to the current cart                           | Test resolves with success message or updated cart object after adding a product (CartController) |
|                                                                   | Test rejects with a ProductNotFoundError if the product to be added doesn't exist (addProduct)  |
|                                                                   | Test rejects with an EmptyProductStockError if the product quantity is 0 (addProduct)            |
| FR5.3 Checkout the current cart                                  | Test resolves with true and checks out the current cart successfully (CartController)            |
|                                                                   | Test throws a ProductNotInCartError if there is no information about the current cart (checkoutCart) |
|                                                                   | Test throws an EmptyCartError if there are no products in the current cart (checkoutCart)       |
|                                                                   | Test throws an EmptyProductStockError if any product in the cart has zero quantity in stock (checkoutCart) |
|                                                                   | Test throws a LowProductStockError if the quantity of any product in the cart exceeds the available stock (checkoutCart) |
| FR5.4 Show the history of the paid carts                         | Test resolves with an array of paid cart objects on successful retrieval (CartDAO)               |
|                                                                   | Test resolves with an empty array if no paid carts are found (CartDAO)                           |
| FR5.5 Remove a product from the current cart                      | Test resolves with true and removes the product from the current cart (CartController)           |
|                                                                   | Test rejects with a ProductNotFoundError if the product model doesn't exist (removeProductFromCart) |
|                                                                   | Test rejects with a ProductNotFoundError if the product is not found in the current cart (removeProductFromCart) |
|                                                                   | Test rejects with a ProductNotInCartError if there is no current cart to remove from (removeProductFromCart) |
| FR5.6 Delete the current cart                                     | Test resolves with true and deletes the current cart successfully (CartController)              |
| FR5.7 See the list of all carts of all users                     | Test resolves with an array of all carts of all users on successful retrieval (CartDAO)          |
|                                                                   | Test resolves with an empty array if no carts are found (CartDAO)                               |
| FR5.8 Delete all carts                                           | Test resolves with true and deletes all carts successfully (CartDAO)                             |
(ProductDAO)                |


## Coverage white box

Report here the screenshot of coverage values obtained with jest-- coverage
t pull

  ![coverage](./Diagrams/jest_coverage.png)