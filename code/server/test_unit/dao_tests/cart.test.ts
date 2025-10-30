import { describe, test, expect, afterEach, jest } from "@jest/globals"

import CartController from "../../src/controllers/cartController"
import CartDAO from "../../src/dao/cartDAO"
import db from "../../src/db/db"
import { Database } from "sqlite3"
import { Role, User } from "../../src/components/user"
import { Cart, ProductInCart } from "../../src/components/cart"
import { Category } from "../../src/components/product"
import { EmptyProductStockError, LowProductStockError, ProductNotFoundError } from "../../src/errors/productError"
import { EmptyCartError, ProductInCartError, ProductNotInCartError } from "../../src/errors/cartError"

jest.mock("../../src/db/db.ts")


const mockProducts: ProductInCart[] = [];
const testCart: Cart = new Cart("test", false, "", 0, mockProducts)
const inputUser: User = new User("test", "test", "test", Role.CUSTOMER, "test", "test")
const cartDAO = new CartDAO()
const model = "test"

afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
});
describe("cartDAO tests", () => {
    describe("/GET requests", () => {
        test("getCart function should resolve a cart", async () => {
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, testCart)
            );
    
            const mockCreateEmptyCart = jest.spyOn(cartDAO, "createEmptyCart").mockImplementation(async () => {
                return 1
            });
    
            const mockGetProductsInCart = jest.spyOn(cartDAO, "getProductsInCart").mockImplementation(async () => {
                return mockProducts;
            });
    
            const result = await cartDAO.getCart(inputUser)
            expect(result).toEqual(testCart)
            mockDBGet.mockRestore()
            mockCreateEmptyCart.mockRestore()
            mockGetProductsInCart.mockRestore()
    
        })
    
        test("getCustomerCarts should resolve the hisotry carts of the customer", async () => {
            const mockProduct2: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockProduct3: ProductInCart = {model: "test2", quantity: 2, category: Category.APPLIANCE, price: 500}
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)
            const mockProducts3: ProductInCart[] = [];
            mockProducts3.push(mockProduct3)
            const testCart2: Cart = new Cart("test", true, "2024-06-09", 10, mockProducts2)
            const testCart3: Cart = new Cart("test", true, "2024-05-15", 500, mockProducts3)
            const mockProducts: any[] = [mockProducts2, mockProducts3]
            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => 
                callback(null, [testCart2, testCart3])
            );
    
            for(const p of mockProducts){
                const mockGetProductsInCart = jest.spyOn(cartDAO, "getProductsInCart").mockImplementation(async () => {
                    const carts: Cart[] = [testCart2, testCart3];
                    const result = await cartDAO.getCustomerCarts(inputUser)
                    expect(result).toEqual(carts)
                    mockDBGet.mockRestore()
                    mockGetProductsInCart.mockRestore()
                    return p
                    
                })
            }
            
        })
    
        test("getAllCarts should resolve all the carts of the customer", () => {
            const mockProduct2: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockProduct3: ProductInCart = {model: "test2", quantity: 2, category: Category.APPLIANCE, price: 500}
            const mockProduct4: ProductInCart = {model: "test3", quantity: 1, category: Category.LAPTOP, price: 300}
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)
            const mockProducts3: ProductInCart[] = [];
            mockProducts3.push(mockProduct3)
            const mockProducts4: ProductInCart[] = [];
            mockProducts4.push(mockProduct4)
            const testCart2: Cart = new Cart("test", true, "2024-06-09", 10, mockProducts2)
            const testCart3: Cart = new Cart("test", true, "2024-05-15", 500, mockProducts3)
            const testCart4: Cart = new Cart("test", false, "", 300, mockProducts3)
            const mockProducts: any[] = [mockProducts2, mockProducts3, mockProducts4]
    
            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => 
                callback(null, [testCart2, testCart3, testCart4])
            );
    
            for(const p of mockProducts){
                const mockGetProductsInCart = jest.spyOn(cartDAO, "getProductsInCart").mockImplementation(async () => {
                    const carts: Cart[] = [testCart2, testCart3];
                    const result = await cartDAO.getAllCarts()
                    expect(result).toEqual(carts)
                    mockDBGet.mockRestore()
                    mockGetProductsInCart.mockRestore()
                    return p
                    
                })
            }
        })
    
    
    })
    
    describe("/POST requests", () => {
        test("add a product to the cart", async () => {
            const mockProduct: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, testCart)
            );
    
            const mockCreateEmptyCart = jest.spyOn(cartDAO, "createEmptyCart").mockImplementation(async () => {
                return 1
            });
            
            const mockIsProductInCart = jest.spyOn(cartDAO, "isProductInCart").mockImplementation(async () => {
                return true
            })

            const mockincreaseQuantity = jest.spyOn(cartDAO, "increaseQuantity").mockImplementation(async () => {
                return true
            })

            const mockAddProductToCart = jest.spyOn(cartDAO, "addProductToCart").mockImplementation(async () => {
                return true
            })

            const mockUpdateTotal = jest.spyOn(cartDAO, "updateTotal").mockImplementation(async () => {
                return true
            })

            const result = await cartDAO.addToCart(inputUser, model)
            expect(result).toEqual(true)
            mockDBGet.mockRestore()
            mockCreateEmptyCart.mockRestore()
            mockIsProductInCart.mockRestore()
            mockincreaseQuantity.mockRestore()
            mockAddProductToCart.mockRestore()
            mockUpdateTotal.mockRestore()
        })  

        test("addProduct should throw a ProductNotFoundError if the product doesn't exist", async () => {
            const mockProduct: ProductInCart = {
                model: "test",
                quantity: 2,
                category: Category.SMARTPHONE,
                price: 0
            }
           const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, "")
                return {} as Database
           })


            await expect(cartDAO.addToCart(inputUser, model)).rejects.toEqual(expect.any(ProductNotFoundError))
            mockDBGet.mockRestore()

        })
        test("addProduct should throw a EmptyProductStockError if the product quantity is = 0", async () => {
            const mockProduct: ProductInCart = {
                model: "test",
                quantity: 0,
                category: Category.SMARTPHONE,
                price: 0
            }
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct)
            const testCart: Cart = new Cart("test", false, "", 0, mockProducts2)
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, mockProduct)
            );

            await expect(cartDAO.addToCart(inputUser, model)).rejects.toEqual(expect.any(EmptyProductStockError))
            
            mockDBGet.mockRestore()

        })
    })
    
    describe("/PATCH requests", () => {
        test("checkoutCart resolve true and checks out the cart", async () => {
            const mockProduct2: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)
            const testCart2: Cart = new Cart("test", false, "", 10, mockProducts2)

            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, testCart2)
            );

            const mockDBRun = jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null, true)
                return {} as Database
            });

            const result = await cartDAO.checkoutCart(inputUser)
            expect(result).toEqual(true)
            mockDBGet.mockRestore()
            mockDBRun.mockRestore()
        })

        test("checkoutCart should throw a ProductNotInCartError if there is no information about the cart", async () => {

            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, "")
            )

            await expect(cartDAO.checkoutCart(inputUser)).rejects.toEqual(expect.any(ProductNotInCartError))
            mockDBGet.mockRestore()
        })

        test("checkoutCart should throw a EmptyCartError if there is no products in the cart", async () => {

            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, { cartID: 1, customer: "test", paid: 0})
            )

            const mockDBGet2 = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => 
                callback(null, [])
            )

            await expect(cartDAO.checkoutCart(inputUser)).rejects.toEqual(expect.any(EmptyCartError))
            mockDBGet.mockRestore()
            mockDBGet2.mockRestore()
        })

        test("checkoutCart should throw an EmptyProductStockError if any product in the cart has zero quantity in stock", async () => {    
            const mockProduct2: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)

            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, { cartID: 1, customer: "test", paid: 0})
                return {} as Database
            })
                

            const mockDBGet2 = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => 
                callback(null, mockProducts2)
            )

            const mockDBGet3 = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, { model: "test", quantity: 0 })
            )
    
            await expect(cartDAO.checkoutCart(inputUser)).rejects.toEqual(expect.any(EmptyProductStockError))
            mockDBGet.mockRestore()
            mockDBGet2.mockRestore();
            mockDBGet3.mockRestore();
        });

        test("checkoutCart should throw a LowProductStockError if product quantity in cart > product quantity in stock", async () => {    
            const mockProduct2: ProductInCart = {model: "test", quantity: 5, category: Category.SMARTPHONE, price: 10}
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)

            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, { cartID: 1, customer: "test", paid: 0})
                return {} as Database
            }
            )

            const mockDBGet2 = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => 
                callback(null, mockProducts2)
            )

            const mockDBGet3 = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, { model: "test", quantity: 3 })
            )
    
            await expect(cartDAO.checkoutCart(inputUser)).rejects.toEqual(expect.any(LowProductStockError))
            mockDBGet.mockRestore()
            mockDBGet2.mockRestore();
            mockDBGet3.mockRestore();
        });
    })

    describe("/DELETE requests", () => {
        test("removeProductFromCart resolve true and removes a product from the cart", async () => {
            const mockProduct2: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)

            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, { model: "test", category: Category.SMARTPHONE, price: 10 })
                return {} as Database
            })

            const mockDBGet2 = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, mockProduct2)
            );

            const mockGetProductInCart = jest.spyOn(cartDAO, "getProductInCart").mockImplementation(async () => {
                return mockProduct2
            })

            const mockDecreaseQuantity = jest.spyOn(cartDAO, "decreaseQuantity").mockImplementation(async () => {
                return true
            })

            const mockDeleteProductFromCart = jest.spyOn(cartDAO, "DeleteProductFromCart").mockImplementation(async () => {
                return true
            })

            const mockUpdateTotal = jest.spyOn(cartDAO, "updateTotal").mockImplementation(async () => {
                return true
            })

            const result = await cartDAO.removeProductFromCart(inputUser, model)
            expect(result).toEqual(true)
            mockDBGet.mockRestore()
            mockGetProductInCart.mockRestore()
            mockDecreaseQuantity.mockRestore()
            mockDeleteProductFromCart.mockRestore()
            mockUpdateTotal.mockRestore()
        })

        test("removeProductFromCart should reject a ProductNotFoundError error if the product model doesn't exist", async () => {
            const mockProduct = {model: "testModel", category: Category.SMARTPHONE, quantity: 5, details: "", sellingPrice: 10, arrivalDate: ""}
            const mockProduct2 : ProductInCart = {
                model: "test2",
                quantity: 0,
                category: Category.SMARTPHONE,
                price: 0
            };
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)
            const testCart2 = {customer: "test", cartID: 1, paid: false, paymentDate: "", total: 10, products: mockProducts2}

            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null, mockProducts2)
                return {} as Database
            })

            const mockDBGet2 = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, testCart2)
            );

            const mockDBGet3 = jest.spyOn(cartDAO, "getProductInCart").mockImplementation(async () => {
                return mockProduct2
            })
  
            await expect(cartDAO.removeProductFromCart(inputUser, model)).rejects.toEqual(expect.any(ProductNotFoundError))
            mockDBGet.mockRestore()
            mockDBGet2.mockRestore()
            mockDBGet3.mockRestore()
        })

        test("removeProductFromCart should throw a ProductNotFoundError if the product is not in the cart", async () => {
            const mockProduct2: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockProduct : ProductInCart = {
                model: "test2",
                quantity: 0,
                category: Category.SMARTPHONE,
                price: 0
            };
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)
            const testCart2: Cart = new Cart("test", false, "", 10, mockProducts2)

            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null, mockProducts2)
                return {} as Database
            })
            const mockDBGet2 = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, testCart2)
            );
            const mockDBGet3 = jest.spyOn(cartDAO, "getProductInCart").mockImplementation(async () => {
                return mockProduct
            })

            await expect(cartDAO.removeProductFromCart(inputUser, model)).rejects.toEqual(expect.any(ProductNotFoundError))
            mockDBGet.mockRestore()
            mockDBGet2.mockRestore()
            mockDBGet3.mockRestore()
        })

        test("removeProductFromCart should throw a ProductNotInCartError if there is no cart", async () => {
            const mockProduct2: ProductInCart = {model: "test", quantity: 1, category: Category.SMARTPHONE, price: 10}
            const mockProducts2: ProductInCart[] = [];
            mockProducts2.push(mockProduct2)
            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null, mockProducts2)
                return {} as Database
            })

            const mockDBGet2 = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, "")
            );

            await expect(cartDAO.removeProductFromCart(inputUser, model)).rejects.toEqual(expect.any(ProductNotInCartError))
            mockDBGet.mockRestore()
            mockDBGet2.mockRestore()
        })

        test("clearCart should resolve true and clear the cart", async () => {
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, testCart)
            );

            const mockDBRun = jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null, true)
                return {} as Database
            });

            const result = await cartDAO.clearCart(inputUser)
            expect(result).toEqual(true)
            mockDBGet.mockRestore()
            mockDBRun.mockRestore()
        })

        test("clearCart should reject a ProductNotInCartError if there is no info about the cart", async () => {
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => 
                callback(null, "")
            );

            const mockDBRun = jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null, true)
                return {} as Database
            });

            await expect(cartDAO.clearCart(inputUser)).rejects.toEqual(expect.any(ProductNotInCartError))
            mockDBRun.mockRestore()
        })

        test("deleteAllCarts should resolve true and delete all carts", async () => {
            const mockDBRun = jest.spyOn(db, "run").mockImplementation((sql, callback) => {
                callback(null)
                return {} as unknown as Database
            });

            const result = await cartDAO.deleteAllCarts()
            expect(result).toEqual(true)
            mockDBRun.mockRestore()
        })
    })
})
