import { test, expect, jest, describe, beforeEach, afterEach, afterAll, beforeAll } from "@jest/globals"
import request from 'supertest'
import { app } from "../index"
import {cleanup} from "../src/db/cleanup"
import { Cart, ProductInCart } from "../src/components/cart"
import { Category } from "../src/components/product"
import db from "../src/db/db"

const routePath = "/ezelectronics"
const customer = { username: "customer", name: "customer", surname: "customer", password: "customer", role: "Customer"}
const admin = { username: "admin", name: "admin", surname: "admin", password: "admin", role: "Admin"}
const cart: Cart = new Cart("customer", false, "", 2500, [
    { model: 'model1', quantity: 10, category: Category.LAPTOP, price: 200 },
    { model: 'model2', quantity: 5, category: Category.SMARTPHONE, price: 100 }
])
const testcart = {customer: "customer", cartID: 1, paid: false, paymentDate: "", total: 100}
let customerCookies: string
let adminCookies: string
const model = "test"

const postUser = async (userInfo: any) => {
    await request(app)
    .post(`${routePath}/users`)
    .send(userInfo)
    .expect(200)
}

const login = async (userInfo: any) => {
    return new Promise<string> ((resolve, reject) => {
        request(app)
            .post(`${routePath}/sessions`)
            .send(userInfo)
            .expect(200)
            .end((err, res) => {
                if(err) {
                    reject (err)
                }
                resolve(res.header["set-cookie"][0])
            })
    })
}
beforeAll(async () => {
    cleanup()
    // await postUser(admin)
    // adminCookies = await login(admin)
    await postUser(customer)
    customerCookies = await login(customer)
})
// beforeEach(async() => {
//     db.run("INSERT INTO carts (customer, cartID, paid, paymentDate, total) VALUES (?, ?, ?, ?)", ['customer', 1, false, "", 100]);
//     db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [1, 'model1', 10, 'Laptop', 200]);
//     db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [1, 'model2', 5, 'Smartphone', 100]);
//     db.run("INSERT INTO products (model, category, quantity, sellingPrice) VALUES (?, ?, ?, ?)", ['model1', 'Laptop', 50, 20])
//     db.run("INSERT INTO products (model, category, quantity, sellingPrice) VALUES (?, ?, ?, ?)", ['model2', 'Smartphone', 50, 10])
// })
afterAll(() => {
    cleanup()
})

