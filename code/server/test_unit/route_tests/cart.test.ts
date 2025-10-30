import { test, expect, jest, describe, beforeEach, afterEach, afterAll } from "@jest/globals"
import request from 'supertest'
import { app } from "../../index"

import CartController from "../../src/controllers/cartController"
import Authenticator from "../../src/routers/auth"
import ErrorHandler from "../../src/helper"
import {Role, User} from "../../src/components/user"
import {Cart} from "../../src/components/cart"
import { Category } from "../../src/components/product"
import { EmptyProductStockError, LowProductStockError, ProductNotFoundError } from "../../src/errors/productError"
import { EmptyCartError, ProductNotInCartError } from "../../src/errors/cartError"

const baseURL = "/ezelectronics"

jest.mock("../../src/controllers/cartController")
jest.mock("../../src/routers/auth")

const testCart: Cart = new Cart("", false, "", 0, [])
const inputUserCustomer = { username: "test", name: "test", surname: "test", role: "Customer", address: "test", birthdate: "test" }

describe("/GET requests", () => {
    describe("get current cart", () => {
        test("it returns the current cart", async () => {
            jest.spyOn(CartController.prototype, "getCart").mockResolvedValueOnce(testCart)
    
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
    
            const response = await request(app).get(baseURL + "/carts").send(inputUserCustomer)
    
            expect(response.status).toBe(200)
            expect(CartController.prototype.getCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.getCart).toHaveBeenCalledWith(inputUserCustomer)
        })
    })

    describe("get customer carts", () => {
        test("it should return the customer carts", async () => {
    
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(CartController.prototype, "getCustomerCarts").mockResolvedValueOnce([testCart])
            const response = await request(app).get(baseURL + "/carts/history").send(inputUserCustomer)
            expect(response.status).toBe(200)
            expect(CartController.prototype.getCustomerCarts).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.getCustomerCarts).toHaveBeenCalledWith(inputUserCustomer)
        })
    })

    describe("get all carts", () => {
        test("it should get all the carts", async () => {
            jest.spyOn(CartController.prototype, "getAllCarts").mockResolvedValueOnce([testCart])
    
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isAdminOrManager").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
            
            const response = await request(app).get(baseURL + "/carts/all")
            expect(response.status).toBe(200)
            expect(CartController.prototype.getAllCarts).toHaveBeenCalledTimes(1)
        })
    })
})


describe("/POST requests", () => {
    afterEach(() => {
        jest.clearAllMocks();
        jest.restoreAllMocks();
    });
    describe("add product to cart", () => {
        test("it should add a product to the cart", async () => {
        const model = "test"
        jest.spyOn(CartController.prototype, "addToCart").mockResolvedValueOnce(true);
    
        jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
            return next();
        })
        jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
            req.user = inputUserCustomer;
            req.body.model = model;
            return next();
        })
        jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
            return next();
        })
        jest.mock('express-validator', () => ({
            body: jest.fn().mockImplementation(() => ({
                isString: () => ({ isLength: () => ({}) }),
                notEmpty: () => ({ isLength: () => ({}) })
            })),
        }))
    
        const response = await request(app).post(baseURL + "/carts").send(inputUserCustomer)
        expect(response.status).toBe(200)
        expect(CartController.prototype.addToCart).toHaveBeenCalledTimes(1)
        expect(CartController.prototype.addToCart).toHaveBeenCalledWith(inputUserCustomer, model)
        
        })

        test("product model doesn't exist, 404 error", async () => {
            const model = "test"
        jest.spyOn(CartController.prototype, "addToCart").mockImplementation(() => {
            return Promise.reject(new ProductNotFoundError);
        });
    
        jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
            return next();
        })
        jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
            req.user = inputUserCustomer;
            req.body.model = model;
            return next();
        })
        jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
            return next();
        })
        jest.mock('express-validator', () => ({
            body: jest.fn().mockImplementation(() => ({
                isString: () => ({ isLength: () => ({}) }),
                notEmpty: () => ({ isLength: () => ({}) })
            })),
        }))
    
        const response = await request(app).post(baseURL + "/carts").send(inputUserCustomer)
        expect(response.status).toBe(404)
        expect(CartController.prototype.addToCart).toHaveBeenCalledTimes(1)
        expect(CartController.prototype.addToCart).toHaveBeenCalledWith(inputUserCustomer, model)
        
        })

        test("product stock quantity = 0, 409 error", async () => {
            const model = "test"
        jest.spyOn(CartController.prototype, "addToCart").mockImplementation(() => {
            return Promise.reject(new EmptyProductStockError);
        });
    
        jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
            return next();
        })
        jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
            req.user = inputUserCustomer;
            req.body.model = model;
            return next();
        })
        jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
            return next();
        })
        jest.mock('express-validator', () => ({
            body: jest.fn().mockImplementation(() => ({
                isString: () => ({ isLength: () => ({}) }),
                notEmpty: () => ({ isLength: () => ({}) })
            })),
        }))
    
        const response = await request(app).post(baseURL + "/carts").send(inputUserCustomer)
        expect(response.status).toBe(409)
        expect(CartController.prototype.addToCart).toHaveBeenCalledTimes(1)
        expect(CartController.prototype.addToCart).toHaveBeenCalledWith(inputUserCustomer, model)
        
        })
    })
})

