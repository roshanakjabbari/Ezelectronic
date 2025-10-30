import { test, expect, jest, describe, beforeEach, afterEach, afterAll, beforeAll } from "@jest/globals"
import request from 'supertest'
import { app } from "../index"
import {cleanup} from "../src/db/cleanup"
import { Cart, ProductInCart } from "../src/components/cart"
import { Category } from "../src/components/product"
import db from "../src/db/db"

const routePath = "/ezelectronics" // Base route path for the API

const customer = { username: "customer", name: "customer", surname: "customer", password: "customer", role: "Customer"}
const customer2 = { username: "customer2", name: "customer", surname: "customer", password: "customer", role: "Customer"}
const admin = { username: "admin", name: "admin", surname: "admin", password: "admin", role: "Admin"}
const admin1 = { username: "admin1", name: "admin", surname: "admin", password: "admin", role: "Admin"}

// Cookies for the users
let customerCookie: string
let adminCookie: string
let admin1Cookie: string
let customer2Cookie: string

// Helper functions
const postUser = async (userInfo: any) => {
    await request(app)
        .post(`${routePath}/users`)
        .send(userInfo)
        .expect(200)
}

const login = async (userInfo: any) => {
    return new Promise<string>((resolve, reject) => {
        request(app)
            .post(`${routePath}/sessions`)
            .send(userInfo)
            .expect(200)
            .end((err, res) => {
                if (err) {
                    reject(err)
                }
                resolve(res.header["set-cookie"][0])
            })
    })
}

// Before running tests, clean the database and set up initial users
beforeAll(async () => {
    cleanup()
    await postUser(admin)
    adminCookie = await login(admin)
    await postUser(admin1)
    admin1Cookie = await login(admin1)
    await postUser(customer)
    customerCookie = await login(customer)
    await postUser(customer2)
    customer2Cookie = await login(customer2)
})

// After running tests, clean the database
afterAll(() => {
    cleanup()
})

