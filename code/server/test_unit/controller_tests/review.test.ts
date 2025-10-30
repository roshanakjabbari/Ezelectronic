import { test, expect, jest, describe, beforeEach } from "@jest/globals"
import ReviewController from "../../src/controllers/reviewController"
import ReviewDAO from "../../src/dao/reviewDAO"
import { User } from "../../src/components/user"
import { ProductReview } from "../../src/components/review"
import { ExistingReviewError, NoReviewProductError } from "../../src/errors/reviewError"
import { ProductNotFoundError } from "../../src/errors/productError"
import { Role } from "../../src/components/user"

jest.mock("../../src/dao/reviewDAO")

const mockReviewDAO = jest.mocked(ReviewDAO, { shallow: true })

const testUser = new User("test", "test", "test", Role.CUSTOMER, "test", "test")
const testModel = "testModel"
const testScore = 4
const testComment = "Great product!"
const testReview = new ProductReview(testModel, testUser.username, testScore, "2023-06-12", testComment)

describe("ReviewController", () => {
    let reviewController: ReviewController

    beforeEach(() => {
        reviewController = new ReviewController()
        jest.clearAllMocks()
    })

    describe("addReview", () => {
        test("should add a new review successfully", async () => {
            mockReviewDAO.prototype.addReview.mockResolvedValue(undefined)

            await expect(reviewController.addReview(testModel, testUser, testScore, testComment)).resolves.toBeUndefined()

            expect(mockReviewDAO.prototype.addReview).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.addReview).toHaveBeenCalledWith(testModel, testScore, testComment, testUser)
        })

        test("should handle ExistingReviewError when adding a review", async () => {
            mockReviewDAO.prototype.addReview.mockRejectedValue(new ExistingReviewError())

            await expect(reviewController.addReview(testModel, testUser, testScore, testComment)).rejects.toThrow(ExistingReviewError)

            expect(mockReviewDAO.prototype.addReview).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.addReview).toHaveBeenCalledWith(testModel, testScore, testComment, testUser)
        })

        test("should handle generic database errors when adding a review", async () => {
            const mockError = new Error("Database error")
            mockReviewDAO.prototype.addReview.mockRejectedValue(mockError)

            await expect(reviewController.addReview(testModel, testUser, testScore, testComment)).rejects.toThrow(mockError)

            expect(mockReviewDAO.prototype.addReview).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.addReview).toHaveBeenCalledWith(testModel, testScore, testComment, testUser)
        })
    })

    describe("getProductReviews", () => {
        test("should get all reviews for a product successfully", async () => {
            mockReviewDAO.prototype.getReviewsByModel.mockResolvedValue([testReview])

            const reviews = await reviewController.getProductReviews(testModel)

            expect(reviews).toEqual([testReview])
            expect(mockReviewDAO.prototype.getReviewsByModel).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.getReviewsByModel).toHaveBeenCalledWith(testModel)
        })

        test("should handle ProductNotFoundError when getting reviews for a product", async () => {
            mockReviewDAO.prototype.getReviewsByModel.mockRejectedValue(new ProductNotFoundError())

            await expect(reviewController.getProductReviews(testModel)).rejects.toThrow(ProductNotFoundError)

            expect(mockReviewDAO.prototype.getReviewsByModel).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.getReviewsByModel).toHaveBeenCalledWith(testModel)
        })

        test("should handle generic database errors when getting reviews for a product", async () => {
            const mockError = new Error("Database error")
            mockReviewDAO.prototype.getReviewsByModel.mockRejectedValue(mockError)

            await expect(reviewController.getProductReviews(testModel)).rejects.toThrow(mockError)

            expect(mockReviewDAO.prototype.getReviewsByModel).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.getReviewsByModel).toHaveBeenCalledWith(testModel)
        })
    })

    describe("deleteReview", () => {
        test("should delete a user's review for a product successfully", async () => {
            mockReviewDAO.prototype.deleteReviewByModelAndUser.mockResolvedValue(undefined)

            await expect(reviewController.deleteReview(testModel, testUser)).resolves.toBeUndefined()

            expect(mockReviewDAO.prototype.deleteReviewByModelAndUser).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.deleteReviewByModelAndUser).toHaveBeenCalledWith(testModel, testUser)
        })

        test("should handle NoReviewProductError when deleting a user's review", async () => {
            mockReviewDAO.prototype.deleteReviewByModelAndUser.mockRejectedValue(new NoReviewProductError())

            await expect(reviewController.deleteReview(testModel, testUser)).rejects.toThrow(NoReviewProductError)

            expect(mockReviewDAO.prototype.deleteReviewByModelAndUser).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.deleteReviewByModelAndUser).toHaveBeenCalledWith(testModel, testUser)
        })

        test("should handle generic database errors when deleting a user's review", async () => {
            const mockError = new Error("Database error")
            mockReviewDAO.prototype.deleteReviewByModelAndUser.mockRejectedValue(mockError)

            await expect(reviewController.deleteReview(testModel, testUser)).rejects.toThrow(mockError)

            expect(mockReviewDAO.prototype.deleteReviewByModelAndUser).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.deleteReviewByModelAndUser).toHaveBeenCalledWith(testModel, testUser)
        })
    })

    describe("deleteReviewsOfProduct", () => {
        test("should delete all reviews for a product successfully", async () => {
            mockReviewDAO.prototype.deleteAllReviewsByModel.mockResolvedValue(undefined)

            await expect(reviewController.deleteReviewsOfProduct(testModel)).resolves.toBeUndefined()

            expect(mockReviewDAO.prototype.deleteAllReviewsByModel).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.deleteAllReviewsByModel).toHaveBeenCalledWith(testModel)
        })

        test("should handle generic database errors when deleting all reviews for a product", async () => {
            const mockError = new Error("Database error")
            mockReviewDAO.prototype.deleteAllReviewsByModel.mockRejectedValue(mockError)

            await expect(reviewController.deleteReviewsOfProduct(testModel)).rejects.toThrow(mockError)

            expect(mockReviewDAO.prototype.deleteAllReviewsByModel).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.deleteAllReviewsByModel).toHaveBeenCalledWith(testModel)
        })
    })

    describe("deleteAllReviews", () => {
        test("should delete all reviews successfully", async () => {
            mockReviewDAO.prototype.deleteAllReviews.mockResolvedValue(undefined)

            await expect(reviewController.deleteAllReviews()).resolves.toBeUndefined()

            expect(mockReviewDAO.prototype.deleteAllReviews).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.deleteAllReviews).toHaveBeenCalledWith()
        })

        test("should handle generic database errors when deleting all reviews", async () => {
            const mockError = new Error("Database error")
            mockReviewDAO.prototype.deleteAllReviews.mockRejectedValue(mockError)

            await expect(reviewController.deleteAllReviews()).rejects.toThrow(mockError)

            expect(mockReviewDAO.prototype.deleteAllReviews).toHaveBeenCalledTimes(1)
            expect(mockReviewDAO.prototype.deleteAllReviews).toHaveBeenCalledWith()
        })
    })
})