describe("/PATCH requests", () => {
    afterEach(() => {
        jest.clearAllMocks();
        jest.restoreAllMocks();
    });
    describe("checkout cart", () => {
        afterAll(() => {
            jest.restoreAllMocks();
        });
        test("it should checkout the cart", async () => {
    
        jest.spyOn(CartController.prototype, "checkoutCart").mockResolvedValueOnce(true);

        jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
            return next();
        })
        jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
            req.user = inputUserCustomer;
            return next();
        })
        jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
            return next();
        })

        const response = await request(app).patch(baseURL + "/carts").send(inputUserCustomer)
        expect(response.status).toBe(200)
        expect(CartController.prototype.checkoutCart).toHaveBeenCalledTimes(1)
        expect(CartController.prototype.checkoutCart).toHaveBeenCalledWith(inputUserCustomer)
        })

        test("no information about the cart, 404 error", async () => {
             
            jest.spyOn(CartController.prototype, "checkoutCart").mockImplementation(() => {
                return Promise.reject(new ProductNotInCartError);
            });
        
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
        
            const response = await request(app).patch(baseURL + "/carts").send(inputUserCustomer)
            expect(response.status).toBe(404)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledWith(inputUserCustomer)
            
        })

        test("no product in cart, 400 error", async () => {

            jest.spyOn(CartController.prototype, "checkoutCart").mockImplementation(() => {
                return Promise.reject(new EmptyCartError);
            });
        
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
        
            const response = await request(app).patch(baseURL + "/carts").send(inputUserCustomer)
            expect(response.status).toBe(400)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledWith(inputUserCustomer)
            
        })

        test("product stock quantity = 0, 409 error", async () => {

            jest.spyOn(CartController.prototype, "checkoutCart").mockImplementation(() => {
                return Promise.reject(new EmptyProductStockError);
            });
        
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
        
            const response = await request(app).patch(baseURL + "/carts").send(inputUserCustomer)
            expect(response.status).toBe(409)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledWith(inputUserCustomer)
            
        })

        test("product in cart quantity > product stock quantity, 409 error", async () => {

            jest.spyOn(CartController.prototype, "checkoutCart").mockImplementation(() => {
                return Promise.reject(new LowProductStockError);
            });
        
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
        
            const response = await request(app).patch(baseURL + "/carts").send(inputUserCustomer)
            expect(response.status).toBe(409)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.checkoutCart).toHaveBeenCalledWith(inputUserCustomer)
            
        })
    })
})

