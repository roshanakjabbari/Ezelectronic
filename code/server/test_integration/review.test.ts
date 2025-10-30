import { describe, test, expect, beforeAll, afterAll } from "@jest/globals"
import request from 'supertest'
import { app } from "../index"
import { cleanup } from "../src/db/cleanup"

const routePath = "/ezelectronics" // Base route path for the API

// Default user information for testing
const customer = { username: "customer", name: "customer", surname: "customer", password: "customer", role: "Customer" }
const admin = { username: "admin", name: "admin", surname: "admin", password: "admin", role: "Admin" }

// Cookies for the users
let customerCookie: string
let adminCookie: string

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
    await postUser(customer)
    customerCookie = await login(customer)
})

// After running tests, clean the database
afterAll(() => {
    cleanup()
})

describe("Review routes integration tests", () => {
    describe("POST /reviews/:model", () => {
        test("It should add a review to the product", async () => {
            // Add a product first, as reviews require a product to be present
            const product = { model: "iPhone13", category: "Smartphone", details: "Latest model", sellingPrice: 999, quantity: 10, arrivalDate: "2024-01-01" }
            await request(app)
                .post(`${routePath}/products`)
                .set("Cookie", adminCookie)
                .send(product)
                .expect(200)

            // Now, add a review for the product
            const review = { score: 5, comment: "Amazing phone!" }
            await request(app)
                .post(`${routePath}/reviews/${product.model}`)
                .set("Cookie", customerCookie)
                .send(review)
                .expect(200)

            // Fetch the reviews to verify the addition
            const reviews = await request(app)
                .get(`${routePath}/reviews/${product.model}`)
                .set("Cookie", customerCookie)
                .expect(200)

            expect(reviews.body).toHaveLength(1)
            expect(reviews.body[0].model).toBe(product.model)
            expect(reviews.body[0].user).toBe(customer.username)
            expect(reviews.body[0].score).toBe(review.score)
            expect(reviews.body[0].comment).toBe(review.comment)
        })

        test("It should return a 404 error if the product does not exist", async () => {
            const review = { score: 4, comment: "Good product!" }
            await request(app)
                .post(`${routePath}/reviews/NonExistentProduct`)
                .set("Cookie", customerCookie)
                .send(review)
                .expect(404)
        })

        test("It should return a 409 error if the user has already reviewed the product", async () => {
            const review = { score: 5, comment: "Amazing phone!" }
            await request(app)
                .post(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .send(review)
                .expect(409)
        })

        test("It should return a 422 error if score or comment is invalid", async () => {
            await request(app)
                .post(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .send({ score: 6, comment: "Great!" }) // Invalid score
                .expect(422)

            await request(app)
                .post(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .send({ score: 4, comment: "" }) // Empty comment
                .expect(422)
        })
    })

    describe("GET /reviews/:model", () => {
        test("It should return all reviews for a product", async () => {
            const response = await request(app)
                .get(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .expect(200)

            expect(response.body).toHaveLength(1)
            expect(response.body[0].model).toBe("iPhone13")
            expect(response.body[0].user).toBe(customer.username)
            expect(response.body[0].score).toBe(5)
            expect(response.body[0].comment).toBe("Amazing phone!")
        })

        //this test was not specified in the APIs
        // test("It should return a 404 error if the product does not exist", async () => {
        //     await request(app)
        //         .get(`${routePath}/reviews/NonExistentProduct`)
        //         .set("Cookie", customerCookie)
        //         .expect(404)
        // })
    })

    describe("DELETE /reviews/:model", () => {
        test("It should delete the user's review for the product", async () => {
            await request(app)
                .delete(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .expect(200)

            // Verify deletion
            const reviews = await request(app)
                .get(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .expect(200)

            expect(reviews.body).toHaveLength(0)
        })

        test("It should return a 404 error if the review does not exist", async () => {
            await request(app)
                .delete(`${routePath}/reviews/NonExistentProduct`)
                .set("Cookie", customerCookie)
                .expect(404)
        })
    })

    describe("DELETE /reviews/:model/all", () => {
        test("It should delete all reviews for a product", async () => {
            // Add a review again to delete it as an admin
            const review = { score: 4, comment: "Nice phone!" }
            await request(app)
                .post(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .send(review)
                .expect(200)

            await request(app)
                .delete(`${routePath}/reviews/iPhone13/all`)
                .set("Cookie", adminCookie)
                .expect(200)

            // Verify deletion
            const reviews = await request(app)
                .get(`${routePath}/reviews/iPhone13`)
                .set("Cookie", adminCookie)
                .expect(200)

            expect(reviews.body).toHaveLength(0)
        })

        test("It should return a 404 error if the product does not exist", async () => {
            await request(app)
                .delete(`${routePath}/reviews/NonExistentProduct/all`)
                .set("Cookie", adminCookie)
                .expect(404)
        })
    })

    describe("DELETE /reviews", () => {
        test("It should delete all reviews of all products", async () => {
            // Add a couple of reviews to test bulk deletion
            const review1 = { score: 4, comment: "Very good!" }
            const review2 = { score: 3, comment: "Not bad!" }

            await request(app)
                .post(`${routePath}/reviews/iPhone13`)
                .set("Cookie", customerCookie)
                .send(review1)
                .expect(200)

            const product2 = { model: "GalaxyS21", category: "Smartphone", details: "Latest Samsung", sellingPrice: 899, quantity: 10, arrivalDate: "2024-01-02" }
            await request(app)
                .post(`${routePath}/products`)
                .set("Cookie", adminCookie)
                .send(product2)
                .expect(200)

            await request(app)
                .post(`${routePath}/reviews/${product2.model}`)
                .set("Cookie", customerCookie)
                .send(review2)
                .expect(200)

            await request(app)
                .delete(`${routePath}/reviews`)
                .set("Cookie", adminCookie)
                .expect(200)

            // Verify deletion
            const reviews1 = await request(app)
                .get(`${routePath}/reviews/iPhone13`)
                .set("Cookie", adminCookie)
                .expect(200)
            expect(reviews1.body).toHaveLength(0)

            const reviews2 = await request(app)
                .get(`${routePath}/reviews/GalaxyS21`)
                .set("Cookie", adminCookie)
                .expect(200)
            expect(reviews2.body).toHaveLength(0)
        })
    })
})
