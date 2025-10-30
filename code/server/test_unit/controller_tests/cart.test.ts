import { test, expect, jest, describe } from "@jest/globals"
import CartController from "../../src/controllers/cartController"
import CartDAO from "../../src/dao/cartDAO"
import { Cart } from "../../src/components/cart"
import { Role, User } from "../../src/components/user"

jest.mock("../../src/dao/cartDAO")

const testCart: Cart = new Cart("", false, "", 0, [])
const testUser: User = new User("test", "test", "test", Role.CUSTOMER, "test", "test")
const model = "test"

describe("/GET requests", () => {
    test("it should return a user cart", async () => {
        jest.spyOn(CartDAO.prototype, "getCart").mockResolvedValue(testCart)
        const controller = new CartController()
    
        const response = await controller.getCart(testUser)
    
        expect(response).toBe(testCart)
        expect(CartDAO.prototype.getCart).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.getCart).toHaveBeenCalledWith(testUser)
    })

    test("it should get all the customer's carts", async () => {
        jest.spyOn(CartDAO.prototype, "getCustomerCarts").mockResolvedValue([testCart])
        const controller = new CartController()
    
        const response = await controller.getCustomerCarts(testUser)
    
        expect(response).toEqual([testCart])
        expect(CartDAO.prototype.getCustomerCarts).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.getCustomerCarts).toHaveBeenCalledWith(testUser)
    })
    
    test("it should return all the customers carts", async () => {
        jest.spyOn(CartDAO.prototype, "getAllCarts").mockResolvedValue([testCart])
        const controller = new CartController()
    
        const response = await controller.getAllCarts()
    
        expect(response).toEqual([testCart])
        expect(CartDAO.prototype.getAllCarts).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.getAllCarts).not.toHaveBeenCalledWith(testUser)
    })
})

describe("/POST requests", () => {
    test("it should add a product to the cart", async () => {
        jest.spyOn(CartDAO.prototype, "addToCart").mockResolvedValue(true)
        const controller = new CartController()
    
        const response = await controller.addToCart(testUser, model)
    
        expect(response).toBe(true)
        expect(CartDAO.prototype.addToCart).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.addToCart).toHaveBeenCalledWith(testUser, model)
    })
    
    test("it should checkout the cart", async () => {
        jest.spyOn(CartDAO.prototype, "checkoutCart").mockResolvedValue(true)
        const controller = new CartController()
    
        const response = await controller.checkoutCart(testUser)
    
        expect(response).toBe(true)
        expect(CartDAO.prototype.checkoutCart).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.checkoutCart).toHaveBeenCalledWith(testUser)
    })
})

describe("/DELETE requests", () => {
    test("it should remove a product from the cart", async () => {
        jest.spyOn(CartDAO.prototype, "removeProductFromCart").mockResolvedValue(true)
        const controller = new CartController()
    
        const response = await controller.removeProductFromCart(testUser, model)
    
        expect(response).toBe(true)
        expect(CartDAO.prototype.removeProductFromCart).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.removeProductFromCart).toHaveBeenCalledWith(testUser, model)
    })
    
    test("it should clear the cart", async () => {
        jest.spyOn(CartDAO.prototype, "clearCart").mockResolvedValue(true)
        const controller = new CartController()
    
        const response = await controller.clearCart(testUser)
    
        expect(response).toBe(true)
        expect(CartDAO.prototype.clearCart).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.clearCart).toHaveBeenCalledWith(testUser)
    }) 

    test("it should delete all the customers carts", async () => {
        jest.spyOn(CartDAO.prototype, "deleteAllCarts").mockResolvedValue(true)
        const controller = new CartController()
    
        const response = await controller.deleteAllCarts()
    
        expect(response).toBe(true)
        expect(CartDAO.prototype.deleteAllCarts).toHaveBeenCalledTimes(1)
        expect(CartDAO.prototype.getAllCarts).not.toHaveBeenCalledWith(testUser)
    })
})