describe("/DELETE requests", () => {
    describe("remove product from cart", () => {
        afterEach(() => {
            jest.clearAllMocks();
            jest.restoreAllMocks();
        });
        test("it should remove product from the cart", async () => {
            jest.spyOn(CartController.prototype, "removeProductFromCart").mockResolvedValueOnce(true)
            const model = "model";
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                req.model = model;
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
            jest.mock('express-validator', () => ({
                body: jest.fn().mockImplementation(() => ({
                    isString: () => ({ isLength: () => ({}) }),
                    notEmpty: () => ({ isLength: () => ({}) })
                })),
            }))
            const response = await request(app).delete(baseURL + "/carts/products/model").send(inputUserCustomer)
            expect(response.status).toBe(200)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledWith(inputUserCustomer, model)
        })

        test("product model doesn't exist, 404 error", async () => {
            const model = "model";
            const unavailableModel = "test2"
            jest.spyOn(CartController.prototype, "removeProductFromCart").mockImplementation(() => {
                return Promise.reject(new ProductNotFoundError);
            });
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                req.model = unavailableModel;
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
            jest.mock('express-validator', () => ({
                body: jest.fn().mockImplementation(() => ({
                    isString: () => ({ isLength: () => ({}) }),
                    notEmpty: () => ({ isLength: () => ({}) })
                })),
            }))
            const response = await request(app).delete(baseURL + "/carts/products/model").send(inputUserCustomer)
            expect(response.status).toBe(404)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledWith(inputUserCustomer, model)
        })

            test("model doesn't represent a valid product, 404 error", async () => {
                const model = "model"
                jest.spyOn(CartController.prototype, "removeProductFromCart").mockImplementation(() => {
                    return Promise.reject(new ProductNotFoundError);
                });

                jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                    return next();
                })
                jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                    req.user = inputUserCustomer;
                    req.body.model = model;
                    return next();
                })
                jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                    return next();
                })
                jest.mock('express-validator', () => ({
                    body: jest.fn().mockImplementation(() => ({
                        isString: () => ({ isLength: () => ({}) }),
                        notEmpty: () => ({ isLength: () => ({}) })
                    })),
                }))

            const response = await request(app).delete(baseURL + "/carts/products/model").send(inputUserCustomer)
            expect(response.status).toBe(404)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledWith(inputUserCustomer, model)
            
            })

            test("no info about the cart, 404 error", async () => {
                const model = "model"
            jest.spyOn(CartController.prototype, "removeProductFromCart").mockImplementation(() => {
                return Promise.reject(new ProductNotInCartError);
            });

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                req.body.model = model;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })
            jest.mock('express-validator', () => ({
                body: jest.fn().mockImplementation(() => ({
                    isString: () => ({ isLength: () => ({}) }),
                    notEmpty: () => ({ isLength: () => ({}) })
                })),
            }))

            const response = await request(app).delete(baseURL + "/carts/products/model").send(inputUserCustomer)
            expect(response.status).toBe(404)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.removeProductFromCart).toHaveBeenCalledWith(inputUserCustomer, model)
            
            })
        })

    describe("clear cart", () => {
        test("it should clear the cart", async () => {
            jest.spyOn(CartController.prototype, "clearCart").mockResolvedValueOnce(true)

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })

            const response = await request(app).delete(baseURL + "/carts/current").send(inputUserCustomer)
            expect(response.status).toBe(200)
            expect(CartController.prototype.clearCart).toHaveBeenCalledTimes(1)
            expect(CartController.prototype.clearCart).toHaveBeenCalledWith(inputUserCustomer)
        })
    })

    describe("delete all carts", () => {
        test("it should delete all the carts", async () => {
            jest.spyOn(CartController.prototype, "deleteAllCarts").mockResolvedValueOnce(true)

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isAdminOrManager").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })

            const response = await request(app).delete(baseURL + "/carts")
            expect(response.status).toBe(200)
            expect(CartController.prototype.deleteAllCarts).toHaveBeenCalledTimes(1)
        })
    })
})