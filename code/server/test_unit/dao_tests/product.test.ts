import { test, expect, jest, describe, beforeEach, it } from "@jest/globals";
import db from "../../src/db/db";
import { Product } from "../../src/components/product";
import {  
    DateError,
    ProductNotFoundError, 
    ProductAlreadyExistsError, 
    EmptyProductStockError, 
    LowProductStockError 
} from "../../src/errors/productError";
import ProductDAO from "../../src/dao/productDAO";

// Mock the db module
jest.mock("../../src/db/db");

describe("ProductDAO", () => {
    let productDAO: ProductDAO;

    beforeEach(() => {
        productDAO = new ProductDAO();
    });

    describe("registerProducts", () => {
        it("should register a new product successfully", async () => {
            (db.run as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null));
            
            await expect(productDAO.registerProducts("model1", "category1", 10, "details1", 100, null))
                .resolves.not.toThrow();

            expect(db.run).toHaveBeenCalledWith(
                expect.stringContaining("insert into products"),
                ["model1", "category1", 10, "details1", 100, expect.any(String)],
                expect.any(Function)
            );
        });

        it("should throw ProductAlreadyExistsError if the model already exists", async () => {
            (db.run as jest.Mock).mockImplementation((sql, params, callback:any) => {
                const error = new Error("UNIQUE constraint failed: products.model");
                callback(error);
            });

            await expect(productDAO.registerProducts("model1", "category1", 10, "details1", 100, null))
                .rejects.toThrow(ProductAlreadyExistsError);
        });

        it("should throw DateError if the arrivalDate is in the future", async () => {
            const futureDate = new Date(Date.now() + 86400000).toISOString(); // 1 day in the future

            await expect(productDAO.registerProducts("model1", "category1", 10, "details1", 100, futureDate))
                .rejects.toThrow(DateError);
        });
    });

    describe("changeProductQuantity", () => {
        it("should update product quantity successfully", async () => {
            (db.get as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null, { quantity: 5 }));
            (db.run as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null));

            await expect(productDAO.changeProductQuantity("model1", 5, null))
                .resolves.toBe(10);

            expect(db.run).toHaveBeenCalledWith(
                expect.stringContaining("update products set quantity = quantity + ?"),
                [5, "model1"],
                expect.any(Function)
            );
        });

        it("should throw ProductNotFoundError if the product is not found", async () => {
            (db.get as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null, null));

            await expect(productDAO.changeProductQuantity("model1", 5, null))
                .rejects.toThrow(ProductNotFoundError);
        });
    });

    describe("sellProduct", () => {
        it("should sell a product successfully", async () => {
            (db.get as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null, { quantity: 10 }));
            (db.run as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null));

            await expect(productDAO.sellProduct("model1", 5, null))
                .resolves.toBe(5);

            expect(db.run).toHaveBeenCalledWith(
                expect.stringContaining("update products set quantity = quantity - ?"),
                [5, "model1"],
                expect.any(Function)
            );
        });

        it("should throw ProductNotFoundError if the product is not found", async () => {
            (db.get as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null, null));

            await expect(productDAO.sellProduct("model1", 5, null))
                .rejects.toThrow(ProductNotFoundError);
        });

        it("should throw LowProductStockError if there is not enough stock", async () => {
            (db.get as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null, { quantity: 3 }));

            await expect(productDAO.sellProduct("model1", 5, null))
                .rejects.toThrow(LowProductStockError);
        });

        it("should throw EmptyProductStockError if the stock is zero", async () => {
            (db.get as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null, { quantity: 0 }));

            await expect(productDAO.sellProduct("model1", 5, null))
                .rejects.toThrow(EmptyProductStockError);
        });
    });

    describe("getProducts", () => {
        it("should retrieve products grouped by category", async () => {
            (db.all as jest.Mock).mockImplementation((sql, params, callback:any) => callback(null, [
                { sellingPrice: 100, model: "model1", category: "category1", arrivalDate: "2023-01-01", details: "details1", quantity: 10 },
                { sellingPrice: 200, model: "model2", category: "category1", arrivalDate: "2023-01-01", details: "details2", quantity: 5 },
            ]));

            const products = await productDAO.getProducts("category", "category1", null);

            expect(products).toHaveLength(2);
            expect(products[0].model).toBe("model1");
            expect(products[1].model).toBe("model2");
        });

        
    });

});
