import { jest, describe, beforeAll, afterAll, test, expect } from "@jest/globals";
import db from "../../src/db/db";
import { Role, User } from "../../src/components/user";
import { ProductReview } from "../../src/components/review";
import ReviewDAO from "../../src/dao/reviewDAO";
import { ExistingReviewError, NoReviewProductError } from "../../src/errors/reviewError";
import { Database } from "sqlite3";

const reviewDAO = new ReviewDAO();
const testUser = new User("testUser", "password", "test", Role.CUSTOMER, "", "");
describe("ReviewDAO", () => {

    afterAll(() => {
        jest.restoreAllMocks();
    });

    describe("addReview", () => {
        test("should add a new review successfully", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 1 });
                } else if (sql.includes("SELECT COUNT(*) as count FROM reviews WHERE model = ? AND username = ?")) {
                    return callback(null, { count: 0 });
                }
            });

            jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null);
                return {} as Database
            });

            await expect(reviewDAO.addReview("iPhone13", 5, "Great phone!", testUser)).resolves.toBeUndefined();
        });

        test("should throw NoReviewProductError if product does not exist", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 0 });
                }
            });

            await expect(reviewDAO.addReview("NonExistentProduct", 5, "Great phone!", testUser)).rejects.toThrow(NoReviewProductError);
        });

        test("should throw ExistingReviewError if review already exists", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 1 });
                } else if (sql.includes("SELECT COUNT(*) as count FROM reviews WHERE model = ? AND username = ?")) {
                    return callback(null, { count: 1 });
                }
            });

            await expect(reviewDAO.addReview("iPhone13", 5, "Great phone!", testUser)).rejects.toThrow(ExistingReviewError);
        });
    });

    describe("getReviewsByModel", () => {
        test("should return reviews for a product model", async () => {
            const mockReviews = [
                { model: "iPhone13", username: "testUser", score: 5, date: "2024-05-01", comment: "Great phone!" },
                { model: "iPhone13", username: "anotherUser", score: 4, date: "2024-05-02", comment: "Good phone!" },
            ];

            jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null, mockReviews);
                return {} as Database
            });

            const reviews = await reviewDAO.getReviewsByModel("iPhone13");
            expect(reviews).toEqual([
                new ProductReview("iPhone13", "testUser", 5, "2024-05-01", "Great phone!"),
                new ProductReview("iPhone13", "anotherUser", 4, "2024-05-02", "Good phone!"),
            ]);
        });
    });

    describe("deleteReviewByModelAndUser", () => {
        test("should delete a review successfully", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 1 });
                } else if (sql.includes("SELECT COUNT(*) as count FROM reviews WHERE model = ? AND username = ?")) {
                    return callback(null, { count: 1 });
                }
            });

            jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null);
                return {} as Database
            });

            await expect(reviewDAO.deleteReviewByModelAndUser("iPhone13", testUser)).resolves.toBeUndefined();
        });

        test("should throw NoReviewProductError if product does not exist", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 0 });
                }
            });

            await expect(reviewDAO.deleteReviewByModelAndUser("NonExistentProduct", testUser)).rejects.toThrow(NoReviewProductError);
        });

        test("should throw NoReviewProductError if review does not exist", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 1 });
                } else if (sql.includes("SELECT COUNT(*) as count FROM reviews WHERE model = ? AND username = ?")) {
                    return callback(null, { count: 0 });
                }
            });

            await expect(reviewDAO.deleteReviewByModelAndUser("iPhone13", testUser)).rejects.toThrow(NoReviewProductError);
        });
    });

    describe("deleteAllReviewsByModel", () => {
        test("should delete all reviews for a product model", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 1 });
                }
            });

            jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null);
                return {} as Database
            });

            await expect(reviewDAO.deleteAllReviewsByModel("iPhone13")).resolves.toBeUndefined();
        });

        test("should throw NoReviewProductError if product does not exist", async () => {
            jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT COUNT(*) as count FROM products WHERE model = ?")) {
                    return callback(null, { count: 0 });
                }
            });

            await expect(reviewDAO.deleteAllReviewsByModel("NonExistentProduct")).rejects.toThrow(NoReviewProductError);
        });
    });

    describe("deleteAllReviews", () => {
        test("should delete all reviews", async () => {
            jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null,null);
                return {} as Database
            });

            await expect(reviewDAO.deleteAllReviews()).resolves.toBeUndefined();
        });
    });
});