describe("users routes integration tests", () => {
    describe("POST routes", ()=>{
        test("it should return 409 error when username represent an user that is already in the DB ", async ()=>{
            await request(app)
            .post(`${routePath}/users`)
            .set("Cookie", adminCookie)
            .send(admin)
            .expect(409)

        })
    })
    describe("GET routes", ()=>{

        test("it should return all users", async ()=>{
            const users=await request(app)
            .get(`${routePath}/users`)
            .set("Cookie", adminCookie)
            .expect(200)
    
            expect(users.body).toHaveLength(4)
            expect(users.body[0].username).toBe("admin")
            expect(users.body[1].username).toBe("admin1")
            expect(users.body[2].username).toBe("customer")
            expect(users.body[3].username).toBe("customer2")
        })

        test("it should return a 401 error (unauthorized) if the caller is not an admin!", async ()=>{
            await request(app)
            .get(`${routePath}/users`)
            .set("Cookie", customerCookie)
            .expect(401)
        })

        test("it should return the list of users with a specific role: admin",async()=>{
            const response=await request(app)
            .get(`${routePath}/users/roles/Admin`)
            .set("Cookie", adminCookie)
            .expect(200)

            expect(response.body).toHaveLength(2)
            expect(response.body[0].username).toBe(admin.username)
        })

        test("it should return a 401 error (unauthorized) if the caller is not an admin!",async()=>{
            const response=await request(app)
            .get(`${routePath}/users/roles/Customer`)
            .set("Cookie", customerCookie)
            .expect(401)
        })

        test("it should return an user with his info, and user is admin",async()=>{
            const response=await request(app)
            .get(`${routePath}/users/customer`)
            .set("Cookie", adminCookie)
            .expect(200)

            expect(response.body.username).toBe(customer.username)
        })

        test("if a customer tries to get other users info, he will get his own",async()=>{
            const response=await request(app)
            .get(`${routePath}/users/admin`)
            .set("Cookie", customerCookie)
            .expect(200)

            expect(response.body.username).toBe(customer.username)
        })

        test("if an admin tries to get info about an users that doesn't exist, a 404 error must be thrown",async()=>{
            const response=await request(app)
            .get(`${routePath}/users/customer1`)
            .set("Cookie", customerCookie)
            .expect(404)
        })


    })

    describe("DELETE routes", ()=>{

        test("should return a 404 error if username represent an user that doesn't exist in the DB",async()=>{
            await request(app)
                .delete(`${routePath}/users/customer1`)
                .set("Cookie", adminCookie)
                .expect(404)
        })

        test("should return a 401 error the user calling the route is not an admin",async()=>{
            await request(app)
                .delete(`${routePath}/users/customer`)
                .set("Cookie", customerCookie)
                .expect(401)
        })

        test("should return a 401 error the user calling the route is an admin and the username is of another admin",async()=>{
            await request(app)
                .delete(`${routePath}/users/admin1`)
                .set("Cookie", adminCookie)
                .expect(401)
        })
        test("delete an user from the DB as an admin user",async()=>{
            await request(app)
                .delete(`${routePath}/users/customer`)
                .set("Cookie", adminCookie)
                .expect(200)
            //verify the deletion happened
            const users=await request(app)
            .get(`${routePath}/users`)
            .set("Cookie", adminCookie)
            .expect(200)
            
            //admins and customer2 should be left in the DB
            expect(users.body).toHaveLength(3)
            expect(users.body[0].username).toBe("admin")
            expect(users.body[1].username).toBe("admin1")
            expect(users.body[2].username).toBe("customer2")
        })

        test("a 401 error should be thrown if a customer try to access this route",async()=>{
            await request(app)
                .delete(`${routePath}/users/customer2`)
                .set("Cookie", customer2Cookie)
                .expect(401)
        })
        test("delete all user from the DB as an admin user",async()=>{
            await request(app)
                .delete(`${routePath}/users`)
                .set("Cookie", adminCookie)
                .expect(200)

            //verify the deletion happened
            const users=await request(app)
            .get(`${routePath}/users`)
            .set("Cookie", adminCookie)
            .expect(200)

            //only the admins should be left in the DB
            expect(users.body).toHaveLength(2)
            expect(users.body[0].username).toBe("admin")
            expect(users.body[1].username).toBe("admin1")
            await postUser(customer)
            customerCookie = await login(customer)
            await postUser(customer2)
            customer2Cookie = await login(customer2)
        })
    })

    describe("PATCH routes", ()=>{
        test("update of an user from the DB should return the update user",async()=>{
            const updatedAdmin=await request(app)
                .patch(`${routePath}/users/admin`)
                .set("Cookie", adminCookie)
                .send({ name: "updatedAdmin", surname: "admin", role: "Admin",address:"via rossi 10",birthdate:"2000-01-01"})
                .expect(200)

            //the returned value should be the updated user
            expect(updatedAdmin.body).toStrictEqual({ username:"admin",name: "updatedAdmin", surname: "admin", role: "Admin",address:"via rossi 10",birthdate:"2000-01-01"})               
            //verify the update actually happened
            const user=await request(app)
            .get(`${routePath}/users/admin`)
            .set("Cookie", adminCookie)
            .expect(200)

            expect(user.body.name).toBe("updatedAdmin")
        })
        test("update of an user that doesn't exist should return a 404 error",async()=>{
                await request(app)
                .patch(`${routePath}/users/nonexistantuser`)
                .set("Cookie", adminCookie)
                .send({ name: "updatedAdmin", surname: "admin", role: "Admin",address:"via rossi 10",birthdate:"2000-01-01"})
                .expect(404)
        })

        test("update of another user should return a 401 error",async()=>{
            await request(app)
            .patch(`${routePath}/users/admin1`)
            .set("Cookie", adminCookie)
            .send({ name: "updatedAdmin", surname: "admin", role: "Admin",address:"via rossi 10",birthdate:"2000-01-01"})
            .expect(401)
         })

         test("update of an user with the new  birthdate being after the current date should return 400 error",async()=>{
            await request(app)
            .patch(`${routePath}/users/admin1`)
            .set("Cookie", adminCookie)
            .send({ name: "updatedAdmin", surname: "admin", role: "Admin",address:"via rossi 10",birthdate:"2040-01-01"})
            .expect(400)
         })
    })




})