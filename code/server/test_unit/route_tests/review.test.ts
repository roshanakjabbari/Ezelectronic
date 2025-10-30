import { test, expect, jest, describe, beforeEach, afterEach, afterAll } from "@jest/globals"
import request from 'supertest'
import { app } from "../../index"

import ReviewController from "../../src/controllers/reviewController"
import Authenticator from "../../src/routers/auth"
import ErrorHandler from "../../src/helper"

const baseURL = "/ezelectronics/reviews"

jest.mock("../../src/controllers/reviewController")
jest.mock("../../src/routers/auth")

const testReview = { model: "iPhone13", user: "testUser", score: 5, date: "2024-05-02", comment: "A very cool smartphone!" }
const inputUserCustomer = { username: "testUser", name: "test", surname: "test", role: "Customer", address: "test", birthdate: "test" }
const inputUserAdmin = { username: "adminUser", name: "admin", surname: "admin", role: "Admin", address: "admin", birthdate: "admin" }

describe("/POST requests", () => {
    describe("add review to product", () => {
        test("it should add a review to the product", async () => {
            jest.spyOn(ReviewController.prototype, "addReview").mockResolvedValueOnce()

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                req.params.model = testReview.model;
                req.body = { score: testReview.score, comment: testReview.comment };
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })

            const response = await request(app).post(`${baseURL}/${testReview.model}`).send({ score: testReview.score, comment: testReview.comment })

            expect(response.status).toBe(200)
            expect(ReviewController.prototype.addReview).toHaveBeenCalledTimes(1)
            expect(ReviewController.prototype.addReview).toHaveBeenCalledWith(testReview.model, inputUserCustomer, testReview.score, testReview.comment)
        })
    })
})

describe("/GET requests", () => {
    describe("get product reviews", () => {
        test("it should return all reviews for a product", async () => {
            jest.spyOn(ReviewController.prototype, "getProductReviews").mockResolvedValueOnce([testReview])

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })

            const response = await request(app).get(`${baseURL}/${testReview.model}`)

            expect(response.status).toBe(200)
            expect(ReviewController.prototype.getProductReviews).toHaveBeenCalledTimes(1)
            expect(ReviewController.prototype.getProductReviews).toHaveBeenCalledWith(testReview.model)
        })
    })
})

describe("/DELETE requests", () => {
    describe("delete a user's review for a product", () => {
        test("it should delete the user's review for the product", async () => {
            jest.spyOn(ReviewController.prototype, "deleteReview").mockResolvedValueOnce()

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isCustomer").mockImplementation((req, res, next) => {
                req.user = inputUserCustomer;
                req.params.model = testReview.model;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })

            const response = await request(app).delete(`${baseURL}/${testReview.model}`)

            expect(response.status).toBe(200)
            expect(ReviewController.prototype.deleteReview).toHaveBeenCalledTimes(1)
            expect(ReviewController.prototype.deleteReview).toHaveBeenCalledWith(testReview.model, inputUserCustomer)
        })
    })

    describe("delete all reviews for a product", () => {
        test("it should delete all reviews for the product", async () => {
            jest.spyOn(ReviewController.prototype, "deleteReviewsOfProduct").mockResolvedValueOnce()

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isAdminOrManager").mockImplementation((req, res, next) => {
                req.user = inputUserAdmin;
                req.params.model = testReview.model;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })

            const response = await request(app).delete(`${baseURL}/${testReview.model}/all`)

            expect(response.status).toBe(200)
            expect(ReviewController.prototype.deleteReviewsOfProduct).toHaveBeenCalledTimes(1)
            expect(ReviewController.prototype.deleteReviewsOfProduct).toHaveBeenCalledWith(testReview.model)
        })
    })

    describe("delete all reviews of all products", () => {
        test("it should delete all reviews of all products", async () => {
            jest.spyOn(ReviewController.prototype, "deleteAllReviews").mockResolvedValueOnce()

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })
            jest.spyOn(Authenticator.prototype, "isAdminOrManager").mockImplementation((req, res, next) => {
                req.user = inputUserAdmin;
                return next();
            })
            jest.spyOn(ErrorHandler.prototype, "validateRequest").mockImplementation((req, res, next) => {
                return next();
            })

            const response = await request(app).delete(`${baseURL}/`)

            expect(response.status).toBe(200)
            expect(ReviewController.prototype.deleteAllReviews).toHaveBeenCalledTimes(1)
        })
    })
})
