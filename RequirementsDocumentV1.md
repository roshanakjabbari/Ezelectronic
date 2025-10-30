# Requirements Document - current EZElectronics

Date:

Version: V1 - description of EZElectronics in CURRENT form (as received by teachers)

| Version number | Change |
| :------------: | :----: |
|                |        |

# Contents

- [Requirements Document - current EZElectronics](#requirements-document---current-ezelectronics)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
    - [Use case 1, UC1](#use-case-1-uc1)
      - [Scenario 1.1](#scenario-11)
      - [Scenario 1.2](#scenario-12)
      - [Scenario 1.x](#scenario-1x)
    - [Use case 2, UC2](#use-case-2-uc2)
    - [Use case x, UCx](#use-case-x-ucx)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

EZElectronics (read EaSy Electronics) is a software application designed to help managers of electronics stores to manage their products and offer them to customers through a dedicated website. Managers can assess the available products, record new ones, and confirm purchases. Customers can see available products, add them to a cart and see the history of their past purchases.

# Stakeholders

| Stakeholder name | Description |
| :--------------: | :---------: |
| Manager  |  Business Owner           |
| Customer  |  Product Buyer           |

# Context Diagram and interfaces

## Context Diagram

![context diagram](./Diagrams/contextDiagram.png)

## Interfaces
..

|   Actor   | Logical Interface | Physical Interface |
| :-------: | :---------------: | :----------------: |
| Manager | GUI                  |  PC-Smartphone                  |
| Customer | GUI                  |  PC-Smartphone                  |

# Stories and personas

## Personas: Managers and Customers 

### Manager 

Age: 25 – 65 

Gender: Female / Male 

### Customers 

Age: 18 – 99 

Gender: Female / Male 

Location: Based on the address 

 

## Stories (Manager): 

Create and manage accounts for other staff members, ensuring secure access to the system. Account management includes features like registration, login, and logout. Add new products and for each product, manager defines essential details such as name, description, price, availability, and category. The system allows manager to organize products into specific categories. Then manager monitor stock levels, ensuring that products are available for purchase and by observing customer behaviours, manger gain insights into their preferences and needs then understanding the target audience helps manager tailor product offerings and promotions effectively. Manager confirms customer purchases. 


## Stories (Customers): 

Customers create an account on the EZElectronics website so they can access personalized features. After creating their account, they can search for specific products that they need to purchase and to be able to add products to their shopping cart. They have the flexibility to manage their cart and remove products from the cart if they change their mind or if want to replace them with other items. Then they can proceed to the checkout process, review their order, and make the payment. Sometimes, they might decide not to proceed with their purchase. In such cases, there is an option to delete their entire cart and start fresh. 

# Functional and non functional requirements

## Functional Requirements

|  ID   | Description |
| :---: | :---------: |
|  FR1  |    **Manage product**         |
|  FR1.1|    Register A product             |
|  FR1.2|    Register arrival of a product             |
| FR1.3 |       Modify product      |
| FR1.4 | Delete product|
| FR2   | **Customer interaction**|
| FR2.1 | Enable product research based on various criteria|
| FR2.2 | Enable rating of products|
| FR3   | **authorization & authentication**|
| FR3.1 | Create account|
| FR3.2 | Log in, Log out|
| FR3.3 | Account management (block,unblock,validate)|
| FR4   | **cart management**|
| FR4.1 | Add product to the cart|
| FR4.2 | View the cart|
| FR4.3 | Calculate the total price|
| FR4.4 | Return history of payments|
| FR4.5 | Delete all the products from the cart|
| FR4.6 | Delete a single product from the cart|
| FR4.7 | Delete all carts|

 ### table of rights
|              | FR1.1 |FR1.2 |FR1.3 |FR1.4 |FR2.1 |FR2.2 |FR3.1 |FR3.2 |FR3.3 |FR4.1 |FR4.2 |FR4.3 |FR4.4 |FR4.5 |FR4.6|FR4.7|
| :---:        | :----:|:----:|:----:|:----:|:----:|:----:|:----:|:----:|:----:|:----:|:----:|:----:|:----:|:----:|:--:|:--:|
|**USER**      |    N  |N     |N     |N     |Y     |Y     |Y     |Y     |N    |Y     |Y     |Y     |Y     |Y     |Y   |N|
| **MANAGER**  |    Y  |Y     |Y     |Y     |Y     |Y     |Y     |Y     |Y     |Y     |Y     |Y     |Y     |Y     |Y   |y|

## Non Functional Requirements

|   ID    | Type (efficiency, reliability, ..) | Description | Refers to |
| :-----: | :--------------------------------: | :---------: | :-------: |
|  NFR1   |     Usability     |    1- The website should be responsive (adapts to different screen sizes: desktop, tablet, mobile).<br> 2- The website should have good vision based on colour, fonts, images.<br> 3-Use of HTML, CSS tags.  |    User Interface       |
|  NFR2   |       Efficiency   |    Optimize page load times to enhance user experience. Aim for fast loading, especially for product listings and checkout pages. |    User experience enhancement       |
|  NFR3   |      Reliability  |    1- The website should be available 24/7 with minimal downtime for maintenance.<br> 2- Error Handling (Implement robust error handling mechanisms. Provide meaningful error messages to users.)<br> 3- Regularly back up data and have a disaster recovery plan in place. |     System reliability |
| NFR4 |   Portability  |  1- Changing frameworks and redeploying should take less than one month.<br> 2- The website should be available on browsers latest versions.|     Browser and frameworks compatibility      |
| NFR5 |   Security |  Mitigate security risks by using encryption, secure authentication, and access controls.|     Authentication and data security      |


# Use case diagram and use cases

## Use case diagram
![usecase Diagram](./Diagrams/UseCaseDiagram1.jpg)

### Use case: Access APIs
#### User wants to perform the access APIs.

| Actors Involved  |    User                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User has an account |
|  Post condition  |     |
| Nominal Scenario |   log1: User logged in, log2: User is logged out, log3: User account information displayed.     |
|     Variants     |   |
| Exceptions |  |

#### Scenario log1

| Scenario log1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User has an account |
| Post condition |  User is logged in   |
|     Step      |                                Description                                 |
|       1        |   User enter account username and password                                                                         |
|       2        |    System looks for an account username and password in the database. Matched.                                                                        |
|      3       |     User is authenticated, authorized and validated.                                                                       |
|  4 |  F3.2 User is logged in.  |

#### Scenario log2

| Scenario log2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is logged in |
| Post condition |  User is logged out   |
|     Step      |                                Description                                 |
|       1        |   User clicks the log out button                                                                         |
|       2        |    System checks if the user is logged in Matched.                                                                        |
|      3       |     System notifies user "Are you sure you want to log out?"                                                                       |
|  4 |  User clicks yes  |
| 5 | F3.2 User is logged out. Return 200 status code. |

#### Scenario log3

| Scenario log3 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User has an account and is logged i |
| Post condition |  User account infortmation displayed  |
|     Step      |                                Description                                 |
|       1        |   User navigates to the "profile" tab                                                                         |
|       2        |    System checks uf the user is logged in.                                                                       |
|      3       |     System looks for user account information in the database                                                                       |
|  4 |  System displays the current user account information.  |

## Use cases: account management
|   Informal description   | Customer/Manager wants to manage their account|
| :--------------: | :------------------------------------------------------------------: |
|   Actor   | Manager,Customer|
|   Precondition   | Customer/Manager have internet connection|
|  Post condition  |    Account in created |

## Use case: Account creation
#### Manager/Customer wants to create a new account

| Actors Involved  |    Manager,Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Customer/Manager have internet connection|
|  Post condition  |    Account in created |
| Nominal Scenario |   AC1: Customer account is created     |
|     Variants     |    AC2: Manager account is created|
| Exceptions       |  AC3: Error 409: Username already present in the database|

#### Scenario AC1

| Scenario AC1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Customer has internet connection|
| Post condition |  Customer account is created   |
|     Step      |                                Description                                 |
|       1        |   Customer insert site URL in the browser                       |
|       2        |    Click "Register"                              |
|      3       |     Enter Username,Name,Surname,Password and role:not selected  |
|      4       |     Click "Create new account"|
|5             |   Account is inserted into the database                       |

#### Scenario AC2

| Scenario AC2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has internet connection|
| Post condition |  Manager account is created   |
|     Step      |                                Description                                 |
|       1        |   Customer insert site URL in the browser                       |
|       2        |    Click "Register"                              |
|      3       |     Enter Username,Name,Surname,Password and role:manager  |
|      4       |     system show new box for writing personal number|
|5             |   click "Create account"                     |
|6          |   enter personal number                     |
|7             |   system check the validity of the personal number                   |
|8             |   system check if role is correct                    |
|9             |  Insert new account into the database                    |

#### Scenario AC3

| Scenario AC3 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Customer has internet connection|
| Post condition |  Customer account is created   |
|     Step      |                                Description                                 |
|       1        |   Customer insert site URL in the browser                       |
|       2        |    Click "Register"                              |
|      3       |     Enter Username,Name,Surname,Password and role:not selected  |
|      4       |     Click "Create new account"|
|5             |   System check if everything is ok                      |
|6             |   Error 409: Username already present in the database!                    |

## Use case: Access User
#### Manager wants to retrieve users information 

| Actors Involved  |    Manager,Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   |  manager is logged in|
|  Post condition  |    return users  |
| Nominal Scenario |   RU1=return the list of all users    |
|     Variants     |    RU2=return the list of users with specific role,RU3=return a single user with a specific username|
| Exceptions       |  RU4:404 error: user does not exist in database|

#### Scenario RU1

| Scenario RU1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager is logged in|
| Post condition |  show the list of all users   |
|     Step      |                                Description                                 |
|       1        |   Manager goes to user management session          |
|       2        |   manager clicks on “show user’s list” button                          |
|      3       |    System Shows a complete list of users  |

#### Scenario RU2

| Scenario RU2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager is logged in|
| Post condition | The list of users with specific role is shown  |
|     Step      |                                Description                                 |
|       1        |   Manager goes to user management session          |
|       2        |   Clicks on” filter” button     ||      3       |   |    System Shows the list of options that are available for filtering |
|      4    |    Clicks on “role” button  |
|      5      |     Chooses the target role|
|6         |   system shows a list of users based on role          |
#### Scenario RU3

| Scenario RU3 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager is logged in|
| Post condition | a user with specific username is shown  |
|     Step      |                                Description                                 |
|       1        |   Manager goes to user management session          |
|       2        |   Clicks on” filter” button     ||      3       |   |    System Shows the list of options that are available for filtering |
|      4     |   Manager clicks on “username” button  |
|     5    |     System Shows a box that manager is able to write the username in it|
|6            |   Manager writes the specific username  ||7            |  System looks for the written specific username in the database, Matched. ||8           |   System showes a user based on username  |

#### Scenario RU4

| Scenario RU4 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager is logged in|
| Post condition | a: “404 error, user does not exist in database” is shown.
|     Step      |                                Description                                 |
|       1        |   Manager goes to user management session          |
|       2        |   Clicks on” filter” button     ||      3       |   |    System Shows the list of options that are available for filtering |
|      4     |   Manager clicks on “username” button  |
|     5    |     System Shows a box that manager is able to write the username in it|
|6            |   Manager writes the specific username  ||7            |  System looks for the written specific username in the database, no matched. ||8           |   System notifies manager 404 error. User doesn’t exist in the database.  |

## Use case: Delete users
#### Manager wants to delete users from the database
| Actors Involved  |    Manager      |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Manager is logged in. |
|  Post condition  |  The user(s) is deleted from the database.  |
| Nominal Scenario | DU1: Delete a specific user.   |
|     Variants     |                          |
|    Exceptions    | DU2: 404 Error, User doesn’t exist in the database |

#### Scenario DU1

| Scenario DU1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager is logged in. |
| Post condition |  User is deleted from the database.   |
|     Step      |                                Description                                 |
|       1        |   The manager navigates to the username of the user. |
|       2        |    The manager presses the delete button. |
|      3       |     The system looks for user account in the database. Matched. |
|      4       |    The system notifies the manager “Are you sure you want to delete this user?”|
|5             |   The manager presses Yes |
|6             |   User deleted. The system notifies the manager|

#### Scenario DU2
| Scenario DU2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager is logged in. |
| Post condition |  404 Error, User doesn’t exist in the database   |
|     Step      |                                Description                                 |
|       1        |   The manager navigates to the username of the user. |
|       2        |    The manager presses the delete button. |
|      3       |     The system looks for user account in the database. No match. |
|      4       |    The system notifies the manager "404 error. User doesn’t exist in the database".|

## Use case: Cart Managment
#### Customer wants to buy products and add and remove products, Delete all the cart
| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Customers must have an account and successfully logged in |
|  Post condition  |  Customer could be adding products in the cart  |
| Nominal Scenario | Customer could be adding products in the cart, Delete the product of the cart, The order has been registered, Delete the Cart     |
|     Variants     |      The product adds to cart successfully, Delete the product and show the price, product that is not in the cart, User does not have a cart, does not represent an existing product, represents a product that has already been sold, The order has been registered successfully, logged user does not have a cart, The logged user has an empty cart,    Delete the cart successfully, Current user does not have a cart          |
|    Exceptions    |     Return Error 404 ,   Return Error 409                   |

## Use case: Add the product to the cart 
### Scenario 
Customer could be adding products in the cart

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Show the product to customer       |
|  Post condition  |  The product add to cart Scenario |                                       |
|     Variants     |                          |
|    Exceptions    |                         |
|     Step      |                                Description                                 |
|       1        |   Customer search the products and filter it                                                                         |
|       2        |    System shows the products based on the search                                                                        |
|      3       |     Customer select an Item                                                             |
|  4 |  System shows the details of product (code, sellingPrice, model, category, arrivalDate)   |
|  5 |  Customer clicks on Add products to the cart    |
|  6 |  System adds the product to the cart    |
|  7 |  Customer clicks on the cart    |
|  8 |  System shows the products in the cart     |

 ## Use case: Delete the product from the cart  
### Scenario 1
Delete the products of the cart

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | The products available in the cart       |
|  Post condition  |  Delete the product and show the new price |                                       |
|     Variants     |                          |
|    Exceptions    |                         |
|     Step      |                                Description                                 |
|       1        |   Click on the "Cart" button                                                                        |
|       2        |    System enter to the Cart section                                                                        |
|      3       |     Customer searches the products in the cart (product id: at least 6 characters long)                                                             |
|  4 |  System shows the history based on the search    |
|  5 |  Customer press "Delete" button     |
|  6 |  System delete the product from cart    |

### Scenario 2
The product is not in the cart

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Customer is in their cart cart       |
|  Post condition  |  Product is not in the cart |                                       |
|     Variants     |                          |
|    Exceptions    | Return Error 404                        |
|     Step      |                                Description                                 |
|       1        |   Customers Search the products in the cart (product id: at least 6 characters long)                                                                         |
|       2        |    System returns a 404 error if productId represents a product that is not in the cart                                                                       |

### Scenario 3
Customer does not have a cart

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | The cart is not available     |
|  Post condition  |  User does not have a cart |                                       |
|     Variants     |                          |
|    Exceptions    | Return Error 404                        |
|     Step      |                                Description                                 |
|       1        |   Customers press on the "Cart" Button                                                                         |
|       2        |    Return a 404 error if user does not have a cart                                                                       |

### Scenario 4
Does not represent an existing product

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Enter to the Cart     |
|  Post condition  |  Does not represent an existing productt |                                       |
|     Variants     |                          |
|    Exceptions    | Return Error 404                        |
|     Step      |                                Description                                 |
|       1        |  Customers search the products in the cart (product id: at least 6 characters long)                                                                          |
|       2        |   System returns a 404 error if productId does not represent an existing product                                                                 |

### Scenario 5
 Represents a product that has already been sold 

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Enter to the Cart     |
|  Post condition  |  Represents a product that has already been sold |                                       |
|     Variants     |                          |
|    Exceptions    | Return Error 409                        |
|     Step      |                                Description                                 |
|       1        |  Search the products in the cart (product id: at least 6 characters long)                                                                           |
|       2        |  System returns a 409 error if productId represents a product that has already been sold                                                                  |

 ## Use case: The order has been registered   
### Scenario 1
The order has been registered

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   |  Customer is logged in and have a cart and add the product to cart       |
|  Post condition  |  The order has been registered |                                       |
|     Variants     |                          |
|    Exceptions    |                         |
|     Step      |                                Description                                 |
|       1        |   Customers Click on "Cart" button                                                                          |
|       2        |    System shows history of cart                                                                        |
|      3       |     System Calculate whole price                                                               |
|  4 |  System shows the price   |
|  5 |  System shows the payment date as the current date, in format YYYY-MM-DD     |
|  6 |  The order has been registered by system   |

### Scenario 2
The order has not been registered in the cart
| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   |  Customer is Logged in       |
|  Post condition  |  The order has not been registered in the cart |                                       |
|     Variants     |                          |
|    Exceptions    | 404 error if the logged user does not have a cart                        |
|     Step      |                                Description                                 |
|       1        |   Customers Click on "Cart" button                                                                          |
|       2        |    System shows 404 error if user does not have a cart                                                                         |

### Scenario 3
The Cart is empty
| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   |  Customer is Logged in       |
|  Post condition  |  The order has not been registered in the cart |                                       |
|     Variants     |                          |
|    Exceptions    | 404 error if the logged user has an empty cart                        |
|     Step      |                                Description                                 |
|       1        |   Customers Click on "Cart" button                                                                          |
|       2        |    Show 404 error if the user has an empty cart                                                                           |

## Use case: Delete the Cart  
### Scenario 1
The cart is available for deleting

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   |  Enter to the cart section       |
|  Post condition  |  Delete the cart |                                       |
|     Variants     |                          |
|    Exceptions    |                         |
|     Step      |                                Description                                 |
|       1        |   Customers click on the "Delete cart" button                                                                          |
|       2        |    system Delete the cart                                                                         |

### Scenario 2
The cart is not available

| Actors Involved  |    Customer                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   |  Enter to the cart section       |
|  Post condition  |  Current user does not have a cart |                                       |
|     Variants     |                          |
|    Exceptions    |    Return 404 Error                     |
|     Step      |                                Description                                 |
|       1        |   Customers click on the "Delete cart" button                                                                          |
|       2        |    Return a 404 error if the current user does not have a cart                                                                          |

## Use cases: product management
|   Informal description   | Manager wants to manage the products|
| :--------------: | :------------------------------------------------------------------: |
|   Actor   | Manager|
|   Precondition   | Manager is logged in|
|  Post condition  |    the desired operation is performed |
## Use case: Product creation 
#### Manager wants to create  a product

| Actors Involved  |    Manager                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Manager has an account and is logged in|
|  Post condition  |    Product is created |
| Nominal Scenario |   PC1: product is created     |
|     Variants     |    |
| Exceptions       |  PC2: error 409,creation of a product already present in the site, PC3: Error, uploaded a product with the wrong arrival date|

#### Scenario PC1

| Scenario PC1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  A new product is added to the product list   |
|     Step      |                                Description                                 |
|       1        |   Manager press "add product"                                                                         |
|       2        |    Manager enters code, selling price, model, category, (optional) arrivalDate, (optional),      sellingDate, (optional) details                                                                 |
|      3       |     Manager press create   |
|      4       |     System checks if product is not already present in product list   |
|      5       |     Product is added to the product list  |
#### Scenario PC2

| Scenario PC2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  an Error (409) is raised   |
|     Step      |                                Description                                 |
|       1        |   Manager press "add product"                                                                         |
|       2        |    Manager enters code, selling price, model, category, (optional) arrivalDate, (optional),      sellingDate, (optional) details                                                                 |
|      3       |     Manager press create   |
|      4       |     System checks if product is not already present in product list   |
|      5       |     product already exists: Error 409  |
#### Scenario PC3

| Scenario PC3 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  an Error  is raised   |
|     Step      |                                Description                                 |
|       1        |   Manager press "add product"                                                                         |
|       2        |    Manager enters code, selling price, model, category, (optional) arrivalDate, (optional),      sellingDate, (optional) details                                                                 |
|      3       |     Manager press create   |
|      4       |     System checks if product is not already present in product list   |
|      5       |     wrong arrivalDate:Error  |

## Use case: registration of the arrival of products with the same model
#### Manager wants to register the arrival of a set of products with the same model

| Actors Involved  |    Manager                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Manager has an account and is logged in|
|  Post condition  |    a list of all the products is returned |
| Nominal Scenario |   PR1: products registration successful     |
|     Variants     |    |
| Exceptions       |  PR2: Error, wrong arrival date|

#### Scenario PR1

| Scenario PR1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  a list with all the products is returned   |
|     Step      |                                Description                                 |
|       1        |   Manager press "register arrival of products"                                                                         |
|       2        |    Manager enters  model, category,details,quantity,arrivaldate,sellingPrice                               |
|      3       |     Manager press Register products  |
|      4       |     System checks if everything is fine   |
|      5       |     set of products is registered and manager is redirected to the products section |
#### Scenario PR2

| Scenario PR2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  Error: wrong sellingDate   |
|     Step      |                                Description                                 |
|       1        |   Manager press "register arrival of products"                                                                         |
|       2        |    Manager enters  model, category,details,quantity,arrivaldate,sellingPrice                               |
|      3       |     Manager press Register products  |
|      4       |     System checks if everything is fine   |
|      5       |     Error: wrong arrival date |

## Use case: mark a product as sold
#### Manager wants to mark a product as sold

| Actors Involved  |    Manager                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | Manager has an account and is logged in|
|  Post condition  |    the product is marked as sold |
| Nominal Scenario |   MS1: product is marked as sold     |
|     Variants     |    |
| Exceptions       |  MS2: Error 404, wrong code,MS3:Error, wrong selling date, MS4: error,product already sold|

#### Scenario MS1

| Scenario MS1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  Product is marked as sold   |
|     Step      |                                Description                                 |
|       1        |   Manager goes into the products section                        |
|       2        |    Manager insert code of the product to be marked as sold                               |
|      3       |     System checks if everything is fine   |
|      4       |     Product is marked as sold|
#### Scenario MS2

| Scenario MS2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  Error 404: code not found  |
|     Step      |                                Description                                 |
|       1        |   Manager goes into the products section                        |
|       2        |    Manager insert code of the product to be marked as sold                               |
|      3       |     System checks if everything is fine   |
|      4       |     Error 404: product with that code does not exist|
#### Scenario MS3

| Scenario MS3 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  Error: wrong selling date  |
|     Step      |                                Description                                 |
|       1        |   Manager goes into the products section                        |
|       2        |    Manager insert code of the product to be marked as sold                               |
|      3       |     System checks if everything is fine   |
|      4       |     Error: wrong selling date|
#### Scenario MS4

| Scenario MS4 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | Manager has an account and is logged in|
| Post condition |  Error: product aready sold |
|     Step      |                                Description                                 |
|       1        |   Manager goes into the products section                        |
|       2        |    Manager insert code of the product to be marked as sold                               |
|      3       |     System checks if everything is fine   |
|      4       |     Error: products is already sold|

## Use case: Retrieve a list of products
#### User wants to retrieve a list of available products

| Actors Involved  |    User                                                                  |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User is logged in|
|  Post condition  |    the list of available products is shown |
| Nominal Scenario |   RP1: Retrieve a list of all the available products     |
|     Variants     |   RP2: Retrieve a list of all the available products with the same category, RP3: Retrieve a list of all the available products with the same model|
| Exceptions       |  |

#### Scenario RP1

| Scenario RP1 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is logged in|
| Post condition |  a list of all the available products is shown   |
|     Step      |                                Description                                 |
|       1        |   User goes into the products section                 |
|       2        |   User press on "show all products"                 |
|       3        |    A list of all the products is shown                       |

#### Scenario RP2

| Scenario RP2 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is logged in|
| Post condition |  a list of all the available products with the same category is shown   |
|     Step      |                                Description                                 |
|       1        |   User goes into the products section                 |
|       2        |   User selects a category and then press on "show all products in this category"                 |
|       3        |    A list of all the products <of the same category is shown                       |

#### Scenario RP3

| Scenario RP3 |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | User is logged in|
| Post condition |  a list of all the available products with the same model is shown   |
|     Step      |                                Description                                 |
|       1        |   User goes into the products section                 |
|       2        |   User selects a model and then press on "show all products with this model"                 |
|       3        |    A list of all the products with the same model is shown                       |



## Use case:Delete product
#### Manager wants to delete  a product

| Actors Involved  |    Manager     |
| :------------: | :------------------------------------------------------------------------: |
| Informal description | :manager wants to delete  products from the database |
|   Precondition   | Manager has an account and is logged in|
|  Post condition  |   product are deleted  |
| Nominal Scenario |   D1: delete a specific product      |
|     Variants     |    |
| Exceptions       |  D2: there is no product to be deleted – error 404|

#### Scenario D1

| Scenario D1|                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | manager logged in, the product has problem or it is out of stock|
| Post condition |  all products are available without any problems.   |
|     Step      |                                Description                                 |
|       1        |  Manager check the product                                                                          |
|       2        |    Manager Check the problem                                                                |
|      3       |     Manager Select the product   |
|      4       |     System highlight selected one if it exists   |
|      5       |     Manager press  “Delete” button  ||      6       |     Syste notifys manager “you want to delete selected product?”  ||      7      |      Manager Press “yes” button  ||      8       |    System removes the product  |

#### Scenario D2

| Scenario D2|                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | manager logged in, the product has problem or it is out of stock|
| Post condition |  all products are available without any problems.   |
|     Step      |                                Description                                 |
|       1        |  Manager checks the product                                                                          |
|       2        |    Manager Checks the problem                                                                |
|      3       |     Manager Selects the product   |
|      4       |     System highlights selected one if it exists   |
|      5       |     Manager press  “Delete” button  ||      6       |     return a 404 error if the selected one does not in the database |
# Glossary
![Glossary class diagram](./Diagrams/glossaryUML.png)

# System Design


# Deployment Diagram

![Deployment Diagram](./Diagrams/DeploymentDiagramV1.png)