describe("Route unit tests", () => {
    describe("/GET", () => {
        test("it should return the customer cart", async () => {
            const req = await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)
            .expect(200)

            expect(req.body).toEqual({customer: "customer", paid: false, paymentDate: null, total: 0, products: []})
        })

        test("it should return the customer cart with products in cart", async () => {
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [1, 'model1', 10, 'Laptop', 200]);
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [1, 'model2', 5, 'Smartphone', 100]);
            
            const req = await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)
            .expect(200)

            expect(req.body).toEqual({customer: "customer", paid: false, paymentDate: null, total: 0, products: [
                { model: 'model1', quantity: 10, category: Category.LAPTOP, price: 200 },
                { model: 'model2', quantity: 5, category: Category.SMARTPHONE, price: 100 }]})
        })

        test("it should return the customers paid cart (empty)", async () => {
            const req = await request(app)
            .get(`${routePath}/carts/history`)
            .send(customer)
            .set('Cookie', customerCookies)
            .expect(200)

            expect(req.body).toEqual([])
        })

        test("it should return the customers paid cart (not empty)", async () => {
            db.run("INSERT INTO carts (customer, paid, paymentDate, total) VALUES (?, ?, ?, ?)", ['customer', true, "2024-05-16", 100]);

            const req = await request(app)
            .get(`${routePath}/carts/history`)
            .send(customer)
            .set('Cookie', customerCookies)
            .expect(200)

            expect(req.body).toEqual([{customer: 'customer', paid: true, paymentDate: "2024-05-16", total: 100, products: []}])
        })

        test("it should return all the customers carts", async() => {
            await postUser(admin)
            adminCookies = await login(admin)

            const req = await request(app)
            .get(`${routePath}/carts/all`)
            .send(customer)
            .set('Cookie', adminCookies)
            .expect(200)

            expect(req.body).toEqual([{customer: "customer", paid: false, paymentDate: null, total: 0, products: [{ model: 'model1', quantity: 10, category: Category.LAPTOP, price: 200 },
                { model: 'model2', quantity: 5, category: Category.SMARTPHONE, price: 100 }]}, 
                {customer: 'customer', paid: true, paymentDate: "2024-05-16", total: 100, products: []}, 
            ])
            
        })

        test("it should return all the customers carts (no previous carts)", async() => { 
            db.run("DELETE FROM carts");

            const req = await request(app)
            .get(`${routePath}/carts/all`)
            .send(customer)
            .set('Cookie', adminCookies)
            .expect(200)

            expect(req.body).toEqual([])
            
        })
    })

    describe("/POST", () => {
        test("it should add a product to the cart", async () => {
        db.run("INSERT INTO carts (customer, cartID, paid, paymentDate, total) VALUES (?, ?, ?, ?, ?)", ['customer', 6, false, "", 100]);

        await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set("Cookie", customerCookies);

        await request(app)
            .post(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)

        })  
    })

    describe("/PATCH", () => {
        test("it should checkout the cart", async () => {
            db.run("INSERT INTO carts (customer, cartID, paid, paymentDate, total) VALUES (?, ?, ?, ?, ?)", ['customer', 4, false, "", 100]);
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [4, 'model1', 10, 'Laptop', 200]);
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [4, 'model2', 5, 'Smartphone', 100]);
            db.run("INSERT INTO products (model, category, quantity, sellingPrice) VALUES (?, ?, ?, ?)", ['model1', 'Laptop', 50, 20])
            db.run("INSERT INTO products (model, category, quantity, sellingPrice) VALUES (?, ?, ?, ?)", ['model2', 'Smartphone', 50, 10])
        
            await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)

            await request(app)
            .patch(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)
        })
    })

    describe("/DELETE", () => {
        test("it should remove a product from the cart", async () => {
            db.run("INSERT INTO carts (customer, cartID, paid, paymentDate, total) VALUES (?, ?, ?, ?, ?)", ['customer', 2, false, "", 100]);
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [2, 'model1', 10, 'Laptop', 200]);
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [2, 'model2', 5, 'Smartphone', 100]);
            
            const req = await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)

            req.body.products.map(async (p: any) =>{
                await request(app)
                .delete(`${routePath}/carts/products/${p.model}`)
                .send(customer)
                .set('Cookie', customerCookies)
            });
            
        })

        test("it should clear the cart", async() => {
            db.run("INSERT INTO carts (customer, cartID, paid, paymentDate, total) VALUES (?, ?, ?, ?, ?)", ['customer', 5, false, "", 100]);
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [5, 'model1', 10, 'Laptop', 200]);
            db.run("INSERT INTO ProductInCart (cartID, model, quantity, category, price) VALUES (?, ?, ?, ?, ?)", [5, 'model2', 5, 'Smartphone', 100]);

        
            await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)

            await request(app)
            .delete(`${routePath}/carts/current`)
            .send(customer)
            .set('Cookie', customerCookies)
        })

        test("it should clear the cart (empty cart)", async() => {
            db.run("INSERT INTO carts (customer, paid, paymentDate, total) VALUES (?, ?, ?, ?)", ['customer', false, "", 100]);

            await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)

            await request(app)
            .delete(`${routePath}/carts/current`)
            .send(customer)
            .set('Cookie', customerCookies)
        })

        test("it should clear the cart cart (no cart)", async() => {
            await request(app)
            .get(`${routePath}/carts`)
            .send(customer)
            .set('Cookie', customerCookies)

            await request(app)
            .delete(`${routePath}/carts/current`)
            .send(customer)
            .set('Cookie', customerCookies)
        })

        test("it should delete all the carts", async () => {
            await request(app)
            .delete(`${routePath}/carts`)
            .send(admin)
            .set('Cookie', adminCookies)
        })
    })


})